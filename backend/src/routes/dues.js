const express = require('express');
const { requireAuth } = require('../auth');

module.exports = (db) => {
  const r = express.Router();

  r.get('/me/dues', requireAuth(db), (req, res) => {
    const summary = db.prepare(`
      SELECT IFNULL(SUM(amount), 0) AS totalPaid, COUNT(*) AS recordCount
      FROM dues_payments WHERE user_id = ?
    `).get(req.user.id);
    const year = new Date().getUTCFullYear();
    const yearPaid = db.prepare(`
      SELECT COUNT(*) AS c FROM dues_payments
      WHERE user_id = ? AND strftime('%Y', paid_at) = ?
    `).get(req.user.id, String(year));
    res.json({
      paid: yearPaid.c > 0,
      totalPaid: summary.totalPaid,
      recordCount: summary.recordCount,
      year,
    });
  });

  r.get('/me/dues/payments', requireAuth(db), (req, res) => {
    const limit = Math.min(parseInt(req.query.pageSize || '20', 10), 100);
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const offset = (page - 1) * limit;
    const items = db.prepare(`
      SELECT id, amount, paid_at AS paidAt, method, note FROM dues_payments
      WHERE user_id = ? ORDER BY paid_at DESC LIMIT ? OFFSET ?
    `).all(req.user.id, limit, offset);
    const total = db.prepare('SELECT COUNT(*) AS c FROM dues_payments WHERE user_id = ?').get(req.user.id).c;
    res.json({ items, total, page, pageSize: limit });
  });

  return r;
};
