function initialsOf(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(n => n[0]?.toUpperCase() ?? '').join('') || '??';
}

function serializeMe(db, u) {
  const specialties = db.prepare('SELECT specialty FROM user_specialties WHERE user_id = ?').all(u.id).map(r => r.specialty);
  const dues = db.prepare('SELECT IFNULL(SUM(amount), 0) AS total, COUNT(*) AS count FROM dues_payments WHERE user_id = ?').get(u.id);
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    initials: initialsOf(u.full_name),
    phone: u.phone || '',
    tcNo: u.tc_no || '',
    baroIli: u.baro_ili || '',
    baroAdi: u.baro_adi || '',
    baroSicilNo: u.baro_sicil_no || '',
    hukukFakultesi: u.hukuk_fakultesi || '',
    mezuniyetYili: u.mezuniyet_yili || '',
    uzmanlik: specialties,
    duesPaid: dues.count > 0,
    status: u.status === 'active' ? 'Aktif Üye' : (u.status === 'pending' ? 'Beklemede' : 'Pasif'),
    role: u.role,
    preferences: JSON.parse(u.preferences_json || '{"theme":"light"}'),
  };
}

function serializeMember(db, u, { includePrivate = false } = {}) {
  const specialties = db.prepare('SELECT specialty FROM user_specialties WHERE user_id = ?').all(u.id).map(r => r.specialty);
  const out = {
    id: u.id,
    fullName: u.full_name,
    initials: initialsOf(u.full_name),
    baroIli: u.baro_ili || '',
    baroAdi: u.baro_adi || '',
    baroSicilNo: u.baro_sicil_no || '',
    uzmanlik: specialties,
  };
  if (includePrivate) {
    out.email = u.email;
    out.phone = u.phone || '';
    out.tcNo = u.tc_no || '';
  }
  return out;
}

function serializeFeed(f, { full = false } = {}) {
  const out = {
    id: f.id,
    category: f.category,
    title: f.title,
    snippet: f.snippet,
    publishedAt: f.published_at,
  };
  if (full) out.body = f.body;
  return out;
}

function serializeEvent(e) {
  return { id: e.id, title: e.title, venue: e.venue, startsAt: e.starts_at, endsAt: e.ends_at || null };
}

function serializeApplication(db, a) {
  const specialties = db.prepare('SELECT specialty FROM application_specialties WHERE application_id = ?').all(a.id).map(r => r.specialty);
  return {
    id: a.id,
    email: a.email,
    fullName: a.full_name,
    phone: a.phone || '',
    tcNo: a.tc_no || '',
    baroIli: a.baro_ili || '',
    baroAdi: a.baro_adi || '',
    baroSicilNo: a.baro_sicil_no || '',
    hukukFakultesi: a.hukuk_fakultesi || '',
    mezuniyetYili: a.mezuniyet_yili || '',
    uzmanlik: specialties,
    status: a.status,
    rejectionReason: a.rejection_reason || null,
    createdAt: a.created_at,
    reviewedAt: a.reviewed_at || null,
  };
}

module.exports = { initialsOf, serializeMe, serializeMember, serializeFeed, serializeEvent, serializeApplication };
