import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { StatCard } from '../components/StatCard';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Application, FeedItem, EventItem, Member } from '../types';

export function DashboardPage() {
  const { user } = useAuth();
  const [pending, setPending] = useState<Application[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ items: Application[] }>('/admin/membership-applications?status=pending'),
      api.get<{ items: Member[] }>('/admin/members'),
      api.get<{ items: FeedItem[] }>('/feed-items?pageSize=5'),
      api.get<{ items: EventItem[] }>('/events?upcoming=true&limit=5'),
    ]).then(([a, m, f, e]) => {
      setPending(a.items);
      setMembers(m.items);
      setFeed(f.items);
      setEvents(e.items);
    }).finally(() => setLoading(false));
  }, []);

  const firstName = user?.fullName?.split(' ')[0] || 'Admin';

  return (
    <>
      <Topbar title="Hoş geldin," highlight={firstName} />
      <div className="page">
        <div className="stats">
          <StatCard label="Bekleyen Başvuru" value={pending.length} icon="applications" />
          <StatCard label="Aktif Üye"        value={members.length} icon="members" />
          <StatCard label="Feed İçeriği"     value={feed.length} icon="feed" />
          <StatCard label="Yaklaşan Etkinlik" value={events.length} icon="events" />
        </div>

        <div className="grid">
          <div className="block">
            <div className="block-head">
              <div>
                <h2>Bekleyen Başvurular</h2>
                <div className="meta">{pending.length} adet</div>
              </div>
              <Link to="/applications" className="link">
                Tümünü gör <Icon name="chevron-right" size={14} />
              </Link>
            </div>
            <div className="list">
              {loading && <div className="empty">Yükleniyor...</div>}
              {!loading && pending.length === 0 && <div className="empty">Bekleyen başvuru yok.</div>}
              {pending.slice(0, 6).map(a => (
                <Link to="/applications" key={a.id} className="row">
                  <Avatar initials={a.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()} size={36} />
                  <div className="col">
                    <div className="t">{a.fullName}</div>
                    <div className="s">{a.baroAdi} · {a.email}</div>
                  </div>
                  <span className="pill pill-warn">Bekliyor</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="block">
            <div className="block-head">
              <div>
                <h2>Son Feed İçerikleri</h2>
                <div className="meta">{feed.length} adet</div>
              </div>
              <Link to="/feed" className="link">Tümünü gör <Icon name="chevron-right" size={14} /></Link>
            </div>
            <div className="list">
              {feed.map(f => (
                <div key={f.id} className="row">
                  <span className={`dot dot-${categoryClass(f.category)}`} />
                  <div className="col">
                    <div className="t">{f.title}</div>
                    <div className="s">{f.category} · {fmtDate(f.publishedAt)}</div>
                  </div>
                </div>
              ))}
              {feed.length === 0 && <div className="empty">Henüz içerik yok.</div>}
            </div>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </>
  );
}

function categoryClass(c: string) {
  return ({ 'Mevzuat': 'purple', 'Yargıtay': 'blue', 'Duyuru': 'orange', 'Haber': 'green' } as any)[c] || 'gray';
}
function fmtDate(s: string) {
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const css = `
.page { padding: 8px 32px 40px 32px; }
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
@media (max-width: 1100px) { .grid { grid-template-columns: 1fr; } }
.block {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 18px 18px 6px 18px;
}
.block-head {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 12px;
}
.block-head h2 { margin: 0; font-size: 15px; color: var(--text); }
.block-head .meta { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
.link {
  display: inline-flex; align-items: center; gap: 4px;
  color: var(--accent); font-size: 12px; font-weight: 600;
}
.list { display: flex; flex-direction: column; }
.row {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--border-soft);
  color: var(--text);
}
.row:hover .t { color: var(--accent); }
.row .col { flex: 1; min-width: 0; }
.row .t   { font-size: 13px; font-weight: 600; color: var(--text); }
.row .s   { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
.empty {
  padding: 18px 0;
  color: var(--text-faint);
  font-size: 13px;
  text-align: center;
}
.dot { width: 10px; height: 10px; border-radius: 5px; flex-shrink: 0; }
.dot-purple { background: #9B6DFF; }
.dot-blue   { background: #1F6FEB; }
.dot-orange { background: #F4A93C; }
.dot-green  { background: #1FA463; }
.dot-gray   { background: #5C6E7C; }
`;
