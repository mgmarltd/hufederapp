import { useEffect, useMemo, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { Member } from '../types';

export function MembersPage() {
  const [items, setItems] = useState<Member[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDel, setConfirmDel] = useState<Member | null>(null);

  const load = () => {
    setLoading(true);
    api.get<{ items: Member[] }>('/admin/members').then(d => setItems(d.items)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return items;
    const ql = q.toLocaleLowerCase('tr-TR');
    return items.filter(m =>
      m.fullName.toLocaleLowerCase('tr-TR').includes(ql) ||
      m.baroAdi.toLocaleLowerCase('tr-TR').includes(ql) ||
      m.baroIli.toLocaleLowerCase('tr-TR').includes(ql) ||
      (m.email || '').toLocaleLowerCase('tr-TR').includes(ql)
    );
  }, [items, q]);

  const remove = async (id: string) => {
    await api.delete(`/admin/members/${id}`);
    setConfirmDel(null);
    load();
  };

  return (
    <>
      <Topbar title="Üye" highlight="Yönetimi" />
      <div className="page">
        <div className="search-row">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              className="bare"
              placeholder="İsim, e-posta veya baro ara..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
          <div className="count">{filtered.length} üye</div>
        </div>

        <div className="card-table">
          <table className="table">
            <thead>
              <tr>
                <th>Üye</th>
                <th>İletişim</th>
                <th>Baro</th>
                <th>Sicil</th>
                <th style={{ textAlign: 'right' }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={5} className="empty">Yükleniyor...</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={5} className="empty">Üye bulunamadı.</td></tr>}
              {filtered.map(m => (
                <tr key={m.id}>
                  <td>
                    <div className="who">
                      <Avatar initials={m.initials} size={32} />
                      <div>
                        <div className="t">{m.fullName}</div>
                        <div className="s">{m.uzmanlik.slice(0, 2).join(', ') || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="t">{m.email || '-'}</div>
                    <div className="s">{m.phone || '-'}</div>
                  </td>
                  <td>
                    <div className="t">{m.baroAdi}</div>
                    <div className="s">{m.baroIli}</div>
                  </td>
                  <td>{m.baroSicilNo || '-'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDel(m)}>
                      <Icon name="trash" size={14} /> Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {confirmDel && (
          <div className="modal-bg" onClick={() => setConfirmDel(null)}>
            <div className="modal small" onClick={e => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setConfirmDel(null)}><Icon name="x" size={18} /></button>
              <h2>Üyeyi Sil</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                <strong>{confirmDel.fullName}</strong> kalıcı olarak silinecek. Bu işlem geri alınamaz.
              </p>
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>İptal</button>
                <button className="btn btn-danger" onClick={() => remove(confirmDel.id)}>Sil</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{css}</style>
    </>
  );
}

const css = `
.page { padding: 8px 32px 40px 32px; }
.search-row { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.search-box {
  flex: 1; max-width: 420px;
  display: flex; align-items: center; gap: 10px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  padding: 10px 14px;
  border-radius: var(--radius-md);
  color: var(--text-faint);
}
.search-box:focus-within { border-color: var(--accent); }
.bare { background: transparent; border: none; outline: none; flex: 1; color: var(--text); font-size: 14px; }
.count { color: var(--text-muted); font-size: 12px; }
.card-table { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
.who { display: flex; align-items: center; gap: 10px; }
.who .t, .t { color: var(--text); font-weight: 600; font-size: 13px; }
.who .s, .s { color: var(--text-muted); font-size: 12px; margin-top: 1px; }
.empty { text-align: center; padding: 40px !important; color: var(--text-faint); }

.modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 24px; }
.modal { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 28px; width: 100%; max-width: 560px; max-height: 90vh; overflow: auto; position: relative; }
.modal.small { max-width: 420px; }
.modal h2 { margin: 0 0 14px 0; font-size: 18px; color: var(--text); }
.modal-close { position: absolute; top: 14px; right: 14px; background: var(--bg-card-hover); border: 1px solid var(--border); width: 30px; height: 30px; border-radius: 50%; color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px; }
`;
