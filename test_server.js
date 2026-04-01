require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const authRouter = require('./routes/auth');
const repurposeRouter = require('./routes/repurpose');
const webhookRouter = require('./routes/webhook');

app.use('/api/auth', authRouter);
app.use('/api', repurposeRouter);
app.use('/api/webhook', webhookRouter);

app.get('/app', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on 0.0.0.0:${PORT}`);
});

server.on('error', (e) => {
  console.error('Server error:', e.message);
});

process.on('uncaughtException', (e) => {
  console.error('Uncaught:', e.message, e.stack);
});

setTimeout(() => {
  const http = require('http');
  http.get(`http://127.0.0.1:${PORT}/`, (r) => {
    console.log('Self-test HTTP status:', r.statusCode);
    process.exit(0);
  }).on('error', e => {
    console.error('Self-test failed:', e.message);
    process.exit(1);
  });
}, 1000);
