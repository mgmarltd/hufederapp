const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const PROVINCES = [
  'Adana','Adıyaman','Afyonkarahisar','Ağrı','Aksaray','Amasya','Ankara','Antalya',
  'Ardahan','Artvin','Aydın','Balıkesir','Bartın','Batman','Bayburt','Bilecik',
  'Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum',
  'Denizli','Diyarbakır','Düzce','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir',
  'Gaziantep','Giresun','Gümüşhane','Hakkari','Hatay','Iğdır','Isparta','İstanbul',
  'İzmir','Kahramanmaraş','Karabük','Karaman','Kars','Kastamonu','Kayseri','Kırıkkale',
  'Kırklareli','Kırşehir','Kilis','Kocaeli','Konya','Kütahya','Malatya','Manisa',
  'Mardin','Mersin','Muğla','Muş','Nevşehir','Niğde','Ordu','Osmaniye','Rize',
  'Sakarya','Samsun','Siirt','Sinop','Sivas','Şanlıurfa','Şırnak','Tekirdağ','Tokat',
  'Trabzon','Tunceli','Uşak','Van','Yalova','Yozgat','Zonguldak',
];

const BARS_BY_PROVINCE = {
  Ankara: ['Ankara Barosu', 'Ankara 2 Nolu Barosu'],
  İstanbul: ['İstanbul Barosu', 'İstanbul 2 Nolu Barosu'],
  İzmir: ['İzmir Barosu'],
  Bursa: ['Bursa Barosu'],
  Adana: ['Adana Barosu'],
  Antalya: ['Antalya Barosu'],
  Konya: ['Konya Barosu'],
  Gaziantep: ['Gaziantep Barosu'],
};

const SPECIALTIES = [
  { group: 'CEZA HUKUKU', items: ['Ceza Hukuku', 'İcra Ceza ve İnfaz Hukuku'] },
  { group: 'ÖZEL HUKUK', items: ['Medeni Hukuk', 'Borçlar Hukuku', 'Aile Hukuku', 'Miras Hukuku', 'Gayrimenkul / Taşınmaz Hukuku', 'Tüketici Hukuku', 'Sigorta Hukuku'] },
  { group: 'TICARET HUKUKU', items: ['Ticaret Hukuku', 'Şirketler Hukuku', 'Rekabet Hukuku'] },
  { group: 'KAMU HUKUKU', items: ['İdare Hukuku', 'Vergi Hukuku', 'Anayasa Hukuku'] },
  { group: 'İŞ HUKUKU', items: ['İş Hukuku', 'Sosyal Güvenlik Hukuku'] },
];

function seed(db, { withSampleContent = true } = {}) {
  const insertProvince = db.prepare('INSERT OR IGNORE INTO provinces (name) VALUES (?)');
  const insertBar = db.prepare('INSERT INTO bars (province_name, name) VALUES (?, ?)');
  const insertGroup = db.prepare('INSERT INTO specialty_groups (name, sort_order) VALUES (?, ?)');
  const insertSpecialty = db.prepare('INSERT INTO specialties (group_id, name) VALUES (?, ?)');

  const tx = db.transaction(() => {
    for (const p of PROVINCES) insertProvince.run(p);
    for (const [province, bars] of Object.entries(BARS_BY_PROVINCE)) {
      for (const b of bars) insertBar.run(province, b);
    }
    SPECIALTIES.forEach((g, i) => {
      const info = insertGroup.run(g.group, i);
      for (const s of g.items) insertSpecialty.run(info.lastInsertRowid, s);
    });
  });
  tx();

  // Admin user
  const adminId = 'usr_admin';
  db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, status, role, baro_ili, baro_adi, baro_sicil_no)
    VALUES (?, ?, ?, ?, 'active', 'admin', ?, ?, ?)
  `).run(
    adminId,
    'admin@hufeder.com',
    bcrypt.hashSync('admin123', 8),
    'Admin User',
    'Ankara',
    'Ankara Barosu',
    '00000001'
  );

  if (!withSampleContent) return { adminId };

  // Sample feed items
  const feedItems = [
    { category: 'Mevzuat',  title: 'Yeni Avukatlık Kanunu Değişiklikleri', snippet: 'Avukatlık Kanununda yapılan son değişiklikler...', body: 'Avukatlık Kanununda yapılan son değişiklikler ile birlikte baro kayıt ücretleri yeniden düzenlendi.' },
    { category: 'Yargıtay', title: 'Yargıtay 3. HD - Kira Tespiti Kararı',  snippet: 'Yargıtay 3. Hukuk Dairesi, kira tespit davalarında...', body: 'Yargıtay 3. Hukuk Dairesi önemli bir karar yayımladı.' },
    { category: 'Duyuru',   title: 'HuFeder Olağan Genel Kurul Duyurusu',  snippet: '2025 yılı olağan genel kurul toplantımız...', body: '2025 yılı olağan genel kurul toplantımız Ankara Merkez ofisimizde gerçekleştirilecektir.' },
    { category: 'Haber',    title: 'Fenerbahçe Hukuk Zaferi',              snippet: 'Kulübümüz aleyhine açılan tazminat davasında...', body: 'Kulübümüz aleyhine açılan tazminat davasında Fenerbahçe Spor Kulübü lehine karar çıktı.' },
  ];
  const insFeed = db.prepare(`
    INSERT INTO feed_items (id, category, title, snippet, body, author_id, published_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);
  feedItems.forEach((f, i) => insFeed.run(randomUUID(), f.category, f.title, f.snippet, f.body, adminId, `-${i} hours`));

  // Sample events
  const insEvent = db.prepare('INSERT INTO events (id, title, venue, starts_at) VALUES (?, ?, ?, ?)');
  insEvent.run(randomUUID(), 'HuFeder Olağan Genel Kurul', 'Ankara Merkez Ofis', '2026-06-15T14:00:00Z');
  insEvent.run(randomUUID(), 'Spor Hukuku Semineri',       'Online',              '2026-06-22T10:00:00Z');
  insEvent.run(randomUUID(), 'Fenerbahçe - Galatasaray Derbisi Hukuku', 'Online', '2026-07-01T19:00:00Z');

  return { adminId };
}

module.exports = { seed, PROVINCES, BARS_BY_PROVINCE, SPECIALTIES };
