import { useEffect, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { api, ApiError } from '../api/client';
import type { Application } from '../types';

type Tab = 'pending' | 'approved' | 'rejected';

export function ApplicationsPage() {
  const [tab, setTab] = useState<Tab>('pending');
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [open, setOpen] = useState<Application | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.get<{ items: Application[] }>(`/admin/membership-applications?status=${tab}`)
      .then(d => setItems(d.items))
      .finally(() => setLoading(false));
  };
  useEffect(load, [tab]);

  const approve = async (id: string) => {
    setBusyId(id);
    try {
      await api.post(`/admin/membership-applications/${id}/approve`);
      load();
      if (open?.id === id) setOpen(null);
    } catch (e) {
      alert((e as ApiError).body?.error || 'Hata');
    } finally { setBusyId(null); }
  };
  const reject = async (id: string) => {
    setBusyId(id);
    try {
      await api.post(`/admin/membership-applications/${id}/reject`, { reason: rejectReason || null });
      setRejectingId(null);
      setRejectReason('');
      load();
      if (open?.id === id) setOpen(null);
    } catch (e) {
      alert((e as ApiError).body?.error || 'Hata');
    } finally { setBusyId(null); }
  };

  return (
    <>
      <Topbar title="Üyelik" highlight="Başvuruları" />
      <div className="page">
        <div className="tabs">
          {(['pending','approved','rejected'] as Tab[]).map(t => (
            <button
              key={t}
              className={'tab' + (tab === t ? ' active' : '')}
              onClick={() => setTab(t)}
            >
              {t === 'pending' ? 'Bekleyen' : t === 'approved' ? 'Onaylanan' : 'Reddedilen'}
            </button>
          ))}
        </div>

        <div className="card-table">
          <table className="table">
            <thead>
              <tr>
                <th>Başvuran</th>
                <th>Baro</th>
                <th>Sicil</th>
                <th>Tarih</th>
                <th style={{ textAlign: 'right' }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={5} className="empty">Yükleniyor...</td></tr>}
              {!loading && items.length === 0 && (
                <tr><td colSpan={5} className="empty">Bu kategoride başvuru yok.</td></tr>
              )}
              {items.map(a => (
                <tr key={a.id}>
                  <td>
                    <div className="who" onClick={() => setOpen(a)}>
                      <Avatar initials={initials(a.fullName)} size={32} />
                      <div>
                        <div className="t">{a.fullName}</div>
                        <div className="s">{a.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="t">{a.baroAdi}</div>
                    <div className="s">{a.baroIli}</div>
                  </td>
                  <td>{a.baroSicilNo}</td>
                  <td className="s">{fmt(a.createdAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    {tab === 'pending' && (
                      <div className="ops">
                        <button
                          className="btn btn-sm"
                          disabled={busyId === a.id}
                          onClick={() => approve(a.id)}
                        ><Icon name="check" size={14} /> Onayla</button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => { setRejectingId(a.id); setRejectReason(''); }}
                        ><Icon name="x" size={14} /> Reddet</button>
                      </div>
                    )}
                    {tab === 'approved' && <span className="pill pill-success">Onaylandı</span>}
                    {tab === 'rejected' && <span className="pill pill-danger">Reddedildi</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {open && (
          <Modal onClose={() => setOpen(null)}>
            <h2>{open.fullName}</h2>
            <div className="kv">
              <Row k="E-posta" v={open.email} />
              <Row k="Telefon" v={open.phone || '-'} />
              <Row k="T.C. Kimlik No" v={open.tcNo || '-'} />
              <Row k="Baro İli" v={open.baroIli} />
              <Row k="Baro" v={open.baroAdi} />
              <Row k="Sicil No" v={open.baroSicilNo} />
              <Row k="Hukuk Fakültesi" v={open.hukukFakultesi || '-'} />
              <Row k="Mezuniyet Yılı" v={open.mezuniyetYili || '-'} />
              <Row k="Uzmanlık" v={open.uzmanlik.length ? open.uzmanlik.join(', ') : '-'} />
              <Row k="Başvuru Tarihi" v={fmt(open.createdAt)} />
              {open.rejectionReason && <Row k="Red Nedeni" v={open.rejectionReason} />}
            </div>
            {open.status === 'pending' && (
              <div className="modal-actions">
                <button className="btn" onClick={() => approve(open.id)} disabled={busyId === open.id}>
                  <Icon name="check" size={14} /> Onayla
                </button>
                <button className="btn btn-ghost" onClick={() => { setRejectingId(open.id); setRejectReason(''); }}>
                  <Icon name="x" size={14} /> Reddet
                </button>
              </div>
            )}
          </Modal>
        )}

        {rejectingId && (
          <Modal onClose={() => setRejectingId(null)} small>
            <h2>Başvuruyu Reddet</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Reddetme nedeni başvurana iletilecektir (opsiyonel).
            </p>
            <label className="label">Red Nedeni</label>
            <textarea
              className="textarea"
              rows={4}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="ör. Eksik belgeler"
            />
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setRejectingId(null)}>İptal</button>
              <button className="btn btn-danger" onClick={() => reject(rejectingId)} disabled={busyId === rejectingId}>
                Reddet
              </button>
            </div>
          </Modal>
        )}
      </div>
      <style>{css}</style>
    </>
  );
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(n => n[0]?.toUpperCase()).join('') || '??';
}
function fmt(s: string) {
  const d = new Date(s.replace(' ', 'T') + (s.includes('Z') ? '' : 'Z'));
  if (isNaN(d.getTime())) return s;
  return d.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="kvrow">
      <span className="k">{k}</span>
      <span className="v">{v}</span>
    </div>
  );
}

function Modal({ children, onClose, small }: { children: React.ReactNode; onClose: () => void; small?: boolean }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className={'modal' + (small ? ' small' : '')} onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><Icon name="x" size={18} /></button>
        {children}
      </div>
    </div>
  );
}

const css = `
.page { padding: 8px 32px 40px 32px; }
.tabs { display: flex; gap: 8px; margin-bottom: 18px; }
.tab {
  padding: 8px 14px; border-radius: var(--radius-md);
  background: var(--bg-card); border: 1px solid var(--border);
  color: var(--text-muted); font-size: 13px; font-weight: 600;
}
.tab.active { background: var(--accent-soft); color: var(--accent); border-color: rgba(43,212,217,0.18); }
.card-table {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.who { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.who .t { font-size: 13px; font-weight: 600; color: var(--text); }
.who .s { font-size: 12px; color: var(--text-muted); margin-top: 1px; }
.t { color: var(--text); font-weight: 500; }
.s { color: var(--text-muted); font-size: 12px; }
.ops { display: inline-flex; gap: 8px; }
.empty { text-align: center; padding: 40px !important; color: var(--text-faint); }

.modal-bg {
  position: fixed; inset: 0; background: rgba(0,0,0,0.6);
  display: flex; align-items: center; justify-content: center;
  z-index: 50; padding: 24px;
}
.modal {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius-xl); padding: 28px;
  width: 100%; max-width: 560px;
  max-height: 90vh; overflow: auto;
  position: relative;
}
.modal.small { max-width: 420px; }
.modal h2 { margin: 0 0 14px 0; font-size: 18px; color: var(--text); }
.modal-close {
  position: absolute; top: 14px; right: 14px;
  background: var(--bg-card-hover); border: 1px solid var(--border);
  width: 30px; height: 30px; border-radius: 50%;
  color: var(--text-muted);
  display: flex; align-items: center; justify-content: center;
}
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px; }
.kv { display: flex; flex-direction: column; gap: 0; }
.kvrow {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 0; border-top: 1px solid var(--border-soft);
  font-size: 13px;
}
.kvrow:first-child { border-top: none; }
.kvrow .k { color: var(--text-muted); }
.kvrow .v { color: var(--text); font-weight: 600; text-align: right; max-width: 60%; }
`;
