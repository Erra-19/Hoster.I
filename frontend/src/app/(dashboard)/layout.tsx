'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { LayoutDashboard, Globe, CreditCard, LogOut, User, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useState } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, clearAuth } = useAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else if (user.role === 'admin') {
      router.push('/admin');
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } finally {
      clearAuth();
      toast.success('Sampai jumpa!');
      router.push('/login');
    }
  };

  if (!user) return null;

  const navItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dashboard/sites', icon: Globe, label: 'Sites' },
    { href: '/dashboard/billing', icon: CreditCard, label: 'Billing' },
  ];

  return (
    <div className="dash-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,700;1,9..144,300&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .dash-root {
          font-family: 'DM Sans', sans-serif;
          background: var(--bg);
          color: var(--dark);
          min-height: 100vh;
        }

        /* HEADER */
        .dash-header {
          position: sticky; top: 0; z-index: 100;
          background: var(--bg);
          border-bottom: 1.5px solid var(--border);
          padding: 0 48px;
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .dash-header-left { display: flex; align-items: center; gap: 40px; }
        .dash-logo {
          display: flex; align-items: center; gap: 10px;
          font-family: 'Fraunces', serif;
          font-size: 1.25rem; font-weight: 700;
          color: var(--dark); text-decoration: none;
        }
        .dash-nav { display: flex; align-items: center; gap: 4px; }
        .dash-nav-item {
          display: flex; align-items: center; gap: 7px;
          padding: 7px 14px; border-radius: 8px;
          font-size: 0.875rem; font-weight: 500;
          color: #4a6358; text-decoration: none;
          transition: background 0.15s, color 0.15s;
          border: 1.5px solid transparent;
        }
        .dash-nav-item:hover { background: var(--highlight); color: var(--dark); }
        .dash-nav-item.active {
          background: var(--dark); color: var(--bg);
          border-color: var(--dark);
        }
        .dash-nav-item svg { width: 15px; height: 15px; }

        /* USER DROPDOWN */
        .dash-user { position: relative; }
        .dash-user-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 7px 14px; border-radius: 10px;
          background: none; border: 1.5px solid var(--border);
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: border-color 0.15s, background 0.15s;
        }
        .dash-user-btn:hover { border-color: var(--accent); background: var(--highlight); }
        .dash-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: var(--dark); color: var(--bg);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 700;
          font-family: 'Fraunces', serif;
          flex-shrink: 0;
        }
        .dash-user-name { font-size: 0.875rem; font-weight: 500; color: var(--dark); }
        .dash-user-btn svg { width: 14px; height: 14px; color: var(--muted); }
        .dash-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0;
          background: var(--card-bg); border: 1.5px solid var(--border);
          border-radius: 12px; padding: 6px;
          min-width: 200px;
          box-shadow: 0 8px 32px rgba(30,58,47,0.1);
          z-index: 200;
        }
        .dash-dropdown-header {
          padding: 10px 12px 8px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 4px;
        }
        .dash-dropdown-name { font-size: 0.875rem; font-weight: 600; color: var(--dark); }
        .dash-dropdown-email { font-size: 0.75rem; color: var(--muted); font-weight: 300; margin-top: 1px; }
        .dash-dropdown-nim { font-size: 0.72rem; color: #166534; font-weight: 500; margin-top: 3px; }
        .dash-dropdown-item {
          display: flex; align-items: center; gap: 9px;
          padding: 8px 12px; border-radius: 7px;
          font-size: 0.85rem; font-weight: 400; color: var(--dark);
          text-decoration: none; cursor: pointer;
          background: none; border: none; width: 100%;
          font-family: 'DM Sans', sans-serif;
          transition: background 0.15s;
        }
        .dash-dropdown-item:hover { background: var(--highlight); }
        .dash-dropdown-item.danger { color: #dc2626; }
        .dash-dropdown-item.danger:hover { background: #fee2e2; }
        .dash-dropdown-item svg { width: 14px; height: 14px; }
        .dash-dropdown-sep { height: 1px; background: var(--border); margin: 4px 0; }

        /* MAIN */
        .dash-main {
          max-width: 1100px;
          margin: 0 auto;
          padding: 40px 48px;
        }

        @media (max-width: 768px) {
          .dash-header { padding: 0 20px; }
          .dash-nav { display: none; }
          .dash-main { padding: 28px 20px; }
          .dash-user-name { display: none; }
        }
      `}</style>

      <header className="dash-header">
        <div className="dash-header-left">
          <Link href="/dashboard" className="dash-logo">
            <img src="/icon.png" alt="logo" style={{ width: 26, height: 26, objectFit: 'contain' }} />
            Hoster.i
          </Link>
          <nav className="dash-nav">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className={`dash-nav-item ${pathname === href ? 'active' : ''}`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="dash-user">
          <button className="dash-user-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <div className="dash-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <span className="dash-user-name">{user.name}</span>
            <ChevronDown size={14} />
          </button>

          {dropdownOpen && (
            <>
              <div style={{ position: 'fixed', inset: 0, zIndex: 199 }} onClick={() => setDropdownOpen(false)} />
              <div className="dash-dropdown">
                <div className="dash-dropdown-header">
                  <div className="dash-dropdown-name">{user.name}</div>
                  <div className="dash-dropdown-email">{user.email}</div>
                  {user.nim && <div className="dash-dropdown-nim">🎉 Diskon 50% aktif · {user.nim}</div>}
                </div>
                <Link href="/dashboard/profile" className="dash-dropdown-item" onClick={() => setDropdownOpen(false)}>
                  <User size={14} /> Profil
                </Link>
                <Link href="/dashboard/billing" className="dash-dropdown-item" onClick={() => setDropdownOpen(false)}>
                  <CreditCard size={14} /> Billing
                </Link>
                <div className="dash-dropdown-sep" />
                <button className="dash-dropdown-item danger" onClick={handleLogout}>
                  <LogOut size={14} /> Keluar
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {user && !user.email_verified_at && (
        <div style={{background:'#fef9c3',borderBottom:'1px solid #d97706',padding:'10px 48px',display:'flex',alignItems:'center',gap:12,fontSize:'0.85rem',color:'#92400e'}}>
          <span>⚠️ Email belum diverifikasi. Cek inbox kamu.</span>
          <a href='/verify-email' style={{marginLeft:'auto',fontWeight:600,color:'#92400e',textDecoration:'underline'}}>Verifikasi sekarang</a>
        </div>
      )}
      <main className="dash-main">
        {children}
      </main>
    </div>
  );
}