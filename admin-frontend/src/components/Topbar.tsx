import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Avatar } from './Avatar';
import { Icon } from './Icon';

type Props = { title: string; highlight?: string };

export function Topbar({ title, highlight }: Props) {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  return (
    <header className="topbar">
      <h1 className="title">
        {title}
        {highlight && <span className="hl">{highlight}</span>}
      </h1>
      <div className="actions">
        <div className="theme-toggle">
          <button
            onClick={() => theme !== 'light' && toggle()}
            className={theme === 'light' ? 'on' : ''}
            aria-label="Light mode"
          ><Icon name="sun" size={14} /></button>
          <button
            onClick={() => theme !== 'dark' && toggle()}
            className={theme === 'dark' ? 'on' : ''}
            aria-label="Dark mode"
          ><Icon name="moon" size={14} /></button>
        </div>
        <Avatar initials={user?.initials || 'AU'} size={36} />
      </div>
      <style>{css}</style>
    </header>
  );
}

const css = `
.topbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 24px 32px 18px 32px;
}
.title {
  font-size: 26px;
  font-weight: 700;
  margin: 0;
  color: var(--text);
}
.hl { color: var(--accent); margin-left: 8px; }
.actions { display: flex; align-items: center; gap: 14px; }
.theme-toggle {
  display: inline-flex;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 3px;
  gap: 2px;
}
.theme-toggle button {
  width: 30px; height: 30px;
  border-radius: 999px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  display: flex; align-items: center; justify-content: center;
}
.theme-toggle button.on {
  background: var(--accent-soft);
  color: var(--accent);
}
`;
