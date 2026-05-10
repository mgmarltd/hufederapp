type Props = { initials: string; size?: number };
export function Avatar({ initials, size = 36 }: Props) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: size / 2,
        background: 'var(--bg-card-active)',
        color: 'var(--accent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: size * 0.42,
        border: '1px solid var(--border)',
      }}
    >
      {initials}
    </div>
  );
}
