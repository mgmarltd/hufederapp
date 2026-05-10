const express = require('express');

module.exports = (db) => {
  const r = express.Router();

  r.get('/provinces', (req, res) => {
    const q = (req.query.q || '').toString().toLocaleLowerCase('tr-TR');
    const rows = db.prepare('SELECT name FROM provinces ORDER BY name').all().map(r => r.name);
    const filtered = q ? rows.filter(p => p.toLocaleLowerCase('tr-TR').includes(q)) : rows;
    res.json(filtered);
  });

  r.get('/provinces/:province/bars', (req, res) => {
    const province = req.params.province;
    const exists = db.prepare('SELECT 1 FROM provinces WHERE name = ?').get(province);
    if (!exists) return res.status(404).json({ error: 'province_not_found' });
    const q = (req.query.q || '').toString().toLocaleLowerCase('tr-TR');
    const rows = db.prepare('SELECT id, name FROM bars WHERE province_name = ? ORDER BY name').all(province);
    const filtered = q ? rows.filter(b => b.name.toLocaleLowerCase('tr-TR').includes(q)) : rows;
    res.json(filtered);
  });

  r.get('/specialties', (_req, res) => {
    const groups = db.prepare('SELECT id, name FROM specialty_groups ORDER BY sort_order').all();
    const items = db.prepare('SELECT group_id, name FROM specialties ORDER BY name').all();
    res.json(groups.map(g => ({
      group: g.name,
      items: items.filter(i => i.group_id === g.id).map(i => i.name),
    })));
  });

  return r;
};
