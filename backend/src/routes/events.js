const express = require('express');
const { requireAuth } = require('../auth');
const { serializeEvent } = require('../serialize');

module.exports = (db) => {
  const r = express.Router();

  r.get('/events', requireAuth(db), (req, res) => {
    const upcoming = req.query.upcoming === 'true';
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 100);
    const where = upcoming ? "WHERE starts_at >= datetime('now')" : '';
    const items = db.prepare(`SELECT * FROM events ${where} ORDER BY starts_at ASC LIMIT ?`).all(limit);
    res.json({ items: items.map(serializeEvent), total: items.length });
  });

  return r;
};
