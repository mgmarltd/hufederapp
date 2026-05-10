const express = require('express');
const bcrypt = require('bcryptjs');
const { signToken, requireAuth } = require('../auth');
const { serializeMe } = require('../serialize');

module.exports = (db) => {
  const r = express.Router();

  r.post('/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(422).json({ error: 'missing_fields' });
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      // No active user — check if there's a recent membership application
      // for this email that matches the password they entered.
      const app = db.prepare(`
        SELECT * FROM membership_applications
        WHERE email = ?
        ORDER BY created_at DESC
        LIMIT 1
      `).get(email);
      if (app && bcrypt.compareSync(password, app.password_hash)) {
        if (app.status === 'pending')  return res.status(403).json({ error: 'application_pending' });
        if (app.status === 'rejected') return res.status(403).json({ error: 'application_rejected', reason: app.rejection_reason || null });
      }
      return res.status(401).json({ error: 'invalid_credentials' });
    }

    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'invalid_credentials' });
    }
    if (user.status === 'suspended') return res.status(403).json({ error: 'suspended' });
    const token = signToken(user);
    res.json({ token, user: serializeMe(db, user) });
  });

  r.post('/auth/logout', requireAuth(db), (_req, res) => res.json({ ok: true }));

  r.post('/auth/refresh', requireAuth(db), (req, res) => {
    const token = signToken(req.user);
    res.json({ token });
  });

  r.get('/me', requireAuth(db), (req, res) => res.json(serializeMe(db, req.user)));

  return r;
};
