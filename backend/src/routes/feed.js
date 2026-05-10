const express = require('express');
const { requireAuth } = require('../auth');
const { serializeFeed } = require('../serialize');

module.exports = (db) => {
  const r = express.Router();

  r.get('/feed-items', requireAuth(db), (req, res) => {
    const category = req.query.category && req.query.category !== 'Tümü' ? req.query.category : null;
    const limit = Math.min(parseInt(req.query.pageSize || req.query.limit || '20', 10), 100);
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const offset = (page - 1) * limit;
    const where = category ? 'WHERE category = ?' : '';
    const params = category ? [category, limit, offset] : [limit, offset];
    const items = db.prepare(`SELECT * FROM feed_items ${where} ORDER BY published_at DESC LIMIT ? OFFSET ?`).all(...params);
    const totalRow = db.prepare(`SELECT COUNT(*) AS c FROM feed_items ${where}`).get(...(category ? [category] : []));
    res.json({ items: items.map(i => serializeFeed(i)), total: totalRow.c, page, pageSize: limit });
  });

  r.get('/feed-items/:id', requireAuth(db), (req, res) => {
    const f = db.prepare('SELECT * FROM feed_items WHERE id = ?').get(req.params.id);
    if (!f) return res.status(404).json({ error: 'not_found' });
    res.json(serializeFeed(f, { full: true }));
  });

  r.get('/feed-categories', requireAuth(db), (_req, res) => {
    res.json(['Mevzuat', 'Yargıtay', 'Duyuru', 'Haber']);
  });

  return r;
};
