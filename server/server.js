require('dotenv').config({ quiet: true });
const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;
// the address(es) of the deployed frontend, separated by commas
const extra = (process.env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);

createApp({ origins: ['http://localhost:5173', 'http://localhost:4173', ...extra] }).listen(PORT, () =>
  console.log(`Portfolio API on port ${PORT}`),
);
