export const colors = {
  bg: '#EEEFF2',
  surface: '#FFFFFF',
  surfaceMuted: '#F4F5F7',
  text: '#0E1A2B',
  textMuted: '#6B7280',
  textFaint: '#9AA1AC',
  border: '#E5E7EB',
  primary: '#0E1A2B',
  accent: '#FFCC00',
  danger: '#E0394A',
  dangerSoft: '#FDECEE',
  warning: '#F4A93C',
  warningSoft: '#FFF4E5',
  success: '#1FA463',
  link: '#1F6FEB',
  cat: {
    mevzuat: '#9B6DFF',
    yargitay: '#1F6FEB',
    duyuru: '#F4A93C',
    haber: '#1FA463',
  },
};

export const spacing = (n: number) => n * 4;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const font = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyBold: { fontSize: 15, fontWeight: '600' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
  smallBold: { fontSize: 13, fontWeight: '600' as const },
  tiny: { fontSize: 11, fontWeight: '600' as const },
  label: { fontSize: 13, fontWeight: '500' as const },
};

export const shadow = {
  card: {
    shadowColor: '#0E1A2B',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
};
