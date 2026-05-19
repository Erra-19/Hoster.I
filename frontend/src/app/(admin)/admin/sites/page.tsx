'use client';

import { useEffect, useState } from 'react';
import { Globe, Search, CheckCircle, XCircle, Pause, Trash2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

const statusLabel: Record<string, string> = {
  active: 'Aktif', pending: 'Pending', building: 'Building',
  suspended: 'Suspend', failed: 'Gagal',
};
const statusStyle: Record<string, string> = {
  active: 'background:#dcfce7;color:#166534',
  pending: 'background:#fef9c3;color:#854d0e',
  building: 'background:#dbeafe;color:#1e40af',
  suspended: 'background:#fee2e2;color:#991b1b',
  failed: 'background:#f3f4f6;color:#374151',
};

export default function AdminSitesPage() {
  const [sites, setSites] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchSites();
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(sites.filter(s =>
      s.subdomain?.toLowerCase().includes(q) ||
      s.custom_domain?.toLowerCase().includes(q) ||
      s.user?.name?.toLowerCase().includes(q) ||
      s.user?.email?.toLowerCase().includes(q)
    ));
  }, [search, sites]);

  const fetchSites = async () => {
    try {
      const res = await api.get('/admin/sites');
      setSites(res.data.data || res.data);
      setFiltered(res.data.data || res.data);
    } catch {
      toast.error('Gagal memuat data sites');
    } finally {
      setLoading(false);
    }
  };

  const handleSuspend = async (site: any) => {
    setActionLoading(site.id);
    try {
      await api.post(`/admin/sites/${site.id}/suspend`);
      toast.success(`Site ${site.subdomain} berhasil disuspend`);
      fetchSites();
    } catch {
      toast.error('Gagal suspend site');
    } finally {
      setActionLoading(null);
    }
  };

  const handleActivate = async (site: any) => {
    setActionLoading(site.id);
    try {
      await api.post(`/admin/sites/${site.id}/activate`);
      toast.success(`Site ${site.subdomain} berhasil diaktifkan`);
      fetchSites();
    } catch {
      toast.error('Gagal mengaktifkan site');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (site: any) => {
    if (!confirm(`Hapus site ${site.subdomain}? Tindakan ini tidak bisa dibatalkan.`)) return;
    setActionLoading(site.id);
    try {
      await api.delete(`/admin/sites/${site.id}`);
      toast.success('Site berhasil dihapus');
      fetchSites();
    } catch {
      toast.error('Gagal menghapus site');
    } finally {
      setActionLoading(null);
    }
  };

  const getDomain = (site: any) => site.custom_domain ?? `${site.subdomain}.erri.online`;

  return (
    <div className="asites">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .asites { display: flex; flex-direction: column; gap: 28px; }
        .asites-header { border-bottom: 1.5px solid var(--border); padding-bottom: 24px; display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
        .asites-title { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; letter-spacing: -0.03em; color: var(--dark); }
        .asites-title em { font-style: italic; color: var(--accent); }
        .asites-sub { font-size: 0.875rem; font-weight: 300; color: #4a6358; margin-top: 4px; }
        .asites-search { display: flex; align-items: center; gap: 10px; background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 10px; padding: 9px 14px; min-width: 260px; transition: border-color 0.15s; }
        .asites-search:focus-within { border-color: var(--accent); }
        .asites-search svg { color: var(--muted); flex-shrink: 0; }
        .asites-search input { border: none; background: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; color: var(--dark); width: 100%; }
        .asites-search input::placeholder { color: var(--muted); }
        .asites-count { font-size: 0.78rem; color: var(--muted); font-weight: 300; }

        /* TABLE */
        .asites-table { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .asites-thead { display: grid; grid-template-columns: 2fr 1.5fr 1fr 1fr 140px; padding: 12px 20px; background: var(--dark); gap: 12px; }
        .asites-th { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(244,243,238,0.6); }
        .asites-row { display: grid; grid-template-columns: 2fr 1.5fr 1fr 1fr 140px; padding: 16px 20px; border-bottom: 1px solid var(--border); gap: 12px; align-items: center; transition: background 0.15s; }
        .asites-row:last-child { border-bottom: none; }
        .asites-row:hover { background: var(--highlight); }
        .asites-domain { font-size: 0.875rem; font-weight: 600; color: var(--dark); margin-bottom: 2px; display: flex; align-items: center; gap: 6px; }
        .asites-domain a { color: var(--accent); transition: color 0.15s; }
        .asites-domain a:hover { color: var(--dark); }
        .asites-owner { font-size: 0.78rem; color: var(--muted); font-weight: 300; }
        .asites-user-name { font-size: 0.85rem; font-weight: 500; color: var(--dark); margin-bottom: 1px; }
        .asites-user-email { font-size: 0.75rem; color: var(--muted); font-weight: 300; }
        .asites-badge { font-size: 0.68rem; font-weight: 600; padding: 3px 9px; border-radius: 100px; }
        .asites-actions { display: flex; align-items: center; gap: 6px; }
        .asites-action-btn { width: 30px; height: 30px; border-radius: 7px; border: 1.5px solid var(--border); background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--muted); transition: background 0.15s, border-color 0.15s, color 0.15s; flex-shrink: 0; }
        .asites-action-btn:hover { background: var(--highlight); border-color: var(--accent); color: var(--dark); }
        .asites-action-btn.danger:hover { background: #fee2e2; border-color: #dc2626; color: #dc2626; }
        .asites-action-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .asites-action-btn.success:hover { background: #dcfce7; border-color: #16a34a; color: #16a34a; }

        .asites-empty { padding: 56px 24px; text-align: center; color: var(--muted); font-size: 0.875rem; font-weight: 300; }

        .skeleton { background: linear-gradient(90deg,#e0e0e0 25%,#f0f0f0 50%,#e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        @media (max-width: 900px) {
          .asites-thead { display: none; }
          .asites-row { grid-template-columns: 1fr; gap: 8px; }
        }
      `}</style>

      <div className="asites-header">
        <div>
          <h1 className="asites-title">Manage <em>Sites</em></h1>
          <p className="asites-sub">Kelola semua website yang di-host di server.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="asites-count">{filtered.length} sites</span>
          <div className="asites-search">
            <Search size={15} />
            <input
              placeholder="Cari domain atau user..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="asites-table">
        <div className="asites-thead">
          <span className="asites-th">Domain</span>
          <span className="asites-th">User</span>
          <span className="asites-th">Paket</span>
          <span className="asites-th">Status</span>
          <span className="asites-th">Aksi</span>
        </div>

        {loading ? (
          [1,2,3,4,5].map(i => (
            <div key={i} className="asites-row">
              <div className="skeleton" style={{ height: 40 }} />
              <div className="skeleton" style={{ height: 40 }} />
              <div className="skeleton" style={{ height: 24 }} />
              <div className="skeleton" style={{ height: 24, width: 70 }} />
              <div className="skeleton" style={{ height: 30, width: 110 }} />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="asites-empty">
            <Globe size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
            {search ? 'Tidak ada site yang cocok dengan pencarian.' : 'Belum ada site yang di-host.'}
          </div>
        ) : filtered.map((site: any) => (
          <div key={site.id} className="asites-row">
            <div>
              <div className="asites-domain">
                <Globe size={13} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                {getDomain(site)}
                {site.status === 'active' && (
                  <a href={`https://${getDomain(site)}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <div className="asites-owner">{site.db_name ?? '—'}</div>
            </div>
            <div>
              <div className="asites-user-name">{site.user?.name ?? '—'}</div>
              <div className="asites-user-email">{site.user?.email ?? '—'}</div>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#4a6358' }}>
              {site.subscription?.plan?.name ?? '—'}
            </div>
            <div>
              <span
                className="asites-badge"
                style={Object.fromEntries((statusStyle[site.status] || '').split(';').filter(Boolean).map(s => s.split(':').map(x => x.trim()))) as any}
              >
                {statusLabel[site.status] ?? site.status}
              </span>
            </div>
            <div className="asites-actions">
              {site.status === 'active' ? (
                <button
                  className="asites-action-btn"
                  title="Suspend"
                  disabled={actionLoading === site.id}
                  onClick={() => handleSuspend(site)}
                >
                  <Pause size={13} />
                </button>
              ) : site.status === 'suspended' ? (
                <button
                  className="asites-action-btn success"
                  title="Aktifkan"
                  disabled={actionLoading === site.id}
                  onClick={() => handleActivate(site)}
                >
                  <CheckCircle size={13} />
                </button>
              ) : null}
              <button
                className="asites-action-btn danger"
                title="Hapus"
                disabled={actionLoading === site.id}
                onClick={() => handleDelete(site)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}