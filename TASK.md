# B2B Repurpose — Build Task

## Project
A web tool that turns B2B long-form content (whitepapers, case studies, blog posts) into LinkedIn posts, Twitter threads, and Newsletter snippets — in one click.

## Tech Stack
- Frontend: Pure HTML + TailwindCSS (CDN, no build step)
- Backend: Node.js + Express
- AI: aicodewith API (OpenAI-compatible format)
  - Model: `aicodewith-claude/claude-sonnet-4-6`
  - Base URL: `https://api.aicodewith.com/v1`
  - API Key: `sk-acw-4adf978b-a854871b6c128c5f`
- Database: SQLite (better-sqlite3)

## Directory Structure
```
b2brepurpose/
├── public/
│   ├── index.html       Landing page
│   └── app.html         Main tool page
├── server.js            Express server entry
├── db.js                SQLite init
├── routes/
│   ├── auth.js          Register/Login/JWT
│   ├── repurpose.js     Core AI repurpose API
│   └── webhook.js       Lemon Squeezy webhook
├── .env
├── package.json
└── README.md
```

## .env
```
PORT=3000
JWT_SECRET=b2brepurpose_secret_2026
AICODEWITH_API_KEY=sk-acw-4adf978b-a854871b6c128c5f
AICODEWITH_BASE_URL=https://api.aicodewith.com/v1
LEMONSQUEEZY_WEBHOOK_SECRET=
```

## Features to Build

### 1. Landing Page (public/index.html)
- Clean professional English page
- Hero: "Turn Your B2B Content Into LinkedIn Posts, Twitter Threads & Newsletters — In Seconds"
- Sub: "Paste your whitepaper, case study, or blog post. Get platform-ready content instantly."
- 3 feature highlights: LinkedIn Posts / Twitter Threads / Newsletter Snippets
- Pricing: $15/month, Free trial: 3 uses
- CTA: "Try Free" → /app

### 2. App Page (public/app.html)
- Left: Text input area (paste content or enter URL), word count display
- Right: 3 tabs output (LinkedIn / Twitter / Newsletter)
- "Repurpose" button
- Show remaining free uses (3 total)
- Login/Register modal

### 3. Backend APIs (server.js + routes/)

#### POST /api/repurpose
- Auth: optional (JWT if logged in, IP-based if not)
- Body: { content: string, url?: string }
- Check usage limit (3 free uses per IP/user)
- Call AI API with content
- Return: { linkedin: string, twitter: string, newsletter: string }

#### POST /api/fetch-url
- Body: { url: string }
- Fetch URL content, extract text with cheerio
- Return: { content: string, title: string }

#### POST /api/auth/register
- Body: { email, password }
- Hash password with bcrypt
- Return JWT

#### POST /api/auth/login
- Body: { email, password }
- Return JWT

#### GET /api/user/usage
- Auth required
- Return: { used: number, limit: number, isPaid: boolean }

#### POST /api/webhook/lemonsqueezy
- Verify webhook signature
- On order_created event: set user is_paid=true by email

### 4. AI Prompts (inside repurpose.js)

**LinkedIn Prompt:**
```
You are an expert B2B LinkedIn content writer. Transform the provided content into a LinkedIn post following these rules:
- Length: 80-120 words
- Start with a hook (data point, controversial statement, or relatable scenario)
- First person voice, professional but conversational
- Include 1-2 specific numbers or facts from the content
- End with an engaging question to drive comments
- Add 3-5 relevant hashtags at the end
- NO generic AI phrases like "In conclusion", "It's worth noting", "Delve into"
Output ONLY the post text, no explanations.
```

**Twitter Thread Prompt:**
```
You are an expert Twitter/X content writer. Transform the provided content into a Twitter thread following these rules:
- 5-7 tweets total
- Tweet 1: Hook that stops the scroll (bold claim or surprising stat)
- Tweets 2-5: One key insight per tweet, concrete and specific
- Tweet 6: Practical takeaway or action step
- Last tweet: Call to action (follow for more, retweet if useful, etc.)
- Each tweet MUST be under 280 characters (count carefully)
- Number each tweet: 1/ 2/ 3/ etc.
- No filler phrases
Output ONLY the thread tweets, numbered, separated by blank lines.
```

**Newsletter Prompt:**
```
You are an expert B2B newsletter writer. Transform the provided content into a newsletter snippet following these rules:
- Length: 200-300 words
- Start with a compelling subject line suggestion: "Subject: ..."
- Opening paragraph: hook the reader in 2-3 sentences
- Body: 2-3 short paragraphs with clear value
- Each paragraph max 3 sentences
- Conversational but professional tone
- End with one clear takeaway or question
- No salesy language
Output ONLY the newsletter content including subject line suggestion.
```

### 5. Database Schema (db.js)
```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  usage_count INTEGER DEFAULT 0,
  is_paid INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ip_usage (
  ip TEXT PRIMARY KEY,
  usage_count INTEGER DEFAULT 0,
  last_used DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 6. Lemon Squeezy Integration
- Checkout button in app.html: `https://b2brepurpose.lemonsqueezy.com/checkout/buy/PLACEHOLDER_PRODUCT_ID`
- Webhook endpoint to receive payment confirmation and upgrade user

## Success Criteria
1. `npm install` runs without errors
2. `node server.js` starts on port 3000
3. http://localhost:3000 shows landing page
4. http://localhost:3000/app shows tool page
5. Pasting text and clicking Repurpose returns 3 AI-generated versions
6. Free usage limit (3 uses) works correctly
7. Register/Login works and JWT is issued

## After Build
Tell me:
1. Whether all success criteria are met
2. Any issues encountered
3. What's needed for VPS deployment
