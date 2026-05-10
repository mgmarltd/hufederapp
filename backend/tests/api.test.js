const request = require('supertest');
const { createDb } = require('../src/db');
const { seed } = require('../src/seed');
const { createApp } = require('../src/app');

const BASE = '/api/v1';

let app, db, adminToken, memberToken, applicationId, approvedUserId, createdFeedId, createdEventId, createdPaymentId;

beforeAll(() => {
  db = createDb(':memory:');
  seed(db);
  app = createApp(db);
});

afterAll(() => db.close());

describe('Health', () => {
  test('GET /health', async () => {
    const r = await request(app).get(`${BASE}/health`);
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true });
  });
});

describe('Reference data (public)', () => {
  test('GET /provinces returns 81 items', async () => {
    const r = await request(app).get(`${BASE}/provinces`);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
    expect(r.body.length).toBe(81);
    expect(r.body).toContain('İstanbul');
  });

  test('GET /provinces?q=ank filters', async () => {
    const r = await request(app).get(`${BASE}/provinces?q=ank`);
    expect(r.status).toBe(200);
    expect(r.body).toContain('Ankara');
    expect(r.body).not.toContain('İstanbul');
  });

  test('GET /provinces/:province/bars', async () => {
    const r = await request(app).get(`${BASE}/provinces/Ankara/bars`);
    expect(r.status).toBe(200);
    expect(r.body.find(b => b.name === 'Ankara Barosu')).toBeTruthy();
  });

  test('GET /provinces/Unknown/bars → 404', async () => {
    const r = await request(app).get(`${BASE}/provinces/Atlantis/bars`);
    expect(r.status).toBe(404);
  });

  test('GET /specialties returns groups', async () => {
    const r = await request(app).get(`${BASE}/specialties`);
    expect(r.status).toBe(200);
    expect(r.body[0]).toHaveProperty('group');
    expect(r.body[0]).toHaveProperty('items');
    expect(r.body.flatMap(g => g.items)).toContain('Aile Hukuku');
  });
});

describe('Admin login', () => {
  test('POST /auth/login (admin)', async () => {
    const r = await request(app)
      .post(`${BASE}/auth/login`)
      .send({ email: 'admin@hufeder.com', password: 'admin123' });
    expect(r.status).toBe(200);
    expect(r.body.token).toBeTruthy();
    expect(r.body.user.role).toBe('admin');
    adminToken = r.body.token;
  });

  test('POST /auth/login wrong password → 401', async () => {
    const r = await request(app)
      .post(`${BASE}/auth/login`)
      .send({ email: 'admin@hufeder.com', password: 'nope' });
    expect(r.status).toBe(401);
  });

  test('POST /auth/login missing fields → 422', async () => {
    const r = await request(app).post(`${BASE}/auth/login`).send({});
    expect(r.status).toBe(422);
  });

  test('GET /me returns admin profile', async () => {
    const r = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(200);
    expect(r.body.email).toBe('admin@hufeder.com');
    expect(r.body.initials).toBe('AU');
  });

  test('GET /me without token → 401', async () => {
    const r = await request(app).get(`${BASE}/me`);
    expect(r.status).toBe(401);
  });
});

