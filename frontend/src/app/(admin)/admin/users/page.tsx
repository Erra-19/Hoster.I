'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [suspending, setSuspending] = useState<number | null>(null);

  const fetchUsers = async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users?page=${p}`);
      setUsers(res.data.data || []);
      setMeta(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(page); }, [page]);

  const handleSuspendSite = async (siteId: number, currentStatus: string) => {
    setSuspending(siteId);
    try {
      const endpoint = currentStatus === 'suspended'
        ? `/admin/sites/${siteId}/activate`
        : `/admin/sites/${siteId}/suspend`;
      await api.post(endpoint);
      toast.success(currentStatus === 'suspended' ? 'Site diaktifkan!' : 'Site disuspend!');
      fetchUsers(page);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal');
    } finally {
      setSuspending(null);
    }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="ausers">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .ausers { display: flex; flex-direction: column; gap: 28px; }
        .ausers-header { border-bottom: 1.5px solid var(--border); padding-bottom: 20px; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .ausers-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
        .ausers-title { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; letter-spacing: -0.03em; color: var(--dark); }
        .ausers-title em { font-style: italic; color: var(--accent); }

        .ausers-search { position: relative; }
        .ausers-search svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--muted); width: 14px; height: 14px; }
        .ausers-search input { padding: 9px 14px 9px 34px; border: 1.5px solid var(--border); border-radius: 100px; background: var(--card-bg); font-family: 'DM Sans', sans-serif; font-size: 0.85rem; color: var(--dark); outline: none; width: 240px; transition: border-color 0.2s; }
        .ausers-search input:focus { border-color: var(--accent); }
        .ausers-search input::placeholder { color: var(--muted); }

        .ausers-list { display: flex; flex-direction: column; gap: 1.5px; background: var(--border); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .auser-card { background: var(--card-bg); padding: 16px 20px; transition: background 0.15s; }
        .auser-card:hover { background: var(--highlight); }
        .auser-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .auser-info { display: flex; align-items: center; gap: 12px; }
        .auser-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--dark); display: flex; align-items: center; justify-content: center; font-family: 'Fraunces', serif; font-size: 0.85rem; font-weight: 700; color: var(--bg); flex-shrink: 0; }
        .auser-name { font-size: 0.9rem; font-weight: 600; color: var(--dark); margin-bottom: 1px; display: flex; align-items: center; gap: 6px; }
        .auser-email { font-size: 0.75rem; color: var(--muted); font-weight: 300; }
        .auser-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .abadge { font-size: 0.68rem; font-weight: 700; padding: 3px 9px; border-radius: 100px; }
        .anim-badge { background: #dcfce7; color: #166534; font-size: 0.65rem; font-weight: 600; padding: 2px 7px; border-radius: 100px; }
        .auser-plan { font-size: 0.75rem; color: var(--muted); font-weight: 300; }

        .auser-sites { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border); }
        .auser-site-row { display: flex; align-items: center; justify-content: space-between; }
        .auser-site-domain { font-size: 0.82rem; font-weight: 500; color: var(--dark); }
        .auser-site-right { display: flex; align-items: center; gap: 10px; }
        .auser-site-status { font-size: 0.65rem; font-weight: 700; padding: 2px 8px; border-radius: 100px; }
        .asite-action-btn { padding: 5px 12px; border-radius: 100px; border: 1.5px solid var(--border); background: transparent; font-family: 'DM Sans', sans-serif; font-size: 0.72rem; font-weight: 600; cursor: pointer; transition: all 0.15s; color: var(--dark); }
        .asite-action-btn:hover { border-color: var(--accent); background: var(--highlight); }
        .asite-action-btn.suspend { border-color: #fecaca; color: #dc2626; }
        .asite-action-btn.suspend:hover { background: #fee2e2; border-color: #dc2626; }
        .asite-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .ausers-empty { padding: 40px; text-align: center; color: var(--muted); font-size: 0.875rem; background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 14px; }

        .apag { display: flex; align-items: center; justify-content: space-between; }
        .apag-info { font-size: 0.82rem; color: var(--muted); font-weight: 300; }
        .apag-btns { display: flex; gap: 8px; }
        .apag-btn { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border: 1.5px solid var(--border); border-radius: 100px; background: var(--card-bg); color: var(--dark); font-size: 0.82rem; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .apag-btn:hover:not(:disabled) { border-color: var(--accent); background: var(--highlight); }
        .apag-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .skeleton { background: linear-gradient(90deg,#e0e0e0 25%,#f0f0f0 50%,#e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 10px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>

      <div className="ausers-header">
        <div>
          <p className="ausers-label">Admin</p>
          <h1 className="ausers-title">Semua <em>Users</em></h1>
        </div>
        <div className="ausers-search">
          <Search />
          <input placeholder="Cari nama atau email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="ausers-empty">Tidak ada user ditemukan.</div>
      ) : (
        <div className="ausers-list">
          {filtered.map((user: any) => (
            <div key={user.id} className="auser-card">
              <div className="auser-top">
                <div className="auser-info">
                  <div className="auser-avatar">{user.name.charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="auser-name">
                      {user.name}
                      {user.nim && <span className="anim-badge">NIM UBSI</span>}
                    </div>
                    <div className="auser-email">{user.email}</div>
                  </div>
                </div>
                <div className="auser-meta">
                  {user.active_subscription ? (
                    <span className="abadge" style={{background:'#dbeafe',color:'#1e40af'}}>
                      {user.active_subscription.plan?.name}
                    </span>
                  ) : (
                    <span className="abadge" style={{background:'#f3f4f6',color:'#6b7280'}}>Tidak berlangganan</span>
                  )}
                  <span className="auser-plan">
                    {user.hosted_sites?.length ?? 0} site
                  </span>
                </div>
              </div>

              {user.hosted_sites?.length > 0 && (
                <div className="auser-sites">
                  {user.hosted_sites.map((site: any) => (
                    <div key={site.id} className="auser-site-row">
                      <span className="auser-site-domain">{site.domain}</span>
                      <div className="auser-site-right">
                        <span
                          className="auser-site-status"
                          style={site.status === 'active'
                            ? {background:'#dcfce7',color:'#166534'}
                            : site.status === 'suspended'
                            ? {background:'#fee2e2',color:'#991b1b'}
                            : {background:'#fef9c3',color:'#854d0e'}}
                        >
                          {site.status}
                        </span>
                        <button
                          className={`asite-action-btn ${site.status === 'active' ? 'suspend' : ''}`}
                          disabled={suspending === site.id}
                          onClick={() => handleSuspendSite(site.id, site.status)}
                        >
                          {suspending === site.id ? '...' : site.status === 'suspended' ? 'Aktifkan' : 'Suspend'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {meta && (
        <div className="apag">
          <span className="apag-info">Halaman {meta.current_page} dari {meta.last_page} · {meta.total} users</span>
          <div className="apag-btns">
            <button className="apag-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft size={14} /> Sebelumnya
            </button>
            <button className="apag-btn" disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}>
              Berikutnya <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}