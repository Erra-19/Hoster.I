'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import {
  LayoutDashboard, Users, Globe, CreditCard, Package,
  LogOut, ChevronDown, Menu, X
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/orders', icon: CreditCard, label: 'Orders' },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/sites', icon: Globe, label: 'Sites' },
  { href: '/admin/plans', icon: Package, label: 'Plans' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, clearAuth } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user) router.push('/login');
    else if (user.role !== 'admin') router.push('/dashboard');
  }, [user]);

  const handleLogout = async () => {
    try { await api.post('/logout'); } finally {
      clearAuth();
      toast.success('Sampai jumpa!');
      router.push('/login');
    }
  };

  if (!user) return null;

  return (
    <div className="admin-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,700;1,9..144,300&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .admin-root {
          font-family: 'DM Sans', sans-serif;
          background: var(--bg); color: var(--dark);
          min-height: 100vh; display: flex;
        }

        /* SIDEBAR */
        .admin-sidebar {
          width: 240px; flex-shrink: 0;
          background: var(--dark);
          display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh;
          overflow-y: auto;
        }
        .admin-sidebar-logo {
          display: flex; align-items: center; gap: 10px;
          padding: 24px 20px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          font-family: 'Fraunces', serif;
          font-size: 1.2rem; font-weight: 700;
          color: var(--bg); text-decoration: none;
        }
        .admin-sidebar-section {
          padding: 20px 12px 8px;
          font-size: 0.65rem; font-weight: 700;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: rgba(138,173,154,0.5);
        }
        .admin-nav { padding: 0 12px; flex: 1; }
        .admin-nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 12px; border-radius: 9px;
          font-size: 0.875rem; font-weight: 500;
          color: rgba(244,243,238,0.6);
          text-decoration: none; margin-bottom: 2px;
          transition: background 0.15s, color 0.15s;
        }
        .admin-nav-item:hover { background: rgba(255,255,255,0.07); color: var(--bg); }
        .admin-nav-item.active { background: rgba(255,255,255,0.12); color: var(--bg); }
        .admin-nav-item svg { width: 15px; height: 15px; flex-shrink: 0; }

        .admin-sidebar-footer {
          padding: 16px 12px;
          border-top: 1px solid rgba(255,255,255,0.08);
          margin-top: auto;
        }
        .admin-sidebar-user {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 9px;
          margin-bottom: 4px;
        }
        .admin-sidebar-avatar {
          width: 30px; height: 30px; border-radius: 50%;
          background: var(--accent);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 700;
          font-family: 'Fraunces', serif; color: var(--bg);
          flex-shrink: 0;
        }
        .admin-sidebar-uname { font-size: 0.82rem; font-weight: 600; color: var(--bg); }
        .admin-sidebar-role { font-size: 0.68rem; color: var(--muted); }
        .admin-logout-btn {
          display: flex; align-items: center; gap: 9px;
          width: 100%; padding: 9px 12px; border-radius: 9px;
          background: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem; font-weight: 500;
          color: rgba(244,243,238,0.45);
          transition: background 0.15s, color 0.15s;
        }
        .admin-logout-btn:hover { background: rgba(220,38,38,0.15); color: #fca5a5; }
        .admin-logout-btn svg { width: 14px; height: 14px; }

        /* MAIN */
        .admin-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .admin-topbar {
          background: var(--bg);
          border-bottom: 1.5px solid var(--border);
          padding: 0 40px; height: 56px;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; z-index: 50;
        }
        .admin-topbar-title {
          font-family: 'Fraunces', serif;
          font-size: 1rem; font-weight: 600; color: var(--dark);
        }
        .admin-topbar-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(220,38,38,0.1); color: #991b1b;
          font-size: 0.72rem; font-weight: 700;
          padding: 4px 10px; border-radius: 100px;
          letter-spacing: 0.04em;
        }
        .admin-topbar-badge::before {
          content: ''; width: 6px; height: 6px;
          background: #dc2626; border-radius: 50%;
        }
        .admin-content { padding: 36px 40px; flex: 1; }

        @media (max-width: 768px) {
          .admin-sidebar { display: none; }
          .admin-content { padding: 24px 20px; }
          .admin-topbar { padding: 0 20px; }
        }
      `}</style>

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-sidebar-logo">
          <img src="/icon.png" alt="logo" style={{ width: 24, height: 24, objectFit: 'contain' }} />
          Hoster.i
        </Link>

        <div className="admin-sidebar-section">Menu</div>
        <nav className="admin-nav">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={`admin-nav-item ${pathname === href ? 'active' : ''}`}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-user">
            <div className="admin-sidebar-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div>
              <div className="admin-sidebar-uname">{user.name}</div>
              <div className="admin-sidebar-role">Administrator</div>
            </div>
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={14} /> Keluar
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="admin-main">
        <div className="admin-topbar">
          <span className="admin-topbar-title">
            {navItems.find(n => n.href === pathname)?.label ?? 'Admin'}
          </span>
          <span className="admin-topbar-badge">Admin Panel</span>
        </div>
        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}