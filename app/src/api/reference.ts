import { api } from './client';

export type SpecialtyGroup = { group: string; items: string[] };
export type Bar = { id: number; name: string };

const cache: { provinces?: string[]; bars: Record<string, Bar[]>; specialties?: SpecialtyGroup[] } = { bars: {} };

export async function fetchProvinces(): Promise<string[]> {
  if (cache.provinces) return cache.provinces;
  cache.provinces = await api.get<string[]>('/provinces');
  return cache.provinces!;
}

export async function fetchBars(province: string): Promise<Bar[]> {
  if (cache.bars[province]) return cache.bars[province];
  const list = await api.get<Bar[]>(`/provinces/${encodeURIComponent(province)}/bars`);
  cache.bars[province] = list;
  return list;
}

export async function fetchSpecialties(): Promise<SpecialtyGroup[]> {
  if (cache.specialties) return cache.specialties;
  cache.specialties = await api.get<SpecialtyGroup[]>('/specialties');
  return cache.specialties!;
}
