const express = require('express');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const { serializeApplication } = require('../serialize');

const REQUIRED = ['email','password','fullName','phone','baroIli','baroAdi','baroSicilNo'];

module.exports = (db) => {
  const r = express.Router();

  r.post('/membership-applications', (req, res) => {
    const b = req.body || {};
    const missing = REQUIRED.filter(k => !b[k]);
    if (missing.length) return res.status(422).json({ error: 'validation', missing });
    if ((b.password || '').length < 6) return res.status(422).json({ error: 'weak_password' });

    const existingUser = db.prepare('SELECT 1 FROM users WHERE email = ?').get(b.email);
    if (existingUser) return res.status(409).json({ error: 'email_in_use' });
    const existingApp = db.prepare("SELECT 1 FROM membership_applications WHERE email = ? AND status = 'pending'").get(b.email);
    if (existingApp) return res.status(409).json({ error: 'application_pending' });

    const id = 'app_' + randomUUID().slice(0, 8);
    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO membership_applications
        (id, email, password_hash, full_name, phone, tc_no, baro_ili, baro_adi, baro_sicil_no, hukuk_fakultesi, mezuniyet_yili)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        b.email,
        bcrypt.hashSync(b.password, 8),
        b.fullName,
        b.phone || null,
        b.tcNo || null,
        b.baroIli,
        b.baroAdi,
        b.baroSicilNo,
        b.hukukFakultesi || null,
        b.mezuniyetYili || null
      );
      const insSpec = db.prepare('INSERT INTO application_specialties (application_id, specialty) VALUES (?, ?)');
      for (const s of (b.uzmanlik || [])) insSpec.run(id, s);
    });
    tx();

    const app = db.prepare('SELECT * FROM membership_applications WHERE id = ?').get(id);
    res.status(201).json(serializeApplication(db, app));
  });

  // Look up by email — allows a returning unapproved user to check status without auth
  r.get('/membership-applications/by-email/:email', (req, res) => {
    const app = db.prepare(`
      SELECT * FROM membership_applications
      WHERE email = ?
      ORDER BY created_at DESC
      LIMIT 1
    `).get(req.params.email);
    if (!app) return res.status(404).json({ error: 'not_found' });
    res.json(serializeApplication(db, app));
  });

  return r;
};
