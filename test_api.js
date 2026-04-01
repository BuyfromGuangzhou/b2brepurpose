const http = require('http');

const testContent = `
B2B companies waste 40% of their content budget on assets that never get used.
A study of 500 B2B marketers found that whitepapers and case studies are the most
produced content type, yet 60% of them never get repurposed into social media posts
or email campaigns. The result: your best insights stay locked in PDFs that nobody reads.
The fix is simple: repurpose every long-form piece into at least 3 platform-specific formats
within 48 hours of publication.
`;

const postData = JSON.stringify({ content: testContent });

const options = {
  hostname: '127.0.0.1',
  port: 3000,
  path: '/api/repurpose',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
    'x-forwarded-for': '1.2.3.4'
  }
};

console.log('Testing /api/repurpose...');
const req = http.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    try {
      const json = JSON.parse(data);
      if (json.linkedin) {
        console.log('\n=== LINKEDIN ===');
        console.log(json.linkedin.substring(0, 300));
      }
      if (json.twitter) {
        console.log('\n=== TWITTER ===');
        console.log(json.twitter.substring(0, 300));
      }
      if (json.newsletter) {
        console.log('\n=== NEWSLETTER ===');
        console.log(json.newsletter.substring(0, 300));
      }
      if (json.error) console.log('Error:', json.error);
    } catch(e) {
      console.log('Raw response:', data.substring(0, 500));
    }
    process.exit(0);
  });
});

req.on('error', e => { console.error('Request error:', e.message); process.exit(1); });
req.setTimeout(30000, () => { console.log('Timeout'); process.exit(1); });
req.write(postData);
req.end();
