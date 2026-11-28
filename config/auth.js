'use strict';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || !JWT_SECRET.trim() || Buffer.byteLength(JWT_SECRET.trim(), 'utf8') < 32) {
  throw new Error('JWT_SECRET must be set to a new random value of at least 32 bytes.');
}

module.exports = Object.freeze({ JWT_SECRET });
