import { useRef, useState } from 'react';
import { Download, LogIn, LogOut, Mail, ShieldCheck, Upload, UserPlus, X } from 'lucide-react';
import {
  exportAccountBackupJson,
  importAccountBackupJson,
  loginWithEmail,
  logoutEmail,
  registerWithEmail,
} from '../utils/auth';

export default function EmailAuthModal({ user, overallPerf, onClose, onAuthChanged }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const session = tab === 'register'
        ? await registerWithEmail({ name, email, password })
        : await loginWithEmail({ email, password });
      onAuthChanged?.(session);
      onClose?.();
    } catch (error) {
      setErr(error?.message || 'Could not complete sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    logoutEmail();
    onAuthChanged?.(null);
    onClose?.();
  };

  const handleExport = () => {
    const json = exportAccountBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adhikariprep-backup-${(user?.email || 'guest').replace(/[^a-z0-9]/gi, '_')}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    setNotice('Progress backup downloaded! Import it on any phone or laptop to sync for free.');
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    try {
      importAccountBackupJson(await file.text());
      onAuthChanged?.(user);
      setNotice('✅ Progress restored successfully!');
    } catch (error) {
      setErr(error?.message || 'Could not import backup file.');
    }
    e.target.value = '';
  };

  return (
    <div className="ez-modal-scrim" role="dialog" aria-modal="true" aria-label="Email Account">
      <div className="ez-card ez-modal-box ez-animate-pop">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="ez-aqi-pill good"><ShieldCheck size={13} /> 100% Free Email Account · ₹0 Cost</span>
          <button type="button" className="ez-icon-btn" onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
        </div>

        {user ? (
          <div style={{ display: 'grid', gap: 12 }}>
            <div>
              <h2 style={{ margin: '0 0 4px' }}>{user.name}</h2>
              <p className="ez-muted-copy" style={{ margin: 0 }}>{user.email}</p>
            </div>
            <div className="ez-kpi-row">
              <div className="ez-kpi-box">
                <span>Overall Performance</span>
                <strong style={{ color: 'var(--emerald)' }}>{overallPerf?.overallPercent || 0}%</strong>
              </div>
              <div className="ez-kpi-box">
                <span>Levels Cleared</span>
                <strong>{overallPerf?.levelsCleared || 0}</strong>
              </div>
              <div className="ez-kpi-box">
                <span>Status</span>
                <strong>{overallPerf?.verdict || 'Active'}</strong>
              </div>
            </div>
            {notice && <div className="ez-greeting-banner correct">{notice}</div>}
            {err && <div className="ez-greeting-banner wrong">{err}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={handleExport}>
                <Download size={14} /> Export Progress Backup
              </button>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Restore Backup
              </button>
              <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
            </div>
            <button type="button" className="ez-btn ez-btn-danger" onClick={handleLogout}>
              <LogOut size={15} /> Sign Out / Switch Email
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            <h2 style={{ margin: 0 }}>{tab === 'register' ? 'Create Free Email Account' : 'Sign In with Email'}</h2>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
              Keep your own isolated Test Series progress, 75% unlocked levels, Game XP &amp; Multiplayer Standings — 100% free &amp; private on your device.
            </p>
            <div className="ez-mp-tabs" style={{ marginBottom: 4 }}>
              <button type="button" className={tab === 'login' ? 'active' : ''} onClick={() => { setTab('login'); setErr(''); }}>
                <LogIn size={14} /> Sign In
              </button>
              <button type="button" className={tab === 'register' ? 'active' : ''} onClick={() => { setTab('register'); setErr(''); }}>
                <UserPlus size={14} /> Sign Up Free
              </button>
            </div>
            {err && <div className="ez-greeting-banner wrong">{err}</div>}
            <form onSubmit={handleSubmit} className="ez-mp-form">
              {tab === 'register' && (
                <label className="ez-field">
                  <span>Full Name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Vinay Kumar" required />
                </label>
              )}
              <label className="ez-field">
                <span>Email Address</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </label>
              <label className="ez-field">
                <span>Password (min 4 chars)</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" minLength={4} required />
              </label>
              <button type="submit" className="ez-btn ez-btn-primary ez-btn-lg" disabled={busy}>
                <Mail size={16} /> {busy ? 'Please wait…' : tab === 'register' ? 'Create Free Account' : 'Sign In with Email'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
