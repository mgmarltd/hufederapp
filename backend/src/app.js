const express = require('express');
const cors = require('cors');

const auth = require('./routes/auth');
const reference = require('./routes/reference');
const applications = require('./routes/applications');
const feed = require('./routes/feed');
const events = require('./routes/events');
const members = require('./routes/members');
const dues = require('./routes/dues');
const me = require('./routes/me');
const admin = require('./routes/admin');

function createApp(db) {
  const app = express();
  app.use(cors({
    origin: true, // reflect any origin (dev convenience). Lock down for production.
    credentials: true,
  }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/v1/health', (_req, res) => res.json({ ok: true }));

  const v1 = express.Router();
  v1.use(auth(db));
  v1.use(reference(db));
  v1.use(applications(db));
  v1.use(feed(db));
  v1.use(events(db));
  v1.use(members(db));
  v1.use(dues(db));
  v1.use(me(db));
  v1.use('/admin', admin(db));

  app.use('/api/v1', v1);

  // 404
  app.use((_req, res) => res.status(404).json({ error: 'not_found' }));

  // Error handler
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'internal', message: err.message });
  });

  return app;
}

module.exports = { createApp };
