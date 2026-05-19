'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { Globe, CreditCard, Plus, ArrowRight, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import { HostedSite, Subscription } from '@/types';

const statusLabel: Record<string, string> = {
  active: 'Aktif',
  pending: 'Pending',
  building: 'Building',
  suspended: 'Suspended',
  failed: 'Gagal',
};

const statusStyle: Record<string, string> = {
  active: 'background:#dcfce7;color:#166534',
  pending: 'background:#fef9c3;color:#854d0e',
  building: 'background:#dbeafe;color:#1e40af',
  suspended: 'background:#fee2e2;color:#991b1b',
  failed: 'background:#f3f4f6;color:#374151',
};

function formatRupiah(num: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [sites, setSites] = useState<HostedSite[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sitesRes, meRes] = await Promise.all([
          api.get('/sites'),
          api.get('/me'),
        ]);
        setSites(sitesRes.data);
        setSubscription(meRes.data.active_subscription);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="dash-page">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }

        .dash-page { display: flex; flex-direction: column; gap: 40px; }

        /* WELCOME */
        .dash-welcome { border-bottom: 1.5px solid var(--border); padding-bottom: 32px; }
        .dash-welcome-label {
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--muted); margin-bottom: 8px;
        }
        .dash-welcome h1 {
          font-family: 'Fraunces', serif;
          font-size: clamp(1.6rem, 3vw, 2.2rem);
          font-weight: 700; letter-spacing: -0.03em;
          color: var(--dark); margin-bottom: 6px;
        }
        .dash-welcome h1 em { font-style: italic; color: var(--accent); }
        .dash-welcome p { font-size: 0.9rem; font-weight: 300; color: #4a6358; }

        /* STATS */
        .dash-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; border: 1.5px solid var(--border); border-radius: 16px; overflow: hidden; }
        .dash-stat {
          background: var(--card-bg); padding: 28px 32px;
          border-right: 1.5px solid var(--border);
        }
        .dash-stat:last-child { border-right: none; }
        .dash-stat-label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; }
        .dash-stat-value { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; color: var(--dark); line-height: 1; margin-bottom: 4px; }
        .dash-stat-sub { font-size: 0.78rem; font-weight: 300; color: #4a6358; }
        .dash-stat-green { color: #166534 !important; }
        .dash-stat-muted { color: var(--muted) !important; }
        .dash-stat-action {
          display: inline-flex; align-items: center; gap: 6px;
          margin-top: 10px; padding: 7px 16px;
          background: var(--dark); color: var(--bg);
          border: none; border-radius: 100px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8rem; font-weight: 600;
          cursor: pointer; text-decoration: none;
          transition: background 0.15s;
        }
        .dash-stat-action:hover { background: var(--mid); }
        .dash-stat-action-outline {
          display: inline-flex; align-items: center; gap: 6px;
          margin-top: 10px; padding: 7px 16px;
          background: transparent; color: var(--dark);
          border: 1.5px solid var(--border); border-radius: 100px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8rem; font-weight: 500;
          cursor: pointer; text-decoration: none;
          transition: background 0.15s, border-color 0.15s;
        }
        .dash-stat-action-outline:hover { background: var(--highlight); border-color: var(--accent); }

        /* NIM BANNER */
        .dash-nim-banner {
          background: var(--highlight); border: 1px solid var(--muted);
          border-radius: 12px; padding: 14px 20px;
          display: flex; align-items: center; gap: 12px;
          font-size: 0.875rem; color: var(--mid); font-weight: 500;
        }
        .dash-nim-banner a {
          margin-left: auto; padding: 6px 16px;
          background: var(--dark); color: var(--bg);
          border-radius: 100px; font-size: 0.8rem; font-weight: 600;
          text-decoration: none; transition: background 0.15s;
          white-space: nowrap;
        }
        .dash-nim-banner a:hover { background: var(--mid); }

        /* SECTION HEADER */
        .dash-section-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 16px;
        }
        .dash-section-title {
          font-family: 'Fraunces', serif;
          font-size: 1.2rem; font-weight: 600;
          letter-spacing: -0.02em; color: var(--dark);
        }
        .dash-see-all {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.82rem; font-weight: 500; color: var(--accent);
          text-decoration: underline; text-underline-offset: 3px;
          transition: color 0.15s;
        }
        .dash-see-all:hover { color: var(--dark); }

        /* SITES LIST */
        .dash-sites { display: flex; flex-direction: column; gap: 1.5px; background: var(--border); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .dash-site-row {
          background: var(--card-bg); padding: 18px 24px;
          display: flex; align-items: center; justify-content: space-between;
          transition: background 0.15s;
        }
        .dash-site-row:hover { background: var(--highlight); }
        .dash-site-left { display: flex; align-items: center; gap: 14px; }
        .dash-site-icon {
          width: 36px; height: 36px; border-radius: 8px;
          background: var(--highlight); border: 1px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          color: var(--accent);
        }
        .dash-site-domain { font-size: 0.9rem; font-weight: 600; color: var(--dark); margin-bottom: 2px; }
        .dash-site-plan { font-size: 0.75rem; font-weight: 300; color: var(--muted); }
        .dash-site-badge {
          font-size: 0.72rem; font-weight: 600;
          padding: 4px 10px; border-radius: 100px;
        }

        /* EMPTY STATE */
        .dash-empty {
          background: var(--card-bg); border: 1.5px solid var(--border);
          border-radius: 14px; padding: 56px 32px;
          text-align: center;
        }
        .dash-empty-icon {
          width: 56px; height: 56px; border-radius: 14px;
          background: var(--highlight); border: 1px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px; color: var(--accent);
        }
        .dash-empty p { font-size: 0.9rem; font-weight: 300; color: #4a6358; margin-bottom: 20px; }
        .dash-empty-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 24px; background: var(--dark); color: var(--bg);
          border: none; border-radius: 100px;
          font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600;
          cursor: pointer; text-decoration: none; transition: background 0.15s;
        }
        .dash-empty-btn:hover { background: var(--mid); }

        /* SKELETON */
        .skeleton { background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        @media (max-width: 768px) {
          .dash-stats { grid-template-columns: 1fr; }
          .dash-stat { border-right: none; border-bottom: 1.5px solid var(--border); }
          .dash-stat:last-child { border-bottom: none; }
        }
      `}</style>

      {/* WELCOME */}
      <div className="dash-welcome">
        <p className="dash-welcome-label">Dashboard</p>
        <h1>Halo, <em>{user?.name?.split(' ')[0]}</em>! 👋</h1>
        <p>Selamat datang kembali di Hoster.i — ini ringkasan akun kamu.</p>
      </div>

      {/* NIM BANNER */}
      {!user?.nim && (
        <div className="dash-nim-banner">
          🎓 <span>Kamu mahasiswa UBSI Bogor? daftar dengan email kampu kamu dan dapatkan <strong>diskon 50%</strong> untuk semua paket!</span>
        </div>
      )}

      {/* STATS */}
      <div className="dash-stats">
        <div className="dash-stat">
          <div className="dash-stat-label">Langganan</div>
          {subscription ? (
            <>
              <div className="dash-stat-value">{subscription.plan?.name}</div>
              <div className="dash-stat-sub">Aktif hingga {new Date(subscription.expired_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <Link href="/dashboard/billing" className="dash-stat-action-outline">
                <CreditCard size={13} /> Kelola
              </Link>
            </>
          ) : (
            <>
              <div className="dash-stat-value dash-stat-muted" style={{ fontSize: '1.1rem', marginTop: 4 }}>Belum ada</div>
              <div className="dash-stat-sub">Pilih paket untuk mulai hosting</div>
              <Link href="/dashboard/billing" className="dash-stat-action">
                <Plus size={13} /> Pilih Paket
              </Link>
            </>
          )}
        </div>

        <div className="dash-stat">
          <div className="dash-stat-label">Total Sites</div>
          <div className="dash-stat-value">{loading ? '—' : sites.length}</div>
          <div className="dash-stat-sub">Website aktif di-host</div>
          {sites.length > 0 && (
            <Link href="/dashboard/sites" className="dash-stat-action-outline">
              <Globe size={13} /> Lihat Sites
            </Link>
          )}
        </div>

        <div className="dash-stat">
          <div className="dash-stat-label">Diskon NIM</div>
          {user?.nim ? (
            <>
              <div className="dash-stat-value dash-stat-green">50% OFF</div>
              <div className="dash-stat-sub">NIM: {user.nim}</div>
            </>
          ) : (
            <>
              <div className="dash-stat-value dash-stat-muted" style={{ fontSize: '1.1rem', marginTop: 4 }}>Tidak aktif</div>
              <div className="dash-stat-sub">Tambah NIM UBSI untuk diskon</div>
              <Link href="/dashboard/profile" className="dash-stat-action-outline">
                <Plus size={13} /> Tambah NIM
              </Link>
            </>
          )}
        </div>
      </div>

      {/* SITES */}
      <div>
        <div className="dash-section-header">
          <div className="dash-section-title">Website Kamu</div>
          <Link href="/dashboard/sites" className="dash-see-all">
            Lihat semua <ArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[1, 2].map(i => (
              <div key={i} className="skeleton" style={{ height: 72, borderRadius: 12 }} />
            ))}
          </div>
        ) : sites.length === 0 ? (
          <div className="dash-empty">
            <div className="dash-empty-icon"><Globe size={24} /></div>
            <p>Belum ada website yang di-host. Pilih paket untuk mulai deploy project kamu!</p>
            <Link href="/dashboard/billing" className="dash-empty-btn">
              <Plus size={16} /> Mulai dengan Pilih Paket
            </Link>
          </div>
        ) : (
          <div className="dash-sites">
            {sites.slice(0, 3).map((site) => (
              <div key={site.id} className="dash-site-row">
                <div className="dash-site-left">
                  <div className="dash-site-icon"><Globe size={16} /></div>
                  <div>
                    <div className="dash-site-domain">{site.domain}</div>
                    <div className="dash-site-plan">{site.subscription?.plan?.name}</div>
                  </div>
                </div>
                <span className="dash-site-badge" style={statusStyle[site.status] ? Object.fromEntries(statusStyle[site.status].split(';').map(s => s.split(':'))) as any : {}}>
                  {statusLabel[site.status] ?? site.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}