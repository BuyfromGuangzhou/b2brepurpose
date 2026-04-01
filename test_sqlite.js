const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync(':memory:');
console.log('sqlite ok');
