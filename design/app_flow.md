# HuFeder — App Flow

**HuFeder** (Hukukçu Fenerbahçeliler Derneği) is a mobile app for the Lawyer Fenerbahçe Supporters Association. Members are lawyers; the app provides authentication, a moderated membership application, a legal news/announcement feed, a member directory, dues tracking, and a profile area.

---

## 1. Authentication

### 1.1 Login — `01-login.jpg`
Entry screen. HuFeder logo + association tagline. Card form with:
- **E-posta** (email)
- **Şifre** (password, with show/hide eye toggle)
- **Giriş Yap** (Login) primary button
- Footer link: **"Henüz üye değil misiniz? Başvurun"** → starts the membership application flow (Section 2).

---

## 2. Membership Application — 5-Step Wizard

A linear, progress-tracked wizard. Header shows `Üyelik Başvurusu` plus the current step (e.g., `Hesap · Adım 1/5`). A back arrow returns to the previous step; a `Devam Et →` (Continue) primary button advances. The final step uses `Başvuruyu Gönder ✓` (Submit Application).

### 2.1 Step 1/5 — Account Info — `02-signup-step1-account.jpg`
`Hesap Bilgileri` — credentials used to log in.
- E-posta (required)
- Şifre (required, min 6 chars)
- Şifre Tekrar (required, confirmation)

### 2.2 Step 2/5 — Personal Info — `03-signup-step2-personal.jpg`
`Kişisel Bilgiler` — identity and contact.
- Ad Soyad (full name, required)
- Telefon (phone, required, format `05XX XXX XX XX`)
- T.C. Kimlik No (Turkish national ID, 11 digits, optional)

### 2.3 Step 3/5 — Professional Info — `04-signup-step3-professional.jpg`
`Mesleki Bilgiler` — bar association and education.
- **Baro İli** (required, dropdown) → opens **Bar City Picker** (`05-bar-city-picker.jpg`): full-screen modal listing all 81 Turkish provinces with a search field; selecting one closes the modal and populates Baro İli.
- **Baro Adı** (required, dropdown — **disabled until a city is chosen**) → opens **Bar Picker** (`06-bar-picker.jpg`): modal listing the bars within the selected province (e.g., "Ankara Barosu", "Ankara 2 Nolu Barosu") with search.
- Baro Sicil No (registration number, required, max 8 digits)
- Hukuk Fakültesi (law school, optional)
- Mezuniyet Yılı (graduation year, optional)

### 2.4 Step 4/5 — Specialties — `07-signup-step4-specialties.jpg`
`Uzmanlık` — multi-select grouped checklist of practice areas. Header counter shows "(N seçili)". Categories visible:
- **Ceza Hukuku** — Ceza Hukuku, İcra Ceza ve İnfaz Hukuku
- **Özel Hukuk** — Medeni, Borçlar, Aile, Miras, Gayrimenkul/Taşınmaz, Tüketici, Sigorta
- **Ticaret Hukuku** — (continues below the fold)

### 2.5 Step 5/5 — Summary — `08-signup-step5-summary-top.jpg` / `09-signup-step5-summary-submit.jpg`
`Başvuru Özeti` — read-only review of every entered value, grouped by **Hesap / Kişisel / Mesleki / Uzmanlık (N alan)**. Helper text: "Bilgilerinizi kontrol edin. Düzenlemek için geri dönebilirsiniz."

The submit screen (`09`) ends with an info banner:
> "Başvurunuz yöneticiler tarafından incelenecek ve onaylandığında hesabınız aktif edilecektir."

CTA: **Başvuruyu Gönder ✓** — sends the application for admin review. Upon approval the account is activated and the user can log in.

---

## 3. Authenticated App — Bottom Tab Navigation

After login, a 5-tab bottom bar is always visible: **Ana Sayfa · Feed · Üyeler · Aidat · Profil**.

### 3.1 Home / Ana Sayfa — `10-home-dashboard.jpg`
Personalized landing page.
- Greeting: "Merhaba, {AdSoyad}" + association subtitle.
- Top right: notifications bell + user avatar (initials).
- **Dues alert banner** (red) if dues are unpaid: "⚠ Aidatınız ödenmemiş".
- **Quick-action grid** (4 tiles): Mevzuat, Etkinlikler, Üyeler, Aidat.
- **Son İçerikler** (Latest Content) — preview list of recent feed items, each tagged by category (Mevzuat, Yargıtay, Duyuru, Haber). "Tümü" link goes to Feed.
- **Yaklaşan Etkinlikler** (Upcoming Events) — date-chip list with venue/time (e.g., "HuFeder Olağan Genel Kurul · Ankara Merkez Ofis · 14:00").

