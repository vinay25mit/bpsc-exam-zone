import { useRef, useState } from 'react';
import { Award, Download, LogIn, LogOut, Mail, ShieldCheck, Upload, User, UserPlus, X } from 'lucide-react';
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
    <div className="ez-modal-scrim" role="dialog" aria-modal="true" aria-label="Profile & Overall Performance">
      <div className="ez-card ez-modal-box ez-animate-pop" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="ez-aqi-pill good"><ShieldCheck size={13} /> Profile &amp; Performance · ₹0 Free</span>
          <button type="button" className="ez-icon-btn" onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
        </div>

        {/* OVERALL PERFORMANCE % SUMMARY (Moved here from home body per clean navbar UX) */}
        <div className="ez-perf-strip" style={{ background: 'var(--surface-soft)', border: '1px solid var(--border)', marginBottom: 14, padding: '12px 14px', borderRadius: 16 }}>
          <div className="ez-perf-left">
            <div className={`ez-perf-ring ${overallPerf?.tone || 'info'}`}>
              <strong>{overallPerf?.overallPercent || 0}%</strong>
              <span>Overall</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="ez-ink-pill">
                  <User size={12} /> {user ? user.name : 'Guest Aspirant'}
                </span>
                <span className={`ez-aqi-pill ${overallPerf?.tone || 'info'}`}>
                  <Award size={12} /> {overallPerf?.verdict || 'Start Practicing'}
                </span>
              </div>
              {user?.email && (
                <p className="ez-muted-copy" style={{ margin: '4px 0 0', fontSize: '0.78rem' }}>{user.email}</p>
              )}
            </div>
          </div>
          <div className="ez-kpi-row" style={{ width: '100%', marginTop: 4 }}>
            <div className="ez-kpi-box">
              <span>CBT Accuracy</span>
              <strong>{overallPerf?.cbtPct || 0}%</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Games Mastery</span>
              <strong>{overallPerf?.gamesPct || 0}%</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Multiplayer</span>
              <strong>{overallPerf?.mpPct || 0}%</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Levels ≥75%</span>
              <strong>{overallPerf?.levelsCleared || 0}</strong>
            </div>
          </div>
        </div>

        {notice && <div className="ez-greeting-banner correct" style={{ marginBottom: 10 }}>{notice}</div>}
        {err && <div className="ez-greeting-banner wrong" style={{ marginBottom: 10 }}>{err}</div>}

        {user ? (
          <div style={{ display: 'grid', gap: 10 }}>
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
          <div style={{ display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>
              {tab === 'register' ? 'Create Free Email Profile' : 'Sign In with Email (Optional)'}
            </h3>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.8rem' }}>
              Keep your own isolated Test Series progress, 75% unlocked levels, Game XP &amp; Multiplayer Standings — 100% free &amp; private on your device.
            </p>
            <div className="ez-mp-tabs" style={{ marginBottom: 2 }}>
              <button type="button" className={tab === 'login' ? 'active' : ''} onClick={() => { setTab('login'); setErr(''); }}>
                <LogIn size={14} /> Sign In
              </button>
              <button type="button" className={tab === 'register' ? 'active' : ''} onClick={() => { setTab('register'); setErr(''); }}>
                <UserPlus size={14} /> Sign Up Free
              </button>
            </div>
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
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={handleExport}>
                <Download size={14} /> Export Guest Backup
              </button>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Restore Backup
              </button>
              <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
