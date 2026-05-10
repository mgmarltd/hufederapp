import { api, setToken } from './client';
import { User } from '../types';

type RawUser = {
  id: string;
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
  status: string;
};

function toUser(u: RawUser): User {
  return {
    email: u.email,
    fullName: u.fullName,
    initials: u.initials,
    phone: u.phone,
    tcNo: u.tcNo,
    baroIli: u.baroIli,
    baroAdi: u.baroAdi,
    baroSicilNo: u.baroSicilNo,
    hukukFakultesi: u.hukukFakultesi,
    mezuniyetYili: u.mezuniyetYili,
    uzmanlik: u.uzmanlik,
    duesPaid: u.duesPaid,
    status: u.status === 'Aktif Üye' ? 'Aktif Üye' : 'Beklemede',
  };
}

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<{ token: string; user: RawUser }>('/auth/login', { email, password });
  await setToken(res.token);
  return toUser(res.user);
}

export async function logout(): Promise<void> {
  try { await api.post('/auth/logout'); } catch {}
  await setToken(null);
}

export async function fetchMe(): Promise<User> {
  const u = await api.get<RawUser>('/me');
  return toUser(u);
}
