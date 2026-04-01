const http = require('http');
const postData = JSON.stringify({
  content: 'B2B companies waste 40 percent of their content budget on assets that never get used. A study of 500 B2B marketers found that whitepapers are the most produced content type, yet 60 percent never get repurposed into social media posts. Your best insights stay locked in PDFs that nobody reads. Repurpose every long-form piece into at least 3 platform-specific formats within 48 hours of publication.'
});

const options = {
  hostname: '127.0.0.1',
  port: 3000,
  path: '/api/',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
    'x-forwarded-for': '9.9.9.9'
  }
};

console.log('Testing AI repurpose endpoint...');
const req = http.request(options, function(res) {
  let data = '';
  res.on('data', function(chunk) { data += chunk; });
  res.on('end', function() {
    try {
      const j = JSON.parse(data);
      if (j.linkedin) {
        console.log('\nSUCCESS!');
        console.log('\n--- LINKEDIN ---');
        console.log(j.linkedin.substring(0, 300));
        console.log('\n--- TWITTER ---');
        console.log(j.twitter.substring(0, 300));
        console.log('\n--- NEWSLETTER ---');
        console.log(j.newsletter.substring(0, 300));
      } else {
        console.log('Response:', JSON.stringify(j).substring(0, 500));
      }
    } catch(e) {
      console.log('Parse error, raw response:', data.substring(0, 500));
    }
    process.exit(0);
  });
});

req.on('error', function(e) { console.log('Request error:', e.message); process.exit(1); });
req.setTimeout(35000, function() { console.log('Timeout after 35s'); process.exit(1); });
req.write(postData);
req.end();
