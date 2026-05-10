import React, { createContext, useContext, useState } from 'react';
import { SignupForm } from '../types';

const empty: SignupForm = {
  email: '',
  password: '',
  passwordConfirm: '',
  fullName: '',
  phone: '',
  tcNo: '',
  baroIli: '',
  baroAdi: '',
  baroSicilNo: '',
  hukukFakultesi: '',
  mezuniyetYili: '',
  uzmanlik: [],
};

type Ctx = {
  form: SignupForm;
  patch: (p: Partial<SignupForm>) => void;
  reset: () => void;
};

const C = createContext<Ctx | null>(null);

export function SignupProvider({ children }: { children: React.ReactNode }) {
  const [form, setForm] = useState<SignupForm>(empty);
  const patch = (p: Partial<SignupForm>) => setForm(prev => ({ ...prev, ...p }));
  const reset = () => setForm(empty);
  return <C.Provider value={{ form, patch, reset }}>{children}</C.Provider>;
}

export function useSignup() {
  const v = useContext(C);
  if (!v) throw new Error('useSignup outside provider');
  return v;
}
