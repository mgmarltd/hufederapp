import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { useAuth } from '../context/AuthContext';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/dashboard',    label: 'Dashboard',     icon: 'dashboard' },
  { to: '/applications', label: 'Başvurular',    icon: 'applications' },
  { to: '/members',      label: 'Üyeler',        icon: 'members' },
  { to: '/feed',         label: 'Hukuk Feed',    icon: 'feed' },
  { to: '/events',       label: 'Etkinlikler',   icon: 'events' },
  { to: '/dues',         label: 'Aidatlar',      icon: 'dues' },
];

export function Sidebar() {
  const { logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Icon name="scale" size={18} /></div>
        <div className="brand-text">HUFEDER</div>
      </div>

      <nav className="nav">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <button className="nav-item logout" onClick={logout}>
        <Icon name="logout" size={18} />
        <span>Çıkış Yap</span>
      </button>

      <style>{css}</style>
    </aside>
  );
}

const css = `
.sidebar {
  width: 240px;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border-soft);
  display: flex; flex-direction: column;
  padding: 22px 14px;
  flex-shrink: 0;
  height: 100vh;
  position: sticky;
  top: 0;
}
.brand {
  display: flex; align-items: center; gap: 10px;
  padding: 4px 10px 22px 10px;
  margin-bottom: 6px;
}
.brand-mark {
  width: 28px; height: 28px; border-radius: 7px;
  background: var(--accent-soft); color: var(--accent);
  display: flex; align-items: center; justify-content: center;
}
.brand-text {
  color: var(--text);
  font-weight: 800;
  font-size: 13px;
  letter-spacing: 2.4px;
}
.nav { display: flex; flex-direction: column; gap: 2px; }
.nav-item {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  color: var(--text-muted);
  font-size: 13.5px;
  font-weight: 500;
  border: 1px solid transparent;
  background: transparent;
  text-align: left;
  width: 100%;
}
.nav-item:hover { color: var(--text); background: var(--bg-card-hover); }
.nav-item.active {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: rgba(43, 212, 217, 0.18);
}
.logout { margin-top: auto; }
`;
