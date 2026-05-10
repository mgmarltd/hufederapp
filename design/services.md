# HuFeder — Backend Services & CRUD Spec

This file maps every screen in the app to the backend operations it needs in order to stop using the in-memory mock data in `src/data/*` and become fully dynamic.

Conventions:
- Base URL: `/api/v1`
- All authenticated endpoints expect `Authorization: Bearer <jwt>` (issued at login).
- Resource paths are kebab-case plural (`/feed-items`, `/members`).
- List endpoints support pagination (`?page=1&pageSize=20`) and a `total` field in the response.
- Timestamps: ISO-8601 in UTC.

---

## 0. Cross-cutting

### Auth & Session
| Method | Path | Purpose | Used by |
|---|---|---|---|
| POST | `/auth/login` | Email + password → JWT + user | `LoginScreen` |
| POST | `/auth/logout` | Invalidate token | `ProfileScreen` (Çıkış Yap) |
| POST | `/auth/refresh` | Rotate JWT | App boot, 401 retry |
| GET  | `/me` | Current user profile (full) | App boot, `HomeScreen`, `ProfileScreen`, `DuesScreen` |

**Login request**
```json
POST /auth/login
{ "email": "ornek@hufeder.com", "password": "••••••" }

200 →
{ "token": "eyJ...", "user": { /* User */ } }
401 → invalid credentials
403 → account pending admin approval
```

### Reference data (read-only, cacheable)
| Method | Path | Purpose | Used by |
|---|---|---|---|
| GET | `/provinces` | All 81 Turkish provinces | `CityPicker` |
| GET | `/provinces/:province/bars` | Bars in a province | `BarPicker` |
| GET | `/specialties` | Grouped specialty list | `Step4Specialties` |

---

## 1. Auth screens

### 1.1 `LoginScreen` — `01-login.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **C** session | `POST /auth/login` | See above. On 403 (pending), surface "Başvurunuz inceleniyor" toast. |
| **R** session | `GET /me` (after login) | Hydrates `AuthContext`. |

### 1.2 Signup wizard — `02-…` through `09-…`
The 5 steps are a single client-side draft. Persist on submit.

| Op | Endpoint | Notes |
|---|---|---|
| **R** provinces | `GET /provinces` | Step 3 city picker. |
| **R** bars | `GET /provinces/:province/bars` | Step 3 bar picker, requires city. |
| **R** specialties | `GET /specialties` | Step 4 checklist groups. |
| **C** application | `POST /membership-applications` | Step 5 submit. Body = full SignupForm. Returns the application + `status: "pending"`. Account is not yet usable. |
| **R** my application | `GET /membership-applications/me` | Lets a returning unapproved user check status. |

**Application payload**
```json
POST /membership-applications
{
  "email": "...",
  "password": "...",
  "fullName": "...",
  "phone": "...",
  "tcNo": "...",
  "baroIli": "Ankara",
  "baroAdi": "Ankara Barosu",
  "baroSicilNo": "12341234",
  "hukukFakultesi": "Bilkent",
  "mezuniyetYili": "2022",
  "uzmanlik": ["Aile Hukuku", "Ceza Hukuku"]
}

201 → { "id": "app_...", "status": "pending", "createdAt": "..." }
409 → email already in use
422 → validation errors (per-field map)
```

### 1.3 `CityPicker` (modal) — `05-bar-city-picker.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** | `GET /provinces?q=ank` | Server-side search optional; 81 items is small enough to ship the full list and filter client-side. |

### 1.4 `BarPicker` (modal) — `06-bar-picker.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** | `GET /provinces/:province/bars?q=ank` | Returns `[{ id, name }]`. |

---

## 2. Authenticated tabs

### 2.1 `HomeScreen` — `10-home-dashboard.jpg`
Compose dashboard from several reads. Consider a single `GET /me/dashboard` aggregator to save round-trips on cold app open.

| Op | Endpoint | Notes |
|---|---|---|
| **R** user | `GET /me` | Greeting + initials + `duesPaid` for the alert banner. |
| **R** latest feed | `GET /feed-items?limit=4&sort=-publishedAt` | "Son İçerikler" list. |
| **R** upcoming events | `GET /events?upcoming=true&limit=3` | "Yaklaşan Etkinlikler" list. |
| **R** notifications count | `GET /me/notifications/unread-count` | Bell badge. |
| (Optional) **R** dashboard | `GET /me/dashboard` | Returns the above three in one payload. |

### 2.2 `FeedScreen` — `11-feed-list.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** list | `GET /feed-items?category=Mevzuat&page=1&pageSize=20` | `category=Tümü` (or omitted) returns all. Supports infinite scroll. |
| **R** categories | `GET /feed-categories` | Powers filter chips if categories are dynamic; otherwise hardcode `['Mevzuat','Yargıtay','Duyuru','Haber']`. |

### 2.3 `ArticleScreen` (modal) — `12-feed-article-detail.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** | `GET /feed-items/:id` | Full body, related links. |
| (Optional) **U** view-count | `POST /feed-items/:id/views` | Analytics ping. |

### 2.4 `MembersScreen` — `13-members-directory.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** list | `GET /members?q=&city=İstanbul&specialty=Aile&page=1&pageSize=20` | `q` matches name/bar/city. Returns `{ items, total }`. |
| **R** filter facets | `GET /members/facets` | Returns available cities + specialties to populate filter chips dynamically. |

### 2.5 `MemberProfileScreen` (modal) — `14-member-profile.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** | `GET /members/:id` | Public-facing fields only (no phone/TC/email by default — privacy). |