### 3.2 Feed — `11-feed-list.jpg`
`Hukuk Feed` — chronological card stream of legal updates.
- Category filter chips: **Tümü, Mevzuat, Yargıtay, Duyuru, Haber** (horizontally scrollable).
- Each card shows category dot, title, snippet, date, and "Devamını oku →" → opens detail.

### 3.3 Feed Article Detail — `12-feed-article-detail.jpg`
Full article view. Top-left X dismisses back to Feed. Header shows category tag, then title, publish date, and full body text.

### 3.4 Members Directory — `13-members-directory.jpg`
`Üye Dizini` — searchable list of association members.
- Search field: "İsim, baro veya şehir ara…"
- Filter chips: **Branş** (specialty), **Tümü**, location (e.g., "İstanbul").
- Each row: avatar (initials), name, bar, city → tapping opens member profile.
- Right-aligned member count (e.g., "1 üye").

### 3.5 Member Profile — `14-member-profile.jpg`
`Üye Profili` — public-facing card for another member (opened from directory). Top-left X to dismiss.
- Avatar, name, bar.
- Read-only info rows: Baro İli, Baro Adı, Sicil No.

### 3.6 Dues / Aidat — `15-dues-payments.jpg`
`Aidatlar` — personal dues status.
- Status card: "Aidatınız Ödenmemiş — Ödeme için dernek ile iletişime geçin." (Paid state would show a different card.)
- Two stat tiles: **Toplam Ödeme** (total paid, ₺0) and **Kayıt Sayısı** (record count, 0).
- **ÖDEME GEÇMIŞI** (Payment History) section — empty state placeholder if none.
- Footer note explains that dues are processed by the association offline.

### 3.7 Profile / Profil — `16-profile.jpg`
`Profil` — the logged-in user's own profile.
- Top-right: dark/light mode toggle (moon icon).
- Avatar, name, role label ("Üye").
- **ÜYELIK** group: Durum (Aktif Üye / status), Aidat (Borçlu / Ödendi), Şube.
- **KIŞISEL BILGILER** group: Telefon, T.C. Kimlik No.
- **MESLEKI BILGILER** group: Baro İli, Baro Adı, Sicil No, Hukuk Fakültesi (continues below the fold — likely Mezuniyet Yılı, Uzmanlık, plus Logout/Edit actions).

---

## End-to-end Flow Map

```
[Login] ──login──▶ [Home / Ana Sayfa] ◀────────────┐
   │                       │                        │
   │"Başvurun"             ├─tab▶ [Feed] ──tap──▶ [Article Detail] ─X─┐
   ▼                       │                                          │
[Signup 1 Account]         ├─tab▶ [Üyeler] ──tap──▶ [Member Profile] ─X─┤
   ▼                       │                                          │
[Signup 2 Personal]        ├─tab▶ [Aidat]                              │
   ▼                       │                                          │
[Signup 3 Professional]    └─tab▶ [Profil]                             │
   │  ├─dropdown▶ [Bar City Picker] ──select──┐                        │
   │  └─dropdown▶ [Bar Picker] ──select──┐    │                        │
   ▼                                     ▼    ▼                        │
[Signup 4 Specialties]                                                 │
   ▼                                                                   │
[Signup 5 Summary] ──submit──▶ (admin review) ──approval──▶ [Login] ◀──┘
```

---

## Notes & Conventions Observed
- **Language:** All copy is Turkish.
- **Brand palette:** Dark navy (`#0E1A2B`-ish) primary buttons, **yellow** label/accent on buttons, Fenerbahçe-aligned identity.
- **Form pattern:** Card-on-grey-background with rounded inputs, leading icons (envelope, lock, search, etc.), `*` marking required fields, and helper text under labels.
- **Wizard pattern:** Title + step indicator subtitle, top progress bar, sticky bottom primary CTA, back arrow in header.
- **Pickers:** Heavy use of full-screen modal pickers with search (cities, bars) — well-suited for large, finite Turkish reference data.
- **Approval gate:** New accounts are not self-activated; an admin must approve the application before login is possible.
- **Dues are offline:** No in-app payment — members are directed to contact the association.
