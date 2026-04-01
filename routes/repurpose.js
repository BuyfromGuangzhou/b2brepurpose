const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const jwt = require('jsonwebtoken');
const db = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'b2brepurpose_secret_2026';
const FREE_LIMIT = 3;

function getUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '');
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function getClientIp(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown'
  );
}

// POST /api/repurpose
router.post('/', async (req, res) => {
  const user = getUser(req);
  const ip = getClientIp(req);

  // Check usage limit
  if (user) {
    const dbUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.userId);
    if (!dbUser) return res.status(401).json({ error: 'User not found' });

    if (!dbUser.is_paid && dbUser.usage_count >= FREE_LIMIT) {
      return res.status(403).json({
        error: 'Free limit reached',
        limit: FREE_LIMIT,
        used: dbUser.usage_count,
        upgrade: true
      });
    }
  } else {
    const ipRecord = db.prepare('SELECT * FROM ip_usage WHERE ip = ?').get(ip);
    if (ipRecord && ipRecord.usage_count >= FREE_LIMIT) {
      return res.status(403).json({
        error: 'Free limit reached',
        limit: FREE_LIMIT,
        used: ipRecord.usage_count,
        upgrade: true
      });
    }
  }

  let { content, url } = req.body;

  // If URL provided, fetch content
  if (url && !content) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; B2BRepurpose/1.0)' },
        timeout: 10000
      });
      const html = await response.text();
      const $ = cheerio.load(html);
      $('script, style, nav, footer, header, aside').remove();
      content = $('article, main, .content, .post-content, body').first().text()
        .replace(/\s+/g, ' ').trim().slice(0, 8000);
    } catch (err) {
      return res.status(400).json({ error: 'Failed to fetch URL content' });
    }
  }

  if (!content || content.trim().length < 50) {
    return res.status(400).json({ error: 'Content is too short. Please provide at least 50 characters.' });
  }

  const truncatedContent = content.slice(0, 8000);

  const LINKEDIN_PROMPT = `You are an expert B2B LinkedIn content writer. Transform the provided content into a LinkedIn post following these rules:
- Length: 80-120 words
- Start with a hook (data point, controversial statement, or relatable scenario)
- First person voice, professional but conversational
- Include 1-2 specific numbers or facts from the content
- End with an engaging question to drive comments
- Add 3-5 relevant hashtags at the end
- NO generic AI phrases like "In conclusion", "It's worth noting", "Delve into"
Output ONLY the post text, no explanations.`;

  const TWITTER_PROMPT = `You are an expert Twitter/X content writer. Transform the provided content into a Twitter thread following these rules:
- 5-7 tweets total
- Tweet 1: Hook that stops the scroll (bold claim or surprising stat)
- Tweets 2-5: One key insight per tweet, concrete and specific
- Tweet 6: Practical takeaway or action step
- Last tweet: Call to action (follow for more, retweet if useful, etc.)
- Each tweet MUST be under 280 characters (count carefully)
- Number each tweet: 1/ 2/ 3/ etc.
- No filler phrases
Output ONLY the thread tweets, numbered, separated by blank lines.`;

  const NEWSLETTER_PROMPT = `You are an expert B2B newsletter writer. Transform the provided content into a newsletter snippet following these rules:
- Length: 200-300 words
- Start with a compelling subject line suggestion: "Subject: ..."
- Opening paragraph: hook the reader in 2-3 sentences
- Body: 2-3 short paragraphs with clear value
- Each paragraph max 3 sentences
- Conversational but professional tone
- End with one clear takeaway or question
- No salesy language
Output ONLY the newsletter content including subject line suggestion.`;

  const apiKey = process.env.AICODEWITH_API_KEY;
  const baseUrl = process.env.AICODEWITH_BASE_URL;
  const model = 'claude-sonnet-4-6';

  async function callAI(systemPrompt) {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Here is the B2B content to repurpose:\n\n${truncatedContent}` }
        ],
        max_tokens: 1024,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`AI API error: ${response.status} ${err}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  }

  try {
    const [linkedin, twitter, newsletter] = await Promise.all([
      callAI(LINKEDIN_PROMPT),
      callAI(TWITTER_PROMPT),
      callAI(NEWSLETTER_PROMPT)
    ]);

    // Increment usage
    if (user) {
      db.prepare('UPDATE users SET usage_count = usage_count + 1 WHERE id = ?').run(user.userId);
    } else {
      db.prepare(`
        INSERT INTO ip_usage (ip, usage_count, last_used)
        VALUES (?, 1, CURRENT_TIMESTAMP)
        ON CONFLICT(ip) DO UPDATE SET
          usage_count = usage_count + 1,
          last_used = CURRENT_TIMESTAMP
      `).run(ip);
    }

    res.json({ linkedin, twitter, newsletter });
  } catch (err) {
    console.error('AI error:', err.message);
    res.status(500).json({ error: 'AI generation failed. Please try again.' });
  }
});

// POST /api/fetch-url
router.post('/fetch-url', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; B2BRepurpose/1.0)' },
      timeout: 10000
    });
    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $('title').first().text().trim() ||
      $('h1').first().text().trim() || 'Untitled';

    $('script, style, nav, footer, header, aside, .sidebar, .menu').remove();
    const content = $('article, main, .content, .post-content, .entry-content, body')
      .first().text().replace(/\s+/g, ' ').trim().slice(0, 8000);

    res.json({ content, title });
  } catch (err) {
    res.status(400).json({ error: 'Failed to fetch URL. Please paste the content directly.' });
  }
});

// GET /api/user/usage
router.get('/usage', (req, res) => {
  const user = getUser(req);
  if (!user) {
    // Return IP-based usage
    const ip = getClientIp(req);
    const ipRecord = db.prepare('SELECT * FROM ip_usage WHERE ip = ?').get(ip);
    return res.json({
      used: ipRecord ? ipRecord.usage_count : 0,
      limit: FREE_LIMIT,
      isPaid: false
    });
  }

  const dbUser = db.prepare('SELECT usage_count, is_paid FROM users WHERE id = ?').get(user.userId);
  if (!dbUser) return res.status(401).json({ error: 'User not found' });

  res.json({
    used: dbUser.usage_count,
    limit: dbUser.is_paid ? Infinity : FREE_LIMIT,
    isPaid: dbUser.is_paid === 1
  });
});

module.exports = router;