### 2.6 `DuesScreen` — `15-dues-payments.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** status | `GET /me/dues` | `{ paid: bool, totalPaid, recordCount, year }` for the status card + stat tiles. |
| **R** history | `GET /me/dues/payments?page=1&pageSize=20` | Payment history list. |

### 2.7 `ProfileScreen` — `16-profile.jpg`
| Op | Endpoint | Notes |
|---|---|---|
| **R** | `GET /me` | Full profile (membership, personal, professional, specialties). |
| **U** | `PATCH /me` | Edit personal/professional fields (when an Edit screen is added). Some fields (`email`, `baroSicilNo`) may be read-only. |
| **U** | `PATCH /me/preferences` | Theme (`dark|light`), notification toggles. |
| **U** password | `POST /me/password` | `{ current, next }`. |
| **C** logout | `POST /auth/logout` | Çıkış Yap button. |
| (Optional) **D** | `DELETE /me` | Account deletion request — usually queued for admin processing. |

---

## 3. Data shapes (DTOs)

```ts
type FeedItem = {
  id: string;
  category: 'Mevzuat' | 'Yargıtay' | 'Duyuru' | 'Haber';
  title: string;
  snippet: string;     // server-truncated for list views
  body: string;        // full article (only on detail GET)
  publishedAt: string; // ISO
  author?: { id: string; name: string };
};

type EventItem = {
  id: string;
  title: string;
  venue: string;       // "Online" or physical address
  startsAt: string;    // ISO; client formats to day/month chip
  endsAt?: string;
};

type Member = {
  id: string;
  fullName: string;
  initials: string;        // server-derived; client may also compute
  baroIli: string;         // city
  baroAdi: string;         // bar association name
  baroSicilNo: string;
  uzmanlik: string[];
  // Hidden in directory listings:
  email?: string;
  phone?: string;
  tcNo?: string;
};

type Me = Member & {
  status: 'Aktif Üye' | 'Beklemede' | 'Pasif';
  duesPaid: boolean;
  hukukFakultesi?: string;
  mezuniyetYili?: string;
  preferences: { theme: 'light' | 'dark' };
};

type DuesPayment = {
  id: string;
  amount: number;          // TL
  paidAt: string;
  method: 'cash' | 'bank-transfer' | 'card';
  note?: string;
};

type MembershipApplication = {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  // ...all SignupForm fields
};
```

---

## 4. Admin / back-office endpoints (no UI yet)

The mobile app reads dynamic content; an admin tool (web or in-app role-gated) needs to write it.

| Resource | C | R | U | D |
|---|---|---|---|---|
| Membership applications | — (member-facing) | `GET /admin/membership-applications?status=pending` | `POST /admin/membership-applications/:id/approve`, `…/reject` | rare |
| Members | (auto-created on approve) | `GET /admin/members` | `PATCH /admin/members/:id` (suspend, change bar, etc.) | `DELETE /admin/members/:id` |
| Feed items | `POST /admin/feed-items` | `GET /admin/feed-items` | `PATCH /admin/feed-items/:id` | `DELETE /admin/feed-items/:id` |
| Events | `POST /admin/events` | `GET /admin/events` | `PATCH /admin/events/:id` | `DELETE /admin/events/:id` |
| Dues | `POST /admin/members/:id/dues/payments` | `GET /admin/members/:id/dues/payments` | `PATCH /admin/dues/payments/:id` | `DELETE /admin/dues/payments/:id` |
| Provinces / Bars | seeded once | `GET /admin/bars` | `PATCH /admin/bars/:id` | rarely |

---

## 5. Suggested client-side architecture

To wire this in, replace the static imports under `src/data/*` with a thin service layer. Recommended layout:

```
src/
  api/
    client.ts          // fetch wrapper, baseURL, auth header, 401 → refresh
    auth.ts            // login, logout, me
    feed.ts            // listFeed, getFeedItem
    events.ts
    members.ts
    dues.ts
    applications.ts    // create, getMine
    reference.ts       // provinces, bars, specialties
  hooks/
    useFeed.ts         // wraps api/feed with React Query (or SWR)
    useMembers.ts
    useDues.ts
    useMe.ts
```

- Use **React Query** (`@tanstack/react-query`) for caching, refetch-on-focus, and pagination — fits the screens above cleanly without writing reducers.
- Store the JWT in AsyncStorage; bootstrap the auth context with `GET /me` on cold start.
- All list screens (Feed, Members, Dues history) should use `useInfiniteQuery` keyed on filters.
- Reference data (provinces, bars, specialties) should be cached with a long `staleTime` (e.g. 24h).

---

## 6. Mapping summary

| Screen | Reads | Writes |
|---|---|---|
| Login | `/me` (after login) | `/auth/login` |
| Signup 1–4 | `/provinces`, `/provinces/:p/bars`, `/specialties` | — |
| Signup 5 | — | `POST /membership-applications` |
| City Picker | `/provinces` | — |
| Bar Picker | `/provinces/:p/bars` | — |
| Home | `/me`, `/feed-items`, `/events`, `/me/notifications/unread-count` | — |
| Feed | `/feed-items?category=…` | — |
| Article | `/feed-items/:id` | (optional view ping) |
| Members | `/members?…`, `/members/facets` | — |
| Member Profile | `/members/:id` | — |
| Dues | `/me/dues`, `/me/dues/payments` | — |
| Profile | `/me` | `PATCH /me`, `PATCH /me/preferences`, `POST /me/password`, `POST /auth/logout` |
