import { api } from './client';
import { Member } from '../types';

type RawMember = {
  id: string;
  fullName: string;
  initials: string;
  baroIli: string;
  baroAdi: string;
  baroSicilNo: string;
  uzmanlik: string[];
};

function toMember(r: RawMember): Member {
  return {
    id: r.id,
    initials: r.initials,
    name: r.fullName,
    bar: r.baroAdi,
    city: r.baroIli,
    sicilNo: r.baroSicilNo,
  };
}

export async function listMembers(opts: { q?: string; city?: string; specialty?: string } = {}): Promise<Member[]> {
  const q = new URLSearchParams();
  if (opts.q) q.set('q', opts.q);
  if (opts.city) q.set('city', opts.city);
  if (opts.specialty) q.set('specialty', opts.specialty);
  q.set('pageSize', '100');
  const res = await api.get<{ items: RawMember[] }>(`/members?${q.toString()}`);
  return res.items.map(toMember);
}

export async function getMember(id: string): Promise<Member> {
  const r = await api.get<RawMember>(`/members/${id}`);
  return toMember(r);
}

export async function fetchFacets(): Promise<{ cities: string[]; specialties: string[] }> {
  return api.get<{ cities: string[]; specialties: string[] }>('/members/facets');
}
