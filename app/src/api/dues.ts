import { api } from './client';

export type DuesStatus = { paid: boolean; totalPaid: number; recordCount: number; year: number };
export type DuesPayment = { id: string; amount: number; paidAt: string; method: string; note: string | null };

export async function getDues(): Promise<DuesStatus> {
  return api.get<DuesStatus>('/me/dues');
}

export async function listPayments(): Promise<DuesPayment[]> {
  const r = await api.get<{ items: DuesPayment[] }>('/me/dues/payments?pageSize=50');
  return r.items;
}
