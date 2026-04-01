try {
  const f = require('node-fetch');
  console.log('node-fetch type:', typeof f);
  console.log('node-fetch default:', typeof f.default);
} catch(e) {
  console.error('node-fetch error:', e.message);
}
