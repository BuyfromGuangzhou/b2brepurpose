const http = require('http');
http.get('http://127.0.0.1:3000/', (r) => {
  console.log('Status:', r.statusCode);
  process.exit(0);
}).on('error', e => {
  console.log('Error:', e.message, e.code, e.address, e.port);
  process.exit(1);
});
