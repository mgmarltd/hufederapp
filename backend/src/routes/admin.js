const express = require('express');
const { randomUUID } = require('crypto');
const { requireAuth, requireAdmin } = require('../auth');
const { serializeApplication, serializeFeed, serializeEvent, serializeMember } = require('../serialize');

module.exports = (db) => {
  const r = express.Router();
  r.use(requireAuth(db), requireAdmin);

  // ── Membership applications ────────────────────────────────────────────
  r.get('/membership-applications', (req, res) => {
    const status = req.query.status || null;
    const where = status ? 'WHERE status = ?' : '';
    const params = status ? [status] : [];
    const items = db.prepare(`SELECT * FROM membership_applications ${where} ORDER BY created_at DESC`).all(...params);
    res.json({ items: items.map(a => serializeApplication(db, a)), total: items.length });
  });

  r.post('/membership-applications/:id/approve', (req, res) => {
    const app = db.prepare('SELECT * FROM membership_applications WHERE id = ?').get(req.params.id);
    if (!app) return res.status(404).json({ error: 'not_found' });
    if (app.status !== 'pending') return res.status(409).json({ error: 'already_reviewed' });

    const userId = 'usr_' + randomUUID().slice(0, 8);
    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO users (id, email, password_hash, full_name, phone, tc_no, baro_ili, baro_adi, baro_sicil_no, hukuk_fakultesi, mezuniyet_yili, status, role)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 'member')
      `).run(
        userId, app.email, app.password_hash, app.full_name, app.phone, app.tc_no,
        app.baro_ili, app.baro_adi, app.baro_sicil_no, app.hukuk_fakultesi, app.mezuniyet_yili
      );
      const specs = db.prepare('SELECT specialty FROM application_specialties WHERE application_id = ?').all(app.id);
      const insSpec = db.prepare('INSERT INTO user_specialties (user_id, specialty) VALUES (?, ?)');
      for (const s of specs) insSpec.run(userId, s.specialty);
      db.prepare("UPDATE membership_applications SET status = 'approved', reviewed_at = datetime('now'), user_id = ? WHERE id = ?").run(userId, app.id);
    });
    tx();
    const updated = db.prepare('SELECT * FROM membership_applications WHERE id = ?').get(app.id);
    res.json({ application: serializeApplication(db, updated), userId });
  });

  r.post('/membership-applications/:id/reject', (req, res) => {
    const app = db.prepare('SELECT * FROM membership_applications WHERE id = ?').get(req.params.id);
    if (!app) return res.status(404).json({ error: 'not_found' });
    if (app.status !== 'pending') return res.status(409).json({ error: 'already_reviewed' });
    db.prepare("UPDATE membership_applications SET status = 'rejected', reviewed_at = datetime('now'), rejection_reason = ? WHERE id = ?")
      .run((req.body && req.body.reason) || null, app.id);
    const updated = db.prepare('SELECT * FROM membership_applications WHERE id = ?').get(app.id);
    res.json(serializeApplication(db, updated));
  });

  // ── Members admin ──────────────────────────────────────────────────────
  r.get('/members', (_req, res) => {
    const items = db.prepare("SELECT * FROM users WHERE role = 'member' ORDER BY full_name").all();
    res.json({ items: items.map(u => serializeMember(db, u, { includePrivate: true })), total: items.length });
  });

  r.patch('/members/:id', (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!u) return res.status(404).json({ error: 'not_found' });
    const fields = { full_name: 'fullName', phone: 'phone', baro_ili: 'baroIli', baro_adi: 'baroAdi', status: 'status' };
    const sets = []; const params = [];
    for (const [col, key] of Object.entries(fields)) {
      if (key in (req.body || {})) { sets.push(`${col} = ?`); params.push(req.body[key]); }
    }
    if (sets.length) {
      params.push(u.id);
      db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    }
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);
    res.json(serializeMember(db, updated, { includePrivate: true }));
  });

  r.delete('/members/:id', (req, res) => {
    const info = db.prepare("DELETE FROM users WHERE id = ? AND role = 'member'").run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'not_found' });
    res.status(204).end();
  });

  // ── Feed admin ─────────────────────────────────────────────────────────
  r.post('/feed-items', (req, res) => {
    const b = req.body || {};
    const required = ['category', 'title', 'snippet', 'body'];
    const missing = required.filter(k => !b[k]);
    if (missing.length) return res.status(422).json({ error: 'validation', missing });
    const id = 'feed_' + randomUUID().slice(0, 8);
    db.prepare(`
      INSERT INTO feed_items (id, category, title, snippet, body, author_id) VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, b.category, b.title, b.snippet, b.body, req.user.id);
    const f = db.prepare('SELECT * FROM feed_items WHERE id = ?').get(id);
    res.status(201).json(serializeFeed(f, { full: true }));
  });

  r.patch('/feed-items/:id', (req, res) => {
    const f = db.prepare('SELECT * FROM feed_items WHERE id = ?').get(req.params.id);
    if (!f) return res.status(404).json({ error: 'not_found' });
    const fields = ['category', 'title', 'snippet', 'body'];
    const sets = []; const params = [];
    for (const k of fields) if (k in (req.body || {})) { sets.push(`${k} = ?`); params.push(req.body[k]); }
    if (sets.length) {
      params.push(f.id);
      db.prepare(`UPDATE feed_items SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    }
    const updated = db.prepare('SELECT * FROM feed_items WHERE id = ?').get(f.id);
    res.json(serializeFeed(updated, { full: true }));
  });

  r.delete('/feed-items/:id', (req, res) => {
    const info = db.prepare('DELETE FROM feed_items WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'not_found' });
    res.status(204).end();
  });

  // ── Events admin ───────────────────────────────────────────────────────
  r.post('/events', (req, res) => {
    const b = req.body || {};
    const required = ['title', 'venue', 'startsAt'];
    const missing = required.filter(k => !b[k]);
    if (missing.length) return res.status(422).json({ error: 'validation', missing });
    const id = 'evt_' + randomUUID().slice(0, 8);
    db.prepare('INSERT INTO events (id, title, venue, starts_at, ends_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, b.title, b.venue, b.startsAt, b.endsAt || null);
    const e = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    res.status(201).json(serializeEvent(e));
  });

  r.patch('/events/:id', (req, res) => {
    const e = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    if (!e) return res.status(404).json({ error: 'not_found' });
    const fields = { title: 'title', venue: 'venue', startsAt: 'starts_at', endsAt: 'ends_at' };
    const sets = []; const params = [];
    for (const [k, col] of Object.entries(fields)) {
      if (k in (req.body || {})) { sets.push(`${col} = ?`); params.push(req.body[k]); }
    }
    if (sets.length) {
      params.push(e.id);
      db.prepare(`UPDATE events SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    }
    const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(e.id);
    res.json(serializeEvent(updated));
  });

  r.delete('/events/:id', (req, res) => {
    const info = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'not_found' });
    res.status(204).end();
  });

  // ── Dues admin ─────────────────────────────────────────────────────────
  r.post('/members/:id/dues/payments', (req, res) => {
    const u = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'member'").get(req.params.id);
    if (!u) return res.status(404).json({ error: 'not_found' });
    const b = req.body || {};
    if (typeof b.amount !== 'number') return res.status(422).json({ error: 'amount_required' });
    const id = 'pay_' + randomUUID().slice(0, 8);
    db.prepare('INSERT INTO dues_payments (id, user_id, amount, method, note, paid_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, u.id, b.amount, b.method || 'cash', b.note || null, b.paidAt || new Date().toISOString());
    const p = db.prepare('SELECT id, user_id AS userId, amount, paid_at AS paidAt, method, note FROM dues_payments WHERE id = ?').get(id);
    res.status(201).json(p);
  });

  r.delete('/dues/payments/:id', (req, res) => {
    const info = db.prepare('DELETE FROM dues_payments WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'not_found' });
    res.status(204).end();
  });

  return r;
};