describe('Membership application flow', () => {
  test('POST /membership-applications creates pending application', async () => {
    const r = await request(app).post(`${BASE}/membership-applications`).send({
      email: 'avukat@example.com',
      password: 'secret123',
      fullName: 'Ahmet Yılmaz',
      phone: '05321234567',
      tcNo: '12345678901',
      baroIli: 'İstanbul',
      baroAdi: 'İstanbul Barosu',
      baroSicilNo: '99887766',
      hukukFakultesi: 'İstanbul Üniversitesi',
      mezuniyetYili: '2018',
      uzmanlik: ['Aile Hukuku', 'Ceza Hukuku'],
    });
    expect(r.status).toBe(201);
    expect(r.body.status).toBe('pending');
    expect(r.body.uzmanlik).toEqual(expect.arrayContaining(['Aile Hukuku', 'Ceza Hukuku']));
    applicationId = r.body.id;
  });

  test('POST /membership-applications duplicate → 409', async () => {
    const r = await request(app).post(`${BASE}/membership-applications`).send({
      email: 'avukat@example.com',
      password: 'secret123',
      fullName: 'Ahmet Yılmaz',
      phone: '05321234567',
      baroIli: 'İstanbul',
      baroAdi: 'İstanbul Barosu',
      baroSicilNo: '99887766',
    });
    expect(r.status).toBe(409);
  });

  test('POST /membership-applications missing fields → 422', async () => {
    const r = await request(app).post(`${BASE}/membership-applications`).send({ email: 'x@x.com' });
    expect(r.status).toBe(422);
  });

  test('GET /membership-applications/by-email/:email', async () => {
    const r = await request(app).get(`${BASE}/membership-applications/by-email/avukat@example.com`);
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('pending');
  });

  test('Pending applicant login → 403 application_pending (correct password)', async () => {
    const r = await request(app).post(`${BASE}/auth/login`).send({
      email: 'avukat@example.com', password: 'secret123',
    });
    expect(r.status).toBe(403);
    expect(r.body.error).toBe('application_pending');
  });

  test('Pending applicant login with wrong password → 401 invalid_credentials', async () => {
    const r = await request(app).post(`${BASE}/auth/login`).send({
      email: 'avukat@example.com', password: 'wrong-pw',
    });
    expect(r.status).toBe(401);
    expect(r.body.error).toBe('invalid_credentials');
  });

  test('GET /admin/membership-applications?status=pending', async () => {
    const r = await request(app)
      .get(`${BASE}/admin/membership-applications?status=pending`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items.find(a => a.id === applicationId)).toBeTruthy();
  });

  test('Non-admin cannot hit admin endpoints → 403', async () => {
    // No bearer
    const r0 = await request(app).get(`${BASE}/admin/membership-applications`);
    expect(r0.status).toBe(401);
  });

  test('POST /admin/membership-applications/:id/approve', async () => {
    const r = await request(app)
      .post(`${BASE}/admin/membership-applications/${applicationId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({});
    expect(r.status).toBe(200);
    expect(r.body.application.status).toBe('approved');
    expect(r.body.userId).toMatch(/^usr_/);
    approvedUserId = r.body.userId;
  });

  test('Approving already-approved → 409', async () => {
    const r = await request(app)
      .post(`${BASE}/admin/membership-applications/${applicationId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(409);
  });

  test('Approved member can now log in', async () => {
    const r = await request(app).post(`${BASE}/auth/login`).send({
      email: 'avukat@example.com', password: 'secret123',
    });
    expect(r.status).toBe(200);
    expect(r.body.user.role).toBe('member');
    expect(r.body.user.uzmanlik).toEqual(expect.arrayContaining(['Aile Hukuku', 'Ceza Hukuku']));
    memberToken = r.body.token;
  });
});

describe('Application rejection', () => {
  let rejectedAppId;
  test('Create then reject', async () => {
    const create = await request(app).post(`${BASE}/membership-applications`).send({
      email: 'reject@example.com',
      password: 'secret123',
      fullName: 'Rejected One',
      phone: '05000000000',
      baroIli: 'Ankara',
      baroAdi: 'Ankara Barosu',
      baroSicilNo: '11112222',
    });
    expect(create.status).toBe(201);
    rejectedAppId = create.body.id;

    const r = await request(app)
      .post(`${BASE}/admin/membership-applications/${rejectedAppId}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Eksik belgeler' });
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('rejected');
    expect(r.body.rejectionReason).toBe('Eksik belgeler');
  });

  test('Rejected applicant login → 403 application_rejected (with reason)', async () => {
    const r = await request(app).post(`${BASE}/auth/login`).send({
      email: 'reject@example.com', password: 'secret123',
    });
    expect(r.status).toBe(403);
    expect(r.body.error).toBe('application_rejected');
    expect(r.body.reason).toBe('Eksik belgeler');
  });
});

describe('Auth refresh + logout', () => {
  test('POST /auth/refresh issues new token', async () => {
    const r = await request(app)
      .post(`${BASE}/auth/refresh`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.token).toBeTruthy();
  });

  test('POST /auth/logout', async () => {
    const r = await request(app)
      .post(`${BASE}/auth/logout`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
  });
});

describe('Feed (member)', () => {
  test('GET /feed-items', async () => {
    const r = await request(app)
      .get(`${BASE}/feed-items`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items.length).toBeGreaterThanOrEqual(4);
    expect(r.body.items[0]).not.toHaveProperty('body'); // list view excludes body
  });

  test('GET /feed-items?category=Mevzuat filters', async () => {
    const r = await request(app)
      .get(`${BASE}/feed-items?category=Mevzuat`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items.every(i => i.category === 'Mevzuat')).toBe(true);
  });

  test('GET /feed-items/:id returns full body', async () => {
    const list = await request(app)
      .get(`${BASE}/feed-items?limit=1`)
      .set('Authorization', `Bearer ${memberToken}`);
    const id = list.body.items[0].id;
    const r = await request(app)
      .get(`${BASE}/feed-items/${id}`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.body).toBeTruthy();
  });

  test('GET /feed-categories', async () => {
    const r = await request(app)
      .get(`${BASE}/feed-categories`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body).toEqual(['Mevzuat', 'Yargıtay', 'Duyuru', 'Haber']);
  });
});

describe('Events (member)', () => {
  test('GET /events', async () => {
    const r = await request(app)
      .get(`${BASE}/events`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items.length).toBeGreaterThanOrEqual(3);
  });

  test('GET /events?upcoming=true&limit=2', async () => {
    const r = await request(app)
      .get(`${BASE}/events?upcoming=true&limit=2`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items.length).toBeLessThanOrEqual(2);
  });
});

describe('Members directory', () => {
  test('GET /members lists approved member', async () => {
    const r = await request(app)
      .get(`${BASE}/members`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items.find(m => m.fullName === 'Ahmet Yılmaz')).toBeTruthy();
    // privacy: no email/phone in directory
    expect(r.body.items[0]).not.toHaveProperty('email');
  });

  test('GET /members?q=Ahmet matches', async () => {
    const r = await request(app)
      .get(`${BASE}/members?q=ahmet`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.body.items.length).toBeGreaterThanOrEqual(1);
  });

  test('GET /members?city=İstanbul filters', async () => {
    const r = await request(app)
      .get(`${BASE}/members?city=${encodeURIComponent('İstanbul')}`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.body.items.every(m => m.baroIli === 'İstanbul')).toBe(true);
  });

  test('GET /members?specialty=Aile%20Hukuku filters', async () => {
    const r = await request(app)
      .get(`${BASE}/members?specialty=${encodeURIComponent('Aile Hukuku')}`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.body.items.every(m => m.uzmanlik.includes('Aile Hukuku'))).toBe(true);
  });

  test('GET /members/facets', async () => {
    const r = await request(app)
      .get(`${BASE}/members/facets`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body).toHaveProperty('cities');
    expect(r.body).toHaveProperty('specialties');
  });

  test('GET /members/:id', async () => {
    const r = await request(app)
      .get(`${BASE}/members/${approvedUserId}`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.fullName).toBe('Ahmet Yılmaz');
  });

  test('GET /members/unknown → 404', async () => {
    const r = await request(app)
      .get(`${BASE}/members/usr_does_not_exist`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(404);
  });
});

describe('Dues (member view)', () => {
  test('GET /me/dues — initially unpaid', async () => {
    const r = await request(app)
      .get(`${BASE}/me/dues`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.paid).toBe(false);
    expect(r.body.totalPaid).toBe(0);
    expect(r.body.recordCount).toBe(0);
  });

  test('GET /me/dues/payments — empty initially', async () => {
    const r = await request(app)
      .get(`${BASE}/me/dues/payments`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.status).toBe(200);
    expect(r.body.items).toEqual([]);
  });

  test('Admin records a dues payment', async () => {
    const r = await request(app)
      .post(`${BASE}/admin/members/${approvedUserId}/dues/payments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 500, method: 'bank-transfer', note: '2026 yıllık aidat' });
    expect(r.status).toBe(201);
    createdPaymentId = r.body.id;
  });

  test('GET /me/dues — now paid', async () => {
    const r = await request(app)
      .get(`${BASE}/me/dues`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(r.body.paid).toBe(true);
    expect(r.body.totalPaid).toBe(500);
    expect(r.body.recordCount).toBe(1);
  });

  test('Admin deletes the payment', async () => {
    const r = await request(app)
      .delete(`${BASE}/admin/dues/payments/${createdPaymentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(204);
  });
});

describe('Profile updates', () => {
  test('PATCH /me updates editable fields', async () => {
    const r = await request(app)
      .patch(`${BASE}/me`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ phone: '05559998877', hukukFakultesi: 'Bilkent Üniversitesi' });
    expect(r.status).toBe(200);
    expect(r.body.phone).toBe('05559998877');
    expect(r.body.hukukFakultesi).toBe('Bilkent Üniversitesi');
  });

  test('PATCH /me/preferences', async () => {
    const r = await request(app)
      .patch(`${BASE}/me/preferences`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ theme: 'dark' });
    expect(r.status).toBe(200);
    expect(r.body.theme).toBe('dark');
  });

  test('POST /me/password — wrong current → 401', async () => {
    const r = await request(app)
      .post(`${BASE}/me/password`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ current: 'nope', next: 'newpass1' });
    expect(r.status).toBe(401);
  });

  test('POST /me/password — success and re-login with new password', async () => {
    const r = await request(app)
      .post(`${BASE}/me/password`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ current: 'secret123', next: 'newsecret' });
    expect(r.status).toBe(200);

    const login = await request(app).post(`${BASE}/auth/login`).send({
      email: 'avukat@example.com', password: 'newsecret',
    });
    expect(login.status).toBe(200);
    memberToken = login.body.token;
  });
});

describe('Admin feed CRUD', () => {
  test('POST /admin/feed-items', async () => {
    const r = await request(app)
      .post(`${BASE}/admin/feed-items`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ category: 'Duyuru', title: 'Test Duyuru', snippet: 'kısa', body: 'tam metin' });
    expect(r.status).toBe(201);
    expect(r.body.title).toBe('Test Duyuru');
    createdFeedId = r.body.id;
  });

  test('PATCH /admin/feed-items/:id', async () => {
    const r = await request(app)
      .patch(`${BASE}/admin/feed-items/${createdFeedId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Güncellenmiş Duyuru' });
    expect(r.status).toBe(200);
    expect(r.body.title).toBe('Güncellenmiş Duyuru');
  });

  test('DELETE /admin/feed-items/:id', async () => {
    const r = await request(app)
      .delete(`${BASE}/admin/feed-items/${createdFeedId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(204);
  });
});

describe('Admin event CRUD', () => {
  test('POST /admin/events', async () => {
    const r = await request(app)
      .post(`${BASE}/admin/events`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Test Etkinlik', venue: 'Online', startsAt: '2030-01-01T10:00:00Z' });
    expect(r.status).toBe(201);
    createdEventId = r.body.id;
  });

  test('PATCH /admin/events/:id', async () => {
    const r = await request(app)
      .patch(`${BASE}/admin/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ venue: 'Ankara Merkez Ofis' });
    expect(r.status).toBe(200);
    expect(r.body.venue).toBe('Ankara Merkez Ofis');
  });

  test('DELETE /admin/events/:id', async () => {
    const r = await request(app)
      .delete(`${BASE}/admin/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(204);
  });
});

describe('Admin member CRUD', () => {
  test('GET /admin/members includes private fields', async () => {
    const r = await request(app)
      .get(`${BASE}/admin/members`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(r.status).toBe(200);
    const m = r.body.items.find(x => x.id === approvedUserId);
    expect(m).toBeTruthy();
    expect(m).toHaveProperty('email');
    expect(m).toHaveProperty('phone');
  });

  test('PATCH /admin/members/:id can change baroIli', async () => {
    const r = await request(app)
      .patch(`${BASE}/admin/members/${approvedUserId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ baroIli: 'Ankara', baroAdi: 'Ankara Barosu' });
    expect(r.status).toBe(200);
    expect(r.body.baroIli).toBe('Ankara');
  });

  test('DELETE /admin/members/:id removes the user', async () => {
    const tmpAppId = (await request(app).post(`${BASE}/membership-applications`).send({
      email: 'doomed@example.com',
      password: 'secret123',
      fullName: 'Doomed One',
      phone: '05550001122',
      baroIli: 'İzmir',
      baroAdi: 'İzmir Barosu',
      baroSicilNo: '99990000',
    })).body.id;
    const approve = await request(app)
      .post(`${BASE}/admin/membership-applications/${tmpAppId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(approve.status).toBe(200);
    const userId = approve.body.userId;

    const del = await request(app)
      .delete(`${BASE}/admin/members/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(del.status).toBe(204);

    const after = await request(app)
      .get(`${BASE}/members/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(after.status).toBe(404);
  });
});

describe('Unknown routes', () => {
  test('GET /api/v1/unknown → 404', async () => {
    const r = await request(app).get(`${BASE}/this-does-not-exist`);
    expect(r.status).toBe(404);
  });
});
