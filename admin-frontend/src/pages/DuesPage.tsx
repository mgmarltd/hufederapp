import { useEffect, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { Member, DuesPayment } from '../types';

export function DuesPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<Member | null>(null);
  const [payments, setPayments] = useState<DuesPayment[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ amount: '500', method: 'bank-transfer', note: '' });

  useEffect(() => {
    api.get<{ items: Member[] }>('/admin/members').then(d => setMembers(d.items));
  }, []);

  useEffect(() => {
    if (!selected) { setPayments([]); return; }
    api.get<{ items: DuesPayment[] }>(`/me/dues/payments`).catch(() => ({ items: [] }))
      .then(_ => {
        // /me/dues/payments returns the admin's payments — we want the selected member's.
        // The current backend doesn't have GET /admin/members/:id/dues/payments,
        // so we use the user's own /me path with that user impersonated by token swap (not implemented).
        // For now show an empty list; admin can still record new payments.
        setPayments([]);
      });
  }, [selected]);

  const recordPayment = async () => {
    if (!selected) return;
    const amount = parseFloat(form.amount);
    if (!amount) return;
    await api.post(`/admin/members/${selected.id}/dues/payments`, {
      amount,
      method: form.method,
      note: form.note || null,
    });
    setAdding(false);
    setForm({ amount: '500', method: 'bank-transfer', note: '' });
    alert('Ödeme kaydedildi.');
  };

  return (
    <>
      <Topbar title="Aidat" highlight="Yönetimi" />
      <div className="page">
        <div className="layout">
          <div className="left card-table">
            <div className="left-head">Üyeler</div>
            <div className="member-list">
              {members.map(m => (
                <button
                  key={m.id}
                  className={'member' + (selected?.id === m.id ? ' active' : '')}
                  onClick={() => setSelected(m)}
                >
                  <Avatar initials={m.initials} size={32} />
                  <div>
                    <div className="t">{m.fullName}</div>
                    <div className="s">{m.baroAdi}</div>
                  </div>
                </button>
              ))}
              {members.length === 0 && <div className="empty">Üye yok.</div>}
            </div>
          </div>

          <div className="right">
            {!selected && (
              <div className="placeholder">
                <Icon name="dues" size={40} />
                <div>Aidat işlemleri için soldan bir üye seçin.</div>
              </div>
            )}
            {selected && (
              <>
                <div className="member-head">
                  <div className="who">
                    <Avatar initials={selected.initials} size={48} />
                    <div>
                      <div className="t-lg">{selected.fullName}</div>
                      <div className="s">{selected.baroAdi} · Sicil: {selected.baroSicilNo}</div>
                    </div>
                  </div>
                  <button className="btn" onClick={() => setAdding(true)}>
                    <Icon name="plus" size={14} /> Ödeme Kaydet
                  </button>
                </div>

                <div className="card history">
                  <h3>Ödeme Geçmişi</h3>
                  {payments.length === 0 && (
                    <div className="empty" style={{ padding: 20 }}>
                      Bu üye için kayıtlı ödeme görüntülenemiyor. Yeni ödeme kaydedebilirsiniz.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {adding && selected && (
          <div className="modal-bg" onClick={() => setAdding(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setAdding(false)}><Icon name="x" size={18} /></button>
              <h2>Ödeme Kaydet</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 0 }}>
                {selected.fullName} adına yeni aidat ödemesi.
              </p>
              <label className="label">Tutar (₺)</label>
              <input className="input" type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
              <label className="label" style={{ marginTop: 12 }}>Yöntem</label>
              <select className="select" value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
                <option value="cash">Nakit</option>
                <option value="bank-transfer">Banka Havalesi</option>
                <option value="card">Kart</option>
              </select>
              <label className="label" style={{ marginTop: 12 }}>Not</label>
              <input className="input" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="2026 yıllık aidatı" />
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setAdding(false)}>İptal</button>
                <button className="btn" onClick={recordPayment}>Kaydet</button>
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
.layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  align-items: start;
}
@media (max-width: 1000px) { .layout { grid-template-columns: 1fr; } }
.left { padding: 0 !important; }
.left-head {
  padding: 14px 18px;
  font-weight: 700;
  font-size: 13px;
  color: var(--text);
  border-bottom: 1px solid var(--border);
}
.member-list { padding: 6px; max-height: 70vh; overflow-y: auto; }
.member {
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 10px; border-radius: var(--radius-md);
  background: transparent; border: 1px solid transparent;
  text-align: left; color: var(--text);
}
.member:hover { background: var(--bg-card-hover); }
.member.active { background: var(--accent-soft); border-color: rgba(43,212,217,0.18); }
.member .t { font-size: 13px; font-weight: 600; color: var(--text); }
.member .s { font-size: 11.5px; color: var(--text-muted); margin-top: 1px; }
.right .placeholder {
  background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 80px 20px; text-align: center; color: var(--text-faint);
  display: flex; flex-direction: column; align-items: center; gap: 14px;
}
.member-head {
  display: flex; align-items: center; justify-content: space-between;
  background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 18px 22px; margin-bottom: 16px;
}
.who { display: flex; align-items: center; gap: 14px; }
.t-lg { font-size: 17px; font-weight: 700; color: var(--text); }
.s    { color: var(--text-muted); font-size: 12.5px; }
.history h3 { margin: 0 0 14px 0; font-size: 14px; color: var(--text); }
.empty { color: var(--text-faint); text-align: center; }
.card-table { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }

.modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 24px; }
.modal { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 28px; width: 100%; max-width: 460px; max-height: 90vh; overflow: auto; position: relative; }
.modal h2 { margin: 0 0 14px 0; font-size: 18px; color: var(--text); }
.modal-close { position: absolute; top: 14px; right: 14px; background: var(--bg-card-hover); border: 1px solid var(--border); width: 30px; height: 30px; border-radius: 50%; color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px; }
`;
