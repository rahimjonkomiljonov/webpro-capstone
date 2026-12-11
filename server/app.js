const fs = require('fs/promises');
const path = require('path');
const express = require('express');
const cors = require('cors');
const projects = require('./data/projects.json');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMIT = 5; // contact messages per visitor ...
const WINDOW_MS = 10 * 60 * 1000; // ... every ten minutes

function createApp({
  messagesFile = path.join(__dirname, 'data', 'messages.json'),
  origins = ['http://localhost:5173', 'http://localhost:4173'],
} = {}) {
  const app = express();
  app.set('trust proxy', 1); // hosts such as Render sit in front of the app
  app.use(cors({ origin: origins })); // only my own frontend may call the API from a browser
  app.use(express.json({ limit: '10kb' }));

  // ---- stored messages (a JSON file) ----
  async function readMessages() {
    try {
      return JSON.parse(await fs.readFile(messagesFile, 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return []; // no message yet
      throw err;
    }
  }
  // one write at a time, so two messages arriving together cannot overwrite each other
  let queue = Promise.resolve();
  function saveMessage(fields) {
    const job = queue.then(async () => {
      const messages = await readMessages();
      const entry = { id: messages.length + 1, ...fields, receivedAt: new Date().toISOString() };
      await fs.writeFile(messagesFile, JSON.stringify([...messages, entry], null, 2));
      return entry;
    });
    queue = job.catch(() => {});
    return job;
  }

  // ---- a very small rate limit, to slow down spam ----
  const hits = new Map();
  function rateLimit(req, res, next) {
    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= LIMIT) return res.status(429).json({ error: 'Too many messages. Please try again later.' });
    hits.set(req.ip, [...recent, now]);
    next();
  }

  // ---- routes ----
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  // GET /api/projects?tech=Python
  app.get('/api/projects', (req, res) => {
    const { tech } = req.query;
    const list = tech ? projects.filter((p) => p.tech.includes(tech)) : projects;
    res.json({ data: list, total: list.length });
  });

  app.get('/api/projects/:id', (req, res) => {
    const project = projects.find((p) => p.id === req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  });

  // numbers for the home page. Message contents are never sent out by the API.
  app.get('/api/stats', async (req, res) => {
    res.json({
      projects: projects.length,
      technologies: new Set(projects.flatMap((p) => p.tech)).size,
      messages: (await readMessages()).length,
    });
  });

  app.post('/api/contact', rateLimit, async (req, res) => {
    const text = (value) => (typeof value === 'string' ? value.trim() : '');
    const body = req.body || {};
    const name = text(body.name);
    const email = text(body.email);
    const message = text(body.message);

    const errors = {};
    if (name.length < 2 || name.length > 80) errors.name = 'Please enter your name (2 to 80 characters).';
    if (!EMAIL.test(email) || email.length > 120) errors.email = 'Please enter a valid email address.';
    if (message.length < 10 || message.length > 2000) errors.message = 'Please write 10 to 2000 characters.';
    if (Object.keys(errors).length) return res.status(400).json({ errors });

    const entry = await saveMessage({ name, email, message });
    res.status(201).json({ id: entry.id, receivedAt: entry.receivedAt });
  });

  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
  // Express 5 sends errors from async handlers here too
  app.use((err, req, res, next) => {
    if (!err.status) console.error(err);
    res.status(err.status || 500).json({ error: err.status ? 'Invalid request body' : 'Something went wrong on the server' });
  });

  return app;
}

module.exports = { createApp };
