require('dotenv').config();
try {
  const db = require('./db');
  console.log('db ok');
} catch(e) {
  console.error('db error:', e.message);
}
try {
  const auth = require('./routes/auth');
  console.log('auth ok');
} catch(e) {
  console.error('auth error:', e.message);
}
try {
  const repurpose = require('./routes/repurpose');
  console.log('repurpose ok');
} catch(e) {
  console.error('repurpose error:', e.message);
}
try {
  const webhook = require('./routes/webhook');
  console.log('webhook ok');
} catch(e) {
  console.error('webhook error:', e.message);
}
