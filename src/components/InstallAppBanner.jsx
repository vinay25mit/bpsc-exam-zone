import { useEffect, useState } from 'react';
import { Download, Smartphone, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

function isRunningAsApp() {
  if (typeof window === 'undefined') return false;
  const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
  const isAndroidWrapper = /AdhikariPrepAndroid/i.test(navigator.userAgent || '') || new URLSearchParams(window.location.search).get('source') === 'android-app';
  return Boolean(isStandalone || isAndroidWrapper);
}

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(isRunningAsApp);
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setJustInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (outcome === 'accepted') {
      setJustInstalled(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <section
      aria-label="Download AdhikariPrep Free Android App"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '14px',
        flexWrap: 'wrap',
        padding: '14px 18px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 65%, #1d4ed8 100%)',
        color: '#f8fafc',
        border: '1px solid rgba(245, 158, 11, 0.4)',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.18)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 260px' }}>
        <img
          src="/icons/adhikariprep-192.png"
          alt="AdhikariPrep Android App Icon"
          width={48}
          height={48}
          style={{ borderRadius: '12px', border: '2px solid rgba(251, 191, 36, 0.7)', flexShrink: 0 }}
        />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontWeight: 800, fontSize: '0.98rem' }}>
            <span>AdhikariPrep Android App</span>
            <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '999px', background: '#f59e0b', color: '#0f172a', fontWeight: 800 }}>
              100% FREE · ~2.5 MB
            </span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '2px', lineHeight: 1.4 }}>
            {justInstalled
              ? 'AdhikariPrep has been added to your home screen!'
              : 'Practice 71st/72nd BPSC, Bihar Daroga & SSC Mock Tests full-screen with 1-tap launch & live study chat.'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstallPwa}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 14px',
              borderRadius: '10px',
              border: 'none',
              background: '#f59e0b',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            <Smartphone size={16} /> Install App (1-Tap)
          </button>
        )}
        <a
          href={SITE_CONFIG.app.apkDownloadUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '9px 14px',
            borderRadius: '10px',
            border: '1px solid rgba(251, 191, 36, 0.65)',
            background: deferredPrompt ? 'rgba(255,255,255,0.1)' : '#f59e0b',
            color: deferredPrompt ? '#ffffff' : '#0f172a',
            fontWeight: 800,
            fontSize: '0.84rem',
            textDecoration: 'none',
          }}
        >
          <Download size={16} /> Download Android APK
        </a>
        <a
          href={SITE_CONFIG.app.privacyPolicyUrl}
          style={{ fontSize: '0.74rem', color: '#93c5fd', textDecoration: 'underline', marginLeft: '2px' }}
        >
          <Sparkles size={12} style={{ verticalAlign: 'middle' }} /> Privacy
        </a>
      </div>
    </section>
  );
}
