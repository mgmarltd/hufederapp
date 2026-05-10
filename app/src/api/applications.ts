import { api } from './client';
import { SignupForm } from '../types';

export async function submitApplication(form: SignupForm): Promise<{ id: string; status: string }> {
  const payload = {
    email: form.email,
    password: form.password,
    fullName: form.fullName,
    phone: form.phone,
    tcNo: form.tcNo || undefined,
    baroIli: form.baroIli,
    baroAdi: form.baroAdi,
    baroSicilNo: form.baroSicilNo,
    hukukFakultesi: form.hukukFakultesi || undefined,
    mezuniyetYili: form.mezuniyetYili || undefined,
    uzmanlik: form.uzmanlik,
  };
  return api.post<{ id: string; status: string }>('/membership-applications', payload);
}
