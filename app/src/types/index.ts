export type FeedCategory = 'Mevzuat' | 'Yargıtay' | 'Duyuru' | 'Haber';

export type FeedItem = {
  id: string;
  category: FeedCategory;
  title: string;
  snippet: string;
  body: string;
  date: string;
};

export type EventItem = {
  id: string;
  title: string;
  venue: string;
  time: string;
  day: string;
  month: string;
};

export type Member = {
  id: string;
  initials: string;
  name: string;
  bar: string;
  city: string;
  sicilNo: string;
};

export type SignupForm = {
  email: string;
  password: string;
  passwordConfirm: string;
  fullName: string;
  phone: string;
  tcNo: string;
  baroIli: string;
  baroAdi: string;
  baroSicilNo: string;
  hukukFakultesi: string;
  mezuniyetYili: string;
  uzmanlik: string[];
};

export type User = {
  email: string;
  fullName: string;
  initials: string;
  phone: string;
  tcNo: string;
  baroIli: string;
  baroAdi: string;
  baroSicilNo: string;
  hukukFakultesi: string;
  mezuniyetYili: string;
  uzmanlik: string[];
  duesPaid: boolean;
  status: 'Aktif Üye' | 'Beklemede';
};
