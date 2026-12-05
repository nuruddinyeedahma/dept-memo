import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { getPending, subscribePending } from '../http.js';
import { useAuth } from '../context/AuthContext.jsx';

// admin, or role not known yet, shows "Loading"
const LOGOS = { customer: 'myDept', shop: 'myShop' };

// Covers the page from navigation until its data has loaded. Refetches after button actions don't trigger it.
export default function NavOverlay() {
  const { key } = useLocation();
  const { user } = useAuth();
  const pending = useSyncExternalStore(subscribePending, getPending);
  const [done, setDone] = useState(null);
  const loading = done !== key;
  const [on, setOn] = useState(false); // drives the fade in/out
  const [mounted, setMounted] = useState(false); // stays mounted until the fade-out ends

  useEffect(() => {
    // idle for 100ms = loaded (bridges auth check -> page fetch); give up after 20s so a hung request never locks the page
    const timer = setTimeout(() => setDone(key), pending ? 20000 : 100);
    return () => clearTimeout(timer);
  }, [key, pending]);

  useEffect(() => {
    if (loading) {
      setMounted(true);
      // 120ms delay: fast loads never show the blur
      const t = setTimeout(() => setOn(true), 120);
      return () => clearTimeout(t);
    }
    setOn(false);
    const t = setTimeout(() => setMounted(false), 300); // matches the CSS fade-out
    return () => clearTimeout(t);
  }, [loading]);

  if (!mounted) return null;
  return (
    <div className={`nav-overlay${on ? ' is-on' : ''}`} role="status" aria-label="กำลังโหลด">
      <span className="logo-wave serif" aria-hidden>
        {[...(LOGOS[user?.role] ?? 'Loading')].map((ch, i) => <span key={i} style={{ animationDelay: `${i * 80}ms` }}>{ch}</span>)}
      </span>
    </div>
  );
}
