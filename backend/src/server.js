const path = require('path');
const { createDb } = require('./db');
const { seed } = require('./seed');
const { createApp } = require('./app');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'hufeder.sqlite');
const isFresh = process.env.FRESH === '1' || dbPath === ':memory:';
const db = createDb(dbPath);

if (isFresh) {
  // wipe + reseed
  for (const t of ['dues_payments','events','feed_items','application_specialties','membership_applications','user_specialties','users','specialties','specialty_groups','bars','provinces']) {
    try { db.exec(`DELETE FROM ${t};`); } catch {}
  }
}
const empty = db.prepare('SELECT COUNT(*) AS c FROM provinces').get().c === 0;
if (empty) seed(db);

const app = createApp(db);
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`HuFeder API on :${port}`));
