'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
}

const statusStyle: Record<string, string> = {
  paid: 'background:#dcfce7;color:#166534',
  pending: 'background:#fef9c3;color:#854d0e',
  waiting_confirmation: 'background:#fef3c7;color:#92400e',
  confirmed: 'background:#dbeafe;color:#1e40af',
  failed: 'background:#fee2e2;color:#991b1b',
  expired: 'background:#f3f4f6;color:#374151',
};
const statusLabel: Record<string, string> = {
  paid: 'Lunas', pending: 'Pending', waiting_confirmation: 'Menunggu Konfirmasi',
  confirmed: 'Dikonfirmasi', failed: 'Gagal', expired: 'Kadaluarsa',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>(null);
  const [filter, setFilter] = useState('all');
  const [confirming, setConfirming] = useState<number | null>(null);

  const fetchOrders = async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/orders?page=${p}`);
      setOrders(res.data.data || []);
      setMeta(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(page); }, [page]);

  const handleConfirm = async (orderId: number) => {
    setConfirming(orderId);
    try {
      const res = await api.post(`/admin/orders/${orderId}/confirm`);
      toast.success(`Dikonfirmasi! Kode aktivasi: ${res.data.activation_code}`);
      fetchOrders(page);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal konfirmasi');
    } finally {
      setConfirming(null);
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="aorders">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .aorders { display: flex; flex-direction: column; gap: 28px; }
        .aorders-header { border-bottom: 1.5px solid var(--border); padding-bottom: 20px; }
        .aorders-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
        .aorders-title { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; letter-spacing: -0.03em; color: var(--dark); }
        .aorders-title em { font-style: italic; color: var(--accent); }

        .aorders-filters { display: flex; gap: 8px; flex-wrap: wrap; }
        .aorders-filter-btn {
          padding: 7px 16px; border-radius: 100px;
          border: 1.5px solid var(--border);
          background: var(--card-bg); color: #4a6358;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem; font-weight: 500; cursor: pointer;
          transition: all 0.15s;
        }
        .aorders-filter-btn.active { background: var(--dark); color: var(--bg); border-color: var(--dark); }
        .aorders-filter-btn:hover:not(.active) { border-color: var(--accent); color: var(--dark); }

        .aorders-table { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .aorders-thead { display: grid; grid-template-columns: 2fr 1.5fr 1fr 1.2fr 1fr 1fr; padding: 12px 20px; background: var(--highlight); border-bottom: 1px solid var(--border); }
        .aorders-th { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
        .aorders-row { display: grid; grid-template-columns: 2fr 1.5fr 1fr 1.2fr 1fr 1fr; padding: 14px 20px; border-bottom: 1px solid var(--border); align-items: center; transition: background 0.15s; }
        .aconfirm-btn { padding: 6px 12px; background: var(--dark); color: var(--bg); border: none; border-radius: 7px; font-family: 'DM Sans', sans-serif; font-size: 0.75rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 5px; transition: background 0.15s; }
        .aconfirm-btn:hover:not(:disabled) { background: var(--mid); }
        .aconfirm-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .aorders-row:last-child { border-bottom: none; }
        .aorders-row:hover { background: var(--highlight); }
        .aorders-user-name { font-size: 0.875rem; font-weight: 600; color: var(--dark); }
        .aorders-user-email { font-size: 0.72rem; color: var(--muted); font-weight: 300; }
        .aorders-plan { font-size: 0.85rem; color: var(--dark); font-weight: 500; }
        .aorders-amount { font-size: 0.875rem; font-weight: 600; color: var(--dark); }
        .aorders-date { font-size: 0.78rem; color: var(--muted); font-weight: 300; }
        .abadge { font-size: 0.68rem; font-weight: 700; padding: 3px 9px; border-radius: 100px; }
        .aorders-link { display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--accent); text-decoration: underline; text-underline-offset: 2px; cursor: pointer; background: none; border: none; font-family: 'DM Sans', sans-serif; }
        .anim-tag { font-size: 0.65rem; background: #dcfce7; color: #166534; padding: 1px 6px; border-radius: 100px; font-weight: 600; margin-left: 4px; }

        .aorders-pagination { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; }
        .apag-info { font-size: 0.82rem; color: var(--muted); font-weight: 300; }
        .apag-btns { display: flex; gap: 8px; }
        .apag-btn { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border: 1.5px solid var(--border); border-radius: 100px; background: var(--card-bg); color: var(--dark); font-size: 0.82rem; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .apag-btn:hover:not(:disabled) { border-color: var(--accent); background: var(--highlight); }
        .apag-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .skeleton { background: linear-gradient(90deg,#e0e0e0 25%,#f0f0f0 50%,#e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>

      <div className="aorders-header">
        <p className="aorders-label">Admin</p>
        <h1 className="aorders-title">Semua <em>Orders</em></h1>
      </div>

      <div className="aorders-filters">
        {['all', 'waiting_confirmation', 'confirmed', 'paid', 'pending', 'expired', 'failed'].map(f => (
          <button key={f} className={`aorders-filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'Semua' : statusLabel[f] ?? f}
          </button>
        ))}
      </div>

      <div className="aorders-table">
        <div className="aorders-thead">
          <div className="aorders-th">User</div>
          <div className="aorders-th">Paket</div>
          <div className="aorders-th">Total</div>
          <div className="aorders-th">Status</div>
          <div className="aorders-th">Tanggal</div>
          <div className="aorders-th">Aksi</div>
        </div>

        {loading ? (
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 44 }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            Tidak ada order ditemukan.
          </div>
        ) : (
          filtered.map((order: any) => (
            <div key={order.id} className="aorders-row">
              <div>
                <div className="aorders-user-name">
                  {order.user?.name}
                  {order.nim_discount_applied && <span className="anim-tag">NIM -50%</span>}
                </div>
                <div className="aorders-user-email">{order.user?.email}</div>
              </div>
              <div className="aorders-plan">Paket {order.plan?.name}</div>
              <div className="aorders-amount">{formatRupiah(order.final_amount)}</div>
              <div>
                <span className="abadge" style={statusStyle[order.status] ? Object.fromEntries(statusStyle[order.status].split(';').map((s: string) => s.split(':'))) as any : {}}>
                  {statusLabel[order.status] ?? order.status}
                </span>
              </div>
              <div>
                <div className="aorders-date">{new Date(order.created_at).toLocaleDateString('id-ID')}</div>
              </div>
              <div>
                {order.status === 'waiting_confirmation' && (
                  <button
                    className="aconfirm-btn"
                    disabled={confirming === order.id}
                    onClick={() => handleConfirm(order.id)}
                  >
                    {confirming === order.id
                      ? <><Loader2 size={11} className="animate-spin" /> Proses...</>
                      : <><CheckCircle size={11} /> Konfirmasi</>}
                  </button>
                )}
                {order.status === 'confirmed' && order.activation_code && (
                  <span style={{fontSize:'0.72rem',fontWeight:700,fontFamily:'monospace',color:'var(--accent)',letterSpacing:'0.05em'}}>{order.activation_code}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {meta && (
        <div className="aorders-pagination">
          <span className="apag-info">
            Halaman {meta.current_page} dari {meta.last_page} · {meta.total} orders
          </span>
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