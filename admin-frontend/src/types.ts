export type Me = {
  id: string;
  email: string;
  fullName: string;
  initials: string;
  role: 'admin' | 'member';
  preferences: { theme: 'light' | 'dark' };
};

export type Application = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  tcNo: string;
  baroIli: string;
  baroAdi: string;
  baroSicilNo: string;
  hukukFakultesi: string;
  mezuniyetYili: string;
  uzmanlik: string[];
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

export type Member = {
  id: string;
  fullName: string;
  initials: string;
  baroIli: string;
  baroAdi: string;
  baroSicilNo: string;
  uzmanlik: string[];
  email?: string;
  phone?: string;
};

export type FeedItem = {
  id: string;
  category: 'Mevzuat' | 'Yargıtay' | 'Duyuru' | 'Haber';
  title: string;
  snippet: string;
  body?: string;
  publishedAt: string;
};

export type EventItem = {
  id: string;
  title: string;
  venue: string;
  startsAt: string;
  endsAt: string | null;
};

export type DuesPayment = {
  id: string;
  amount: number;
  paidAt: string;
  method: string;
  note: string | null;
};
