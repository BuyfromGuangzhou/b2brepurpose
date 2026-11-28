require('dotenv').config();
require('./config/auth');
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

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message, err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`B2B Repurpose server running at http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('Server listen error:', err.message);
});

// Keep process alive
setInterval(() => {}, 60000);
