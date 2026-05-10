import type { IconName } from './Icon';
import { Icon } from './Icon';

type Props = { label: string; value: string | number; icon: IconName; trend?: string };

export function StatCard({ label, value, icon, trend }: Props) {
  return (
    <div className="stat">
      <div className="row">
        <div className="ic"><Icon name={icon} size={18} /></div>
        {trend && <div className="trend">{trend}</div>}
      </div>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
      <style>{css}</style>
    </div>
  );
}

const css = `
.stat {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.stat .row { display: flex; align-items: center; justify-content: space-between; }
.stat .ic {
  width: 36px; height: 36px; border-radius: 10px;
  background: var(--accent-soft); color: var(--accent);
  display: flex; align-items: center; justify-content: center;
}
.stat .trend {
  font-size: 11px; color: var(--success);
  background: var(--success-soft);
  padding: 3px 8px; border-radius: 999px; font-weight: 600;
}
.stat .value { font-size: 26px; font-weight: 800; color: var(--text); }
.stat .label { font-size: 12px; color: var(--text-muted); }
`;
