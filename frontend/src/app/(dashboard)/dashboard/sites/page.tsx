'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, Plus, ExternalLink, Database, HardDrive, Clock, AlertCircle, HelpCircle, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { HostedSite } from '@/types';
import { FolderOpen } from 'lucide-react';

const statusLabel: Record<string, string> = {
  active: 'Aktif', pending: 'Pending', building: 'Sedang Dibuat',
  suspended: 'Disuspend', failed: 'Gagal',
};
const statusStyle: Record<string, string> = {
  active: 'background:#dcfce7;color:#166534',
  pending: 'background:#fef9c3;color:#854d0e',
  building: 'background:#dbeafe;color:#1e40af',
  suspended: 'background:#fee2e2;color:#991b1b',
  failed: 'background:#f3f4f6;color:#374151',
};

// ─── HOW-TO DATA ──────────────────────────────────────────────────────────────

type ProjectType = 'laravel' | 'react' | 'nextjs' | 'static';

const projectTypes: { id: ProjectType; label: string; desc: string }[] = [
  { id: 'laravel', label: 'Laravel', desc: 'Laravel Blade, API, atau fullstack dengan Inertia/Vite' },
  { id: 'react',   label: 'React / Vite', desc: 'Create React App, Vite React, atau SPA lainnya' },
  { id: 'nextjs',  label: 'Next.js', desc: 'Next.js — hanya static export yang didukung' },
  { id: 'static',  label: 'HTML / PHP', desc: 'HTML statis, CSS, atau PHP murni tanpa framework' },
];

