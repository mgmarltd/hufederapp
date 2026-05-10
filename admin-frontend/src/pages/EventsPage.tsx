import { useEffect, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { EventItem } from '../types';

type Draft = { id?: string; title: string; venue: string; startsAt: string };

export function EventsPage() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [confirmDel, setConfirmDel] = useState<EventItem | null>(null);

  const load = () => {
    setLoading(true);
    api.get<{ items: EventItem[] }>('/events?limit=200').then(d => setItems(d.items)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async () => {
    if (!editing) return;
    const payload = { ...editing, startsAt: new Date(editing.startsAt).toISOString() };
    if (editing.id) {
      await api.patch(`/admin/events/${editing.id}`, payload);
    } else {
      await api.post('/admin/events', payload);
    }
    setEditing(null);
    load();
  };
  const remove = async (id: string) => {
    await api.delete(`/admin/events/${id}`);
    setConfirmDel(null);
    load();
  };

  return (
    <>
      <Topbar title="Etkinlik" highlight="Yönetimi" />
      <div className="page">
        <div className="head">
          <div className="meta">{items.length} etkinlik</div>
          <button className="btn" onClick={() => setEditing({ title: '', venue: '', startsAt: new Date().toISOString().slice(0,16) })}>
            <Icon name="plus" size={14} /> Yeni Etkinlik
          </button>
        </div>

        <div className="card-table">
          <table className="table">
            <thead>
              <tr>
                <th>Tarih</th>
                <th>Etkinlik</th>
                <th>Mekan</th>
                <th style={{ textAlign: 'right' }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} className="empty">Yükleniyor...</td></tr>}
              {!loading && items.length === 0 && <tr><td colSpan={4} className="empty">Etkinlik yok.</td></tr>}
              {items.map(e => {
                const d = new Date(e.startsAt);
                return (
                  <tr key={e.id}>
                    <td>
                      <div className="dchip">
                        <span className="day">{d.getDate()}</span>
                        <span className="mon">{d.toLocaleString('tr-TR', { month: 'short' }).toUpperCase()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="t">{e.title}</div>
                      <div className="s">{d.toLocaleString('tr-TR', { day:'2-digit', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
                    </td>
                    <td>{e.venue}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing({
                        id: e.id, title: e.title, venue: e.venue,
                        startsAt: new Date(e.startsAt).toISOString().slice(0, 16),
                      })}><Icon name="pencil" size={14} /> Düzenle</button>
                      <button className="btn btn-ghost btn-sm" style={{ marginLeft: 8 }} onClick={() => setConfirmDel(e)}>
                        <Icon name="trash" size={14} /> Sil
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {editing && (
          <div className="modal-bg" onClick={() => setEditing(null)}>
            <div className="modal" onClick={x => x.stopPropagation()}>
              <button className="modal-close" onClick={() => setEditing(null)}><Icon name="x" size={18} /></button>
              <h2>{editing.id ? 'Etkinliği Düzenle' : 'Yeni Etkinlik'}</h2>
              <label className="label">Başlık</label>
              <input className="input" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} />
              <label className="label" style={{ marginTop: 12 }}>Mekan</label>
              <input className="input" value={editing.venue} onChange={e => setEditing({ ...editing, venue: e.target.value })} />
              <label className="label" style={{ marginTop: 12 }}>Başlangıç</label>
              <input className="input" type="datetime-local" value={editing.startsAt} onChange={e => setEditing({ ...editing, startsAt: e.target.value })} />
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setEditing(null)}>İptal</button>
                <button className="btn" onClick={save}>{editing.id ? 'Kaydet' : 'Oluştur'}</button>
              </div>
            </div>
          </div>
        )}

        {confirmDel && (
          <div className="modal-bg" onClick={() => setConfirmDel(null)}>
            <div className="modal small" onClick={e => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setConfirmDel(null)}><Icon name="x" size={18} /></button>
              <h2>Etkinliği Sil</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}><strong>{confirmDel.title}</strong> silinecek.</p>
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
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.head .meta { color: var(--text-muted); font-size: 13px; }
.card-table { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
.t { color: var(--text); font-weight: 600; font-size: 13px; }
.s { color: var(--text-muted); font-size: 12px; margin-top: 1px; }
.dchip {
  width: 46px; height: 46px; border-radius: 10px;
  background: var(--accent-soft); color: var(--accent);
  display: inline-flex; flex-direction: column; align-items: center; justify-content: center;
}
.dchip .day { font-weight: 800; font-size: 16px; line-height: 1; }
.dchip .mon { font-size: 9px; font-weight: 700; letter-spacing: 0.5px; }
.empty { text-align: center; padding: 40px !important; color: var(--text-faint); }

.modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 24px; }
.modal { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 28px; width: 100%; max-width: 480px; max-height: 90vh; overflow: auto; position: relative; }
.modal.small { max-width: 420px; }
.modal h2 { margin: 0 0 14px 0; font-size: 18px; color: var(--text); }
.modal-close { position: absolute; top: 14px; right: 14px; background: var(--bg-card-hover); border: 1px solid var(--border); width: 30px; height: 30px; border-radius: 50%; color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px; }
`;
