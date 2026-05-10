const express = require('express');
const bcrypt = require('bcryptjs');
const { requireAuth } = require('../auth');
const { serializeMe } = require('../serialize');

const EDITABLE = {
  fullName: 'full_name',
  phone: 'phone',
  tcNo: 'tc_no',
  hukukFakultesi: 'hukuk_fakultesi',
  mezuniyetYili: 'mezuniyet_yili',
};

module.exports = (db) => {
  const r = express.Router();

  r.patch('/me', requireAuth(db), (req, res) => {
    const sets = [];
    const params = [];
    for (const [key, col] of Object.entries(EDITABLE)) {
      if (key in (req.body || {})) {
        sets.push(`${col} = ?`);
        params.push(req.body[key]);
      }
    }
    if (sets.length === 0) return res.json(serializeMe(db, req.user));
    params.push(req.user.id);
    db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json(serializeMe(db, updated));
  });

  r.patch('/me/preferences', requireAuth(db), (req, res) => {
    const current = JSON.parse(req.user.preferences_json || '{}');
    const next = { ...current, ...(req.body || {}) };
    db.prepare('UPDATE users SET preferences_json = ? WHERE id = ?').run(JSON.stringify(next), req.user.id);
    res.json(next);
  });

  r.post('/me/password', requireAuth(db), (req, res) => {
    const { current, next } = req.body || {};
    if (!current || !next) return res.status(422).json({ error: 'missing_fields' });
    if (next.length < 6) return res.status(422).json({ error: 'weak_password' });
    if (!bcrypt.compareSync(current, req.user.password_hash)) {
      return res.status(401).json({ error: 'invalid_password' });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(next, 8), req.user.id);
    res.json({ ok: true });
  });

  return r;
};