const howToSteps: Record<ProjectType, { title: string; steps: string[]; notes?: string[] }[]> = {
  laravel: [
    {
      title: 'Persiapan di komputer lokal',
      steps: [
        'Jalankan <code>composer install --no-dev --optimize-autoloader</code>',
        'Salin <code>.env.example</code> menjadi <code>.env</code>, lalu isi <code>DB_HOST</code>, <code>DB_DATABASE</code>, <code>DB_USERNAME</code>, <code>DB_PASSWORD</code> dengan kredensial dari halaman "Database" di dashboard ini',
        'Jalankan <code>php artisan key:generate</code>',
        'Jika project menggunakan storage/file upload: <code>php artisan storage:link</code>',
        'ZIP seluruh folder project (sertakan <code>vendor/</code> dan <code>.env</code>)',
      ],
    },
    {
      title: 'Upload & extract',
      steps: [
        'Buka File Manager → navigasi ke <code>public_html/</code>',
        'Upload file ZIP → automatis ter-extract',
        'Struktur folder yang benar: <code>public_html/app/</code>, <code>public_html/public/</code>, <code>public_html/artisan</code>, dll',
      ],
    },
    {
      title: 'Perbaiki document root (wajib untuk Laravel)',
      steps: [
        'Apache secara default serve dari <code>public_html/</code>, tapi Laravel butuh serve dari <code>public_html/public/</code>',
        'Buat file <code>.htaccess</code> baru di <code>public_html/</code> (bukan di dalam <code>public/</code>) dengan isi berikut:',
      ],
      notes: [
        '<code>&lt;IfModule mod_rewrite.c&gt;</code>',
        '<code>&nbsp;&nbsp;RewriteEngine On</code>',
        '<code>&nbsp;&nbsp;RewriteCond %{REQUEST_URI} !^/public/</code>',
        '<code>&nbsp;&nbsp;RewriteRule ^(.*)$ public/$1 [L,QSA]</code>',
        '<code>&lt;/IfModule&gt;</code>',
      ],
    },
    {
      title: 'Import database',
      steps: [
        'Export SQL dari database lokal kamu (misal via phpMyAdmin atau <code>mysqldump</code>)',
        'Di File Manager, klik tombol "Import SQL" dan pilih file <code>.sql</code>',
      ],
    },
    {
      title: 'Selesai',
      steps: [
        'Buka URL site kamu — Laravel sudah berjalan!',
        'Jika ada error 500, cek apakah <code>.env</code> sudah diisi dengan benar dan <code>APP_KEY</code> sudah ada',
      ],
    },
  ],
  react: [
    {
      title: 'Build project di lokal',
      steps: [
        'Pastikan semua API URL sudah menggunakan URL production (bukan localhost)',
        'Jalankan <code>npm run build</code>',
        'Vite menghasilkan folder <code>dist/</code> — CRA menghasilkan folder <code>build/</code>',
      ],
    },
    {
      title: 'Upload hasil build',
      steps: [
        'Buka File Manager → masuk ke <code>public_html/</code>',
        'Upload <strong>isi</strong> folder <code>dist/</code> atau <code>build/</code> (bukan folder-nya, tapi file-file di dalamnya)',
        'Pastikan <code>index.html</code> ada langsung di <code>public_html/</code>',
      ],
    },
    {
      title: 'Jika menggunakan React Router',
      steps: [
        'Buat file <code>.htaccess</code> di <code>public_html/</code> agar client-side routing tidak 404:',
      ],
      notes: [
        '<code>&lt;IfModule mod_rewrite.c&gt;</code>',
        '<code>&nbsp;&nbsp;RewriteEngine On</code>',
        '<code>&nbsp;&nbsp;RewriteBase /</code>',
        '<code>&nbsp;&nbsp;RewriteRule ^index\\.html$ - [L]</code>',
        '<code>&nbsp;&nbsp;RewriteCond %{REQUEST_FILENAME} !-f</code>',
        '<code>&nbsp;&nbsp;RewriteCond %{REQUEST_FILENAME} !-d</code>',
        '<code>&nbsp;&nbsp;RewriteRule . /index.html [L]</code>',
        '<code>&lt;/IfModule&gt;</code>',
      ],
    },
  ],
  nextjs: [
    {
      title: 'Catatan penting',
      steps: [
        '⚠️ Hanya <strong>static export</strong> yang didukung. Next.js dengan SSR (Server-Side Rendering) membutuhkan Node.js dan tidak bisa dijalankan di hosting ini.',
        'Jika project kamu menggunakan <code>getServerSideProps</code> atau App Router dengan dynamic routes, kamu perlu mengubahnya ke static terlebih dahulu.',
      ],
    },
    {
      title: 'Konfigurasi Next.js untuk static export',
      steps: [
        'Di <code>next.config.js</code> atau <code>next.config.ts</code>, tambahkan: <code>output: \'export\'</code>',
        'Pastikan tidak ada dynamic routes tanpa <code>generateStaticParams</code>',
      ],
    },
    {
      title: 'Build & export',
      steps: [
        'Jalankan <code>npm run build</code>',
        'Folder <code>out/</code> akan terbentuk berisi file statis',
      ],
    },
    {
      title: 'Upload',
      steps: [
        'Upload <strong>isi</strong> folder <code>out/</code> ke <code>public_html/</code>',
        'Pastikan <code>index.html</code> ada di <code>public_html/</code>',
      ],
    },
  ],
  static: [
    {
      title: 'Upload file',
      steps: [
        'Buka File Manager → masuk ke <code>public_html/</code>',
        'Upload file-file project kamu langsung, atau ZIP lalu Extract',
        'Pastikan ada file <code>index.html</code> atau <code>index.php</code> di <code>public_html/</code>',
      ],
    },
    {
      title: 'Selesai',
      steps: [
        'Tidak ada konfigurasi tambahan yang dibutuhkan',
        'Buka URL site kamu — langsung berjalan!',
      ],
    },
  ],
};

// ─── HOW-TO MODAL ─────────────────────────────────────────────────────────────

