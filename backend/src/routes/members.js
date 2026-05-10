const express = require('express');
const { requireAuth } = require('../auth');
const { serializeMember } = require('../serialize');

module.exports = (db) => {
  const r = express.Router();

  r.get('/members', requireAuth(db), (req, res) => {
    const q = (req.query.q || '').toString().toLocaleLowerCase('tr-TR');
    const city = req.query.city || null;
    const specialty = req.query.specialty || null;
    const limit = Math.min(parseInt(req.query.pageSize || '20', 10), 100);
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const offset = (page - 1) * limit;

    const conds = ["status = 'active'", "role = 'member'"];
    const params = [];
    if (city) { conds.push('baro_ili = ?'); params.push(city); }
    if (specialty) {
      conds.push('id IN (SELECT user_id FROM user_specialties WHERE specialty = ?)');
      params.push(specialty);
    }
    const where = 'WHERE ' + conds.join(' AND ');
    const all = db.prepare(`SELECT * FROM users ${where} ORDER BY full_name`).all(...params);
    const filtered = q
      ? all.filter(u =>
          (u.full_name || '').toLocaleLowerCase('tr-TR').includes(q) ||
          (u.baro_adi || '').toLocaleLowerCase('tr-TR').includes(q) ||
          (u.baro_ili || '').toLocaleLowerCase('tr-TR').includes(q))
      : all;
    const items = filtered.slice(offset, offset + limit).map(u => serializeMember(db, u));
    res.json({ items, total: filtered.length, page, pageSize: limit });
  });

  r.get('/members/facets', requireAuth(db), (_req, res) => {
    const cities = db.prepare("SELECT DISTINCT baro_ili AS c FROM users WHERE status='active' AND role='member' AND baro_ili IS NOT NULL ORDER BY c").all().map(r => r.c);
    const specialties = db.prepare('SELECT DISTINCT specialty AS s FROM user_specialties ORDER BY s').all().map(r => r.s);
    res.json({ cities, specialties });
  });

  r.get('/members/:id', requireAuth(db), (req, res) => {
    const u = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'member'").get(req.params.id);
    if (!u) return res.status(404).json({ error: 'not_found' });
    res.json(serializeMember(db, u));
  });

  return r;
};
