import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/Icon';
import { ApiError } from '../api/client';

export function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@hufeder.com');
  const [password, setPassword] = useState('admin123');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      await login(email, password);
      nav('/dashboard', { replace: true });
    } catch (ex) {
      const e = ex as ApiError;
      const map: Record<string, string> = {
        invalid_credentials: 'E-posta veya şifre hatalı.',
        admin_only: 'Yalnızca yönetici hesabıyla giriş yapabilirsiniz.',
        suspended: 'Hesabınız askıya alınmış.',
      };
      setErr(map[e.body?.error] || e.message || 'Giriş başarısız.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="brand">
          <div className="logo"><Icon name="scale" size={26} /></div>
          <div>
            <div className="title">HuFeder Admin</div>
            <div className="sub">Hukukçu Fenerbahçeliler Derneği</div>
          </div>
        </div>

        <div className="divider" />

        <h2>Yönetici Girişi</h2>

        {err && <div className="error">{err}</div>}

        <label className="label" htmlFor="email">E-posta</label>
        <div className="field">
          <Icon name="mail" size={16} />
          <input
            id="email"
            className="bare"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@hufeder.com"
            type="email"
            autoComplete="username"
            required
          />
        </div>

        <label className="label" htmlFor="pw" style={{ marginTop: 12 }}>Şifre</label>
        <div className="field">
          <Icon name="lock" size={16} />
          <input
            id="pw"
            className="bare"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            type={showPw ? 'text' : 'password'}
            autoComplete="current-password"
            required
          />
          <button type="button" className="eye" onClick={() => setShowPw(s => !s)}>
            <Icon name={showPw ? 'eye-off' : 'eye'} size={16} />
          </button>
        </div>

        <button className="btn submit" disabled={busy} type="submit">
          {busy ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>

        <div className="footer">© 2026 HuFeder · Yönetici Paneli</div>
      </form>

      <style>{css}</style>
    </div>
  );
}

const css = `
.login-wrap {
  min-height: 100vh;
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 30% 20%, rgba(43,212,217,0.08), transparent 55%), var(--bg);
  padding: 24px;
}
.login-card {
  width: 100%; max-width: 420px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 28px 28px 24px 28px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.4);
}
.login-card .brand { display: flex; gap: 14px; align-items: center; }
.login-card .logo {
  width: 48px; height: 48px; border-radius: 12px;
  background: var(--accent-soft); color: var(--accent);
  display: flex; align-items: center; justify-content: center;
}
.login-card .title { font-size: 18px; font-weight: 800; color: var(--text); }
.login-card .sub   { font-size: 12px; color: var(--text-muted); }
.login-card h2 { font-size: 17px; margin: 4px 0 16px 0; color: var(--text); }
.login-card .field {
  display: flex; align-items: center; gap: 10px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  padding: 10px 12px;
  border-radius: var(--radius-md);
  color: var(--text-faint);
}
.login-card .field:focus-within { border-color: var(--accent); }
.login-card .bare {
  background: transparent; border: none; outline: none;
  flex: 1; color: var(--text); font-size: 14px;
}
.login-card .eye {
  background: transparent; border: none; padding: 0; color: var(--text-faint);
  display: flex; align-items: center;
}
.login-card .submit {
  width: 100%;
  margin-top: 18px;
  padding: 12px;
  font-size: 14px;
}
.login-card .error {
  background: var(--danger-soft); color: var(--danger);
  padding: 10px 12px; border-radius: var(--radius-md);
  font-size: 13px; margin-bottom: 14px;
  border: 1px solid rgba(224, 57, 74, 0.18);
}
.login-card .footer {
  text-align: center;
  margin-top: 18px;
  font-size: 11px;
  color: var(--text-faint);
}
`;
