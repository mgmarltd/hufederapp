import { useEffect, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { FeedItem } from '../types';

const CATEGORIES: FeedItem['category'][] = ['Mevzuat', 'Yargıtay', 'Duyuru', 'Haber'];

export function FeedPage() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<FeedItem> | null>(null);
  const [confirmDel, setConfirmDel] = useState<FeedItem | null>(null);

  const load = () => {
    setLoading(true);
    api.get<{ items: FeedItem[] }>('/feed-items?pageSize=100').then(d => setItems(d.items)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async () => {
    if (!editing) return;
    if (editing.id) {
      await api.patch(`/admin/feed-items/${editing.id}`, editing);
    } else {
      await api.post('/admin/feed-items', editing);
    }
    setEditing(null);
    load();
  };
  const remove = async (id: string) => {
    await api.delete(`/admin/feed-items/${id}`);
    setConfirmDel(null);
    load();
  };

  return (
    <>
      <Topbar title="Hukuk" highlight="Feed" />
      <div className="page">
        <div className="head">
          <div className="meta">{items.length} içerik</div>
          <button className="btn" onClick={() => setEditing({ category: 'Duyuru', title: '', snippet: '', body: '' })}>
            <Icon name="plus" size={14} /> Yeni İçerik
          </button>
        </div>

        <div className="grid">
          {loading && <div className="empty">Yükleniyor...</div>}
          {!loading && items.length === 0 && <div className="empty">Henüz içerik yok.</div>}
          {items.map(it => (
            <div key={it.id} className="card-item">
              <div className="cat">
                <span className={`dot dot-${categoryClass(it.category)}`} />
                <span>{it.category}</span>
                <span className="date">{fmt(it.publishedAt)}</span>
              </div>
              <div className="title">{it.title}</div>
              <div className="snippet">{it.snippet}</div>
              <div className="actions">
                <button className="btn btn-ghost btn-sm" onClick={async () => {
                  const full = await api.get<FeedItem>(`/feed-items/${it.id}`);
                  setEditing(full);
                }}><Icon name="pencil" size={14} /> Düzenle</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDel(it)}>
                  <Icon name="trash" size={14} /> Sil
                </button>
              </div>
            </div>
          ))}
        </div>

        {editing && (
          <div className="modal-bg" onClick={() => setEditing(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setEditing(null)}><Icon name="x" size={18} /></button>
              <h2>{editing.id ? 'İçeriği Düzenle' : 'Yeni İçerik'}</h2>
              <label className="label">Kategori</label>
              <select className="select" value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value as any })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <label className="label" style={{ marginTop: 12 }}>Başlık</label>
              <input className="input" value={editing.title || ''} onChange={e => setEditing({ ...editing, title: e.target.value })} />
              <label className="label" style={{ marginTop: 12 }}>Özet</label>
              <input className="input" value={editing.snippet || ''} onChange={e => setEditing({ ...editing, snippet: e.target.value })} />
              <label className="label" style={{ marginTop: 12 }}>Metin</label>
              <textarea className="textarea" rows={6} value={editing.body || ''} onChange={e => setEditing({ ...editing, body: e.target.value })} />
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
              <h2>İçeriği Sil</h2>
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

function categoryClass(c: string) {
  return ({ 'Mevzuat': 'purple', 'Yargıtay': 'blue', 'Duyuru': 'orange', 'Haber': 'green' } as any)[c] || 'gray';
}
function fmt(s: string) {
  const d = new Date(s.replace(' ', 'T') + (s.includes('Z') ? '' : 'Z'));
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const css = `
.page { padding: 8px 32px 40px 32px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.head .meta { color: var(--text-muted); font-size: 13px; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}
.card-item {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 18px;
  display: flex; flex-direction: column; gap: 8px;
}
.card-item:hover { border-color: rgba(43, 212, 217, 0.3); }
.cat { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted); }
.cat .date { margin-left: auto; color: var(--text-faint); }
.dot { width: 8px; height: 8px; border-radius: 4px; }
.dot-purple { background: #9B6DFF; }
.dot-blue { background: #1F6FEB; }
.dot-orange { background: #F4A93C; }
.dot-green { background: #1FA463; }
.dot-gray { background: #5C6E7C; }
.title { font-size: 15px; font-weight: 700; color: var(--text); margin-top: 2px; }
.snippet { font-size: 12.5px; color: var(--text-muted); line-height: 1.55; min-height: 50px; }
.actions { display: flex; gap: 8px; margin-top: 6px; }
.empty { padding: 60px; text-align: center; color: var(--text-faint); grid-column: 1 / -1; }

.modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 24px; }
.modal { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 28px; width: 100%; max-width: 560px; max-height: 90vh; overflow: auto; position: relative; }
.modal.small { max-width: 420px; }
.modal h2 { margin: 0 0 14px 0; font-size: 18px; color: var(--text); }
.modal-close { position: absolute; top: 14px; right: 14px; background: var(--bg-card-hover); border: 1px solid var(--border); width: 30px; height: 30px; border-radius: 50%; color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px; }
`;