function HowToModal({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<ProjectType | null>(null);

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 999 }} onClick={onClose} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 20,
        padding: '32px 36px', zIndex: 1000, width: '100%', maxWidth: 560,
        maxHeight: '85vh', overflowY: 'auto',
      }}>
        {selected ? (
          <>
            <button
              onClick={() => setSelected(null)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 600, marginBottom: 20, padding: 0 }}
            >
              <ChevronLeft size={14} /> Ganti tipe project
            </button>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.3rem', fontWeight: 700, color: 'var(--dark)', marginBottom: 4 }}>
              {projectTypes.find(p => p.id === selected)?.label}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 24 }}>
              {projectTypes.find(p => p.id === selected)?.desc}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {howToSteps[selected].map((section, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--highlight)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                      {i + 1}
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--dark)' }}>{section.title}</span>
                  </div>
                  <div style={{ paddingLeft: 30, display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {section.steps.map((step, j) => (
                      <div key={j} style={{ display: 'flex', gap: 8, fontSize: '0.83rem', color: '#3a5448', lineHeight: 1.5 }}>
                        <CheckCircle2 size={14} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
                        <span dangerouslySetInnerHTML={{ __html: step }} />
                      </div>
                    ))}
                    {section.notes && (
                      <div style={{ background: '#1e3a2f', borderRadius: 8, padding: '10px 14px', marginTop: 4 }}>
                        {section.notes.map((line, k) => (
                          <div key={k} style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#a7f3d0', lineHeight: 1.8 }}
                            dangerouslySetInnerHTML={{ __html: line }} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.3rem', fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>
              Cara Deploy Project
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#4a6358', marginBottom: 24 }}>
              Pilih tipe project kamu untuk melihat langkah-langkah deploy.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {projectTypes.map(pt => (
                <button
                  key={pt.id}
                  onClick={() => setSelected(pt.id)}
                  style={{
                    background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: 12,
                    padding: '16px 18px', cursor: 'pointer', textAlign: 'left',
                    transition: 'border-color 0.15s, background 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)'; (e.currentTarget as HTMLButtonElement).style.background = '#fff'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg)'; }}
                >
                  <div style={{ fontSize: '0.925rem', fontWeight: 700, color: 'var(--dark)', marginBottom: 4 }}>{pt.label}</div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 300, color: 'var(--muted)', lineHeight: 1.4 }}>{pt.desc}</div>
                </button>
              ))}
            </div>
          </>
        )}
        <button
          onClick={onClose}
          style={{ marginTop: 24, width: '100%', padding: '11px', background: 'var(--dark)', color: 'var(--bg)', border: 'none', borderRadius: 100, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}
        >
          Tutup
        </button>
      </div>
    </>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function SitesPage() {
  const [sites, setSites] = useState<HostedSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<HostedSite | null>(null);
  const [showDb, setShowDb] = useState<HostedSite | null>(null);
  const [showDbPass, setShowDbPass] = useState(false);
  const [deletingSite, setDeletingSite] = useState<number | null>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);

  const getDomain = (site: HostedSite) =>
    site.custom_domain ?? (site.subdomain ? `${site.subdomain}.erri.online` : null);

  const activeSiteCount = sites.filter(s => ['active', 'building', 'pending'].includes(s.status)).length;
  const maxSites = subscription?.plan?.max_sites ?? 0;
  const canAddSite = !!subscription && activeSiteCount < maxSites;

  useEffect(() => {
    Promise.all([
      api.get('/sites'),
      api.get('/me'),
    ]).then(([sitesRes, meRes]) => {
      setSites(sitesRes.data);
      setSubscription(meRes.data.active_subscription);
    }).catch(() => toast.error('Gagal memuat data sites'))
      .finally(() => setLoading(false));

    const interval = setInterval(() => {
      api.get('/sites').then(res => {
        setSites(res.data);
        const hasBuilding = res.data.some((s: any) => s.status === 'building');
        if (!hasBuilding) clearInterval(interval);
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleAddSite = async () => {
    setAdding(true);
    try {
      await api.post('/sites');
      toast.success('Website sedang disiapkan!');
      const res = await api.get('/sites');
      setSites(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat site.');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteSite = async (site: HostedSite) => {
    if (!confirm(`Hapus site "${site.subdomain}.erri.online" permanen? Data akan hilang!`)) return;
    setDeletingSite(site.id);
    try {
      await api.delete(`/sites/${site.id}`);
      setSites(prev => prev.filter(s => s.id !== site.id));
      if (selected?.id === site.id) setSelected(null);
      toast.success('Site berhasil dihapus.');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghapus site.');
    } finally {
      setDeletingSite(null);
    }
  };

  return (
    <div className="sites-page">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .sites-page { display: flex; flex-direction: column; gap: 40px; }

        /* HEADER */
        .sites-header { border-bottom: 1.5px solid var(--border); padding-bottom: 32px; display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
        .sites-header-left {}
        .sites-header-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
        .sites-header h1 { font-family: 'Fraunces', serif; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 700; letter-spacing: -0.03em; color: var(--dark); margin-bottom: 6px; }
        .sites-header h1 em { font-style: italic; color: var(--accent); }
        .sites-header p { font-size: 0.9rem; font-weight: 300; color: #4a6358; }
        .sites-header-actions { display: flex; align-items: center; gap: 10px; }
        .sites-add-btn { display: inline-flex; align-items: center; gap: 8px; padding: 11px 22px; background: var(--dark); color: var(--bg); border: none; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; text-decoration: none; transition: background 0.15s, transform 0.15s; }
        .sites-add-btn:hover:not(:disabled) { background: var(--mid); transform: translateY(-1px); }
        .sites-add-btn:disabled { opacity: 0.65; cursor: not-allowed; }
        .sites-howto-btn { display: inline-flex; align-items: center; gap: 6px; padding: 11px 18px; background: transparent; color: var(--dark); border: 1.5px solid var(--border); border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: border-color 0.15s, background 0.15s; }
        .sites-howto-btn:hover { border-color: var(--accent); background: var(--highlight); }

        /* SITES GRID */
        .sites-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .site-card { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 16px; padding: 24px; cursor: pointer; transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s, background 0.2s; }
        .site-card:hover { border-color: var(--accent); transform: translateY(-3px); box-shadow: 0 12px 36px rgba(30,58,47,0.09); background: #fff; }
        .site-card.selected { border-color: var(--dark); box-shadow: 0 12px 36px rgba(30,58,47,0.12); }
        .site-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
        .site-card-icon { width: 40px; height: 40px; border-radius: 10px; background: var(--highlight); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; color: var(--accent); }
        .site-card-badge { font-size: 0.7rem; font-weight: 600; padding: 4px 10px; border-radius: 100px; }
        .site-card-domain { font-family: 'Fraunces', serif; font-size: 1.05rem; font-weight: 700; color: var(--dark); margin-bottom: 4px; letter-spacing: -0.02em; word-break: break-all; }
        .site-card-plan { font-size: 0.78rem; font-weight: 300; color: var(--muted); margin-bottom: 16px; }
        .site-card-divider { height: 1px; background: var(--border); margin-bottom: 16px; }
        .site-card-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .site-meta-item { display: flex; align-items: center; gap: 7px; }
        .site-meta-icon { color: var(--muted); flex-shrink: 0; }
        .site-meta-label { font-size: 0.72rem; font-weight: 300; color: var(--muted); display: block; }
        .site-meta-value { font-size: 0.82rem; font-weight: 500; color: var(--dark); display: block; }
        .site-card-actions { display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
        .site-action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.8rem; font-weight: 500; cursor: pointer; transition: background 0.15s, border-color 0.15s; border: 1.5px solid var(--border); background: transparent; color: var(--dark); text-decoration: none; }
        .site-action-btn:hover { background: var(--highlight); border-color: var(--accent); }
        .site-action-btn.primary { background: var(--dark); color: var(--bg); border-color: var(--dark); }
        .site-action-btn.primary:hover { background: var(--mid); border-color: var(--mid); }

        /* BUILDING STATE */
        .site-building { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #1e40af; font-weight: 500; margin-top: 12px; }
        .site-building-dot { width: 8px; height: 8px; border-radius: 50%; background: #3b82f6; animation: pulse-dot 1.5s infinite; }
        @keyframes pulse-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.8); } }

        /* EMPTY */
        .sites-empty { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 16px; padding: 72px 32px; text-align: center; }
        .sites-empty-icon { width: 60px; height: 60px; border-radius: 16px; background: var(--highlight); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: var(--accent); }
        .sites-empty h3 { font-family: 'Fraunces', serif; font-size: 1.3rem; font-weight: 600; color: var(--dark); margin-bottom: 8px; letter-spacing: -0.02em; }
        .sites-empty p { font-size: 0.875rem; font-weight: 300; color: #4a6358; margin-bottom: 24px; max-width: 360px; margin-left: auto; margin-right: auto; }
        .sites-empty-btn { display: inline-flex; align-items: center; gap: 8px; padding: 12px 28px; background: var(--dark); color: var(--bg); border: none; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; text-decoration: none; transition: background 0.15s; }
        .sites-empty-btn:hover:not(:disabled) { background: var(--mid); }
        .sites-empty-btn:disabled { opacity: 0.65; cursor: not-allowed; }

        /* SKELETON */
        .skeleton { background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        @media (max-width: 768px) {
          .sites-grid { grid-template-columns: 1fr; }
          .sites-header { flex-direction: column; align-items: flex-start; }
        }
      `}</style>

      {/* HOW TO MODAL */}
      {showHowTo && <HowToModal onClose={() => setShowHowTo(false)} />}

      {/* HEADER */}
      <div className="sites-header">
        <div className="sites-header-left">
          <p className="sites-header-label">Sites</p>
          <h1>Website <em>Kamu</em></h1>
          <p>Kelola semua website yang sedang di-host di Hoster.i.</p>
        </div>
        <div className="sites-header-actions">
          <button className="sites-howto-btn" onClick={() => setShowHowTo(true)}>
            <HelpCircle size={15} /> Cara Deploy
          </button>
          {canAddSite ? (
            <button className="sites-add-btn" onClick={handleAddSite} disabled={adding}>
              <Plus size={15} /> {adding ? 'Menyiapkan...' : 'Tambah Site'}
            </button>
          ) : subscription ? (
            <div style={{
              background: 'var(--highlight)', border: '1px solid var(--muted)',
              borderRadius: 10, padding: '10px 16px', fontSize: '0.82rem', color: 'var(--mid)'
            }}>
              ✓ Paket {subscription.plan?.name} — {activeSiteCount}/{maxSites} site
            </div>
          ) : (
            <Link href="/dashboard/billing" className="sites-add-btn">
              <Plus size={15} /> Pilih Paket
            </Link>
          )}
        </div>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="sites-grid">
          {[1, 2].map(i => (
            <div key={i} style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10 }} />
                <div className="skeleton" style={{ width: 70, height: 24, borderRadius: 100 }} />
              </div>
              <div className="skeleton" style={{ height: 20, width: '70%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 1, marginBottom: 16 }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="skeleton" style={{ height: 36 }} />
                <div className="skeleton" style={{ height: 36 }} />
              </div>
            </div>
          ))}
        </div>
      ) : sites.length === 0 ? (
        <div className="sites-empty">
          <div className="sites-empty-icon"><Globe size={28} /></div>
          <h3>Belum ada website</h3>
          {canAddSite ? (
            <>
              <p>Paket kamu aktif. Klik tombol di bawah untuk membuat website pertama kamu!</p>
              <button className="sites-empty-btn" onClick={handleAddSite} disabled={adding}>
                <Plus size={16} /> {adding ? 'Menyiapkan...' : 'Buat Website'}
              </button>
            </>
          ) : (
            <>
              <p>Kamu belum punya website yang di-host. Pilih paket hosting untuk mulai deploy project kamu!</p>
              <Link href="/dashboard/billing" className="sites-empty-btn">
                <Plus size={16} /> Pilih Paket Hosting
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="sites-grid">
          {sites.map((site) => (
            <div
              key={site.id}
              className={`site-card ${selected?.id === site.id ? 'selected' : ''}`}
              onClick={() => setSelected(selected?.id === site.id ? null : site)}
            >
              <div className="site-card-top">
                <div className="site-card-icon"><Globe size={18} /></div>
                <span
                  className="site-card-badge"
                  style={Object.fromEntries(
                    (statusStyle[site.status] || '').split(';').filter(Boolean).map(s => s.split(':').map(x => x.trim()))
                  ) as any}
                >
                  {statusLabel[site.status] ?? site.status}
                </span>
              </div>

              <div className="site-card-domain">{getDomain(site) ?? '—'}</div>
              <div className="site-card-plan">Paket {site.subscription?.plan?.name ?? '—'}</div>

              {site.status === 'building' && (
                <div className="site-building">
                  <div className="site-building-dot" />
                  Website sedang disiapkan, mohon tunggu...
                </div>
              )}

              {site.status === 'failed' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: '#991b1b', marginTop: 8 }}>
                  <AlertCircle size={14} /> Gagal dibuat — hubungi support
                </div>
              )}

              <div className="site-card-divider" />

              <div className="site-card-meta">
                <div className="site-meta-item">
                  <Database size={13} className="site-meta-icon" />
                  <div>
                    <span className="site-meta-label">Database</span>
                    <span className="site-meta-value">{site.db_name ?? '—'}</span>
                  </div>
                </div>
                <div className="site-meta-item">
                  <HardDrive size={13} className="site-meta-icon" />
                  <div>
                    <span className="site-meta-label">Storage</span>
                    <span className="site-meta-value">{site.storage_used_mb} MB</span>
                  </div>
                </div>
                <div className="site-meta-item">
                  <Clock size={13} className="site-meta-icon" />
                  <div>
                    <span className="site-meta-label">Dibuat</span>
                    <span className="site-meta-value">
                      {new Date(site.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div className="site-meta-item">
                  <Globe size={13} className="site-meta-icon" />
                  <div>
                    <span className="site-meta-label">Subdomain</span>
                    <span className="site-meta-value">{site.subdomain ?? 'custom'}</span>
                  </div>
                </div>
              </div>

              {site.status === 'active' && getDomain(site) && (
                <div className="site-card-actions">
                  <a href={`https://${getDomain(site)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-action-btn primary"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  >
                    <ExternalLink size={13} /> Buka Site
                  </a>
                  <Link
                    href={`/dashboard/files/${site.id}`}
                    className="site-action-btn"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  >
                    <FolderOpen size={13} /> File Manager
                  </Link>
                  <Link
                    href="/dashboard/billing"
                    className="site-action-btn"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  >
                    Perpanjang
                  </Link>
                  <button
                    className="site-action-btn"
                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); setShowDb(site); setShowDbPass(false); }}
                  >
                    Database
                  </button>
                  <button
                    className="site-action-btn"
                    style={{ color: '#dc2626', borderColor: 'rgba(220,38,38,0.3)' }}
                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleDeleteSite(site); }}
                    disabled={deletingSite === site.id}
                  >
                    {deletingSite === site.id ? 'Menghapus...' : 'Hapus'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* DB MODAL */}
      {showDb && (
        <>
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 999 }} onClick={() => setShowDb(null)} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 20, padding: '32px 36px', zIndex: 1000, width: '100%', maxWidth: 440 }}>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.3rem', fontWeight: 700, color: 'var(--dark)', marginBottom: 20 }}>Info Database</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[['Nama DB', showDb.db_name], ['Username', showDb.db_user], ['Password', showDb.db_password]].map(([label, val]) => (
                <div key={label as string} style={{ background: 'var(--bg)', borderRadius: 10, padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--dark)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{label === 'Password' && !showDbPass ? '••••••••••••' : val || '—'}</span>
                    {label === 'Password' && <button onClick={() => setShowDbPass(p => !p)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>{showDbPass ? 'Sembunyikan' : 'Tampilkan'}</button>}
                    <button onClick={() => { navigator.clipboard.writeText(val || ''); toast.success(`${label} disalin!`); }} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--muted)' }}>Salin</button>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 16 }}>Host: mysql_shared · Port: 3306 (dari dalam container)</p>
            <button onClick={() => setShowDb(null)} style={{ marginTop: 20, width: '100%', padding: '11px', background: 'var(--dark)', color: 'var(--bg)', border: 'none', borderRadius: 100, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>Tutup</button>
          </div>
        </>
      )}
    </div>
  );
}
