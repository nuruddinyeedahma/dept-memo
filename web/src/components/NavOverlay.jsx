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

  useEffect(() => {
    // idle for 100ms = loaded (bridges auth check -> page fetch); give up after 20s so a hung request never locks the page
    const timer = setTimeout(() => setDone(key), pending ? 20000 : 100);
    return () => clearTimeout(timer);
  }, [key, pending]);

  if (done === key) return null;
  return (
    <div className="nav-overlay" role="status" aria-label="กำลังโหลด">
      <span className="logo-wave serif" aria-hidden>
        {[...(LOGOS[user?.role] ?? 'Loading')].map((ch, i) => <span key={i} style={{ animationDelay: `${i * 80}ms` }}>{ch}</span>)}
      </span>
    </div>
  );
}
