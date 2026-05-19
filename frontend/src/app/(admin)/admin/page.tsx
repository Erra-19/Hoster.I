'use client';

import { useEffect, useState } from 'react';
import { Users, Globe, CreditCard, TrendingUp, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

function formatRupiah(num: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
}

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState<number | null>(null);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/orders/pending');
      setPendingPayments(res.data || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, ordersRes, sitesRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/orders'),
          api.get('/admin/sites'),
        ]);
        const orders = ordersRes.data.data || [];
        const users = usersRes.data.data || [];
        const sites = sitesRes.data.data || [];

        const totalRevenue = orders.filter((o: any) => o.status === 'paid').reduce((s: number, o: any) => s + o.final_amount, 0);
        const pendingOrders = orders.filter((o: any) => ['pending','waiting_confirmation','confirmed'].includes(o.status)).length;
        const nimDiscountUsers = users.filter((u: any) => u.nim).length;
        const activeSites = sites.filter((s: any) => s.status === 'active').length;

        setStats({ totalUsers: users.length, totalOrders: orders.length, totalRevenue, pendingOrders, nimDiscountUsers, activeSites, totalSites: sites.length });
        setRecentOrders(orders.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    fetchPending();
  }, []);

  const handleConfirm = async (orderId: number) => {
    setConfirming(orderId);
    try {
      const res = await api.post(`/admin/orders/${orderId}/confirm`);
      toast.success(`Pembayaran dikonfirmasi! Kode: ${res.data.activation_code}`);
      fetchPending();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal konfirmasi');
    } finally {
      setConfirming(null);
    }
  };

  const orderStatusStyle: Record<string, string> = {
    paid: 'background:#dcfce7;color:#166534',
    pending: 'background:#fef9c3;color:#854d0e',
    failed: 'background:#fee2e2;color:#991b1b',
    expired: 'background:#f3f4f6;color:#374151',
  };
  const orderStatusLabel: Record<string, string> = {
    paid: 'Lunas', pending: 'Pending', failed: 'Gagal', expired: 'Kadaluarsa',
  };

  return (
    <div className="aoverview">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .aoverview { display: flex; flex-direction: column; gap: 36px; }
        .aoverview-header { border-bottom: 1.5px solid var(--border); padding-bottom: 24px; }
        .aoverview-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
        .aoverview-title { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; letter-spacing: -0.03em; color: var(--dark); }
        .aoverview-title em { font-style: italic; color: var(--accent); }
        .aoverview-sub { font-size: 0.875rem; font-weight: 300; color: #4a6358; margin-top: 4px; }

        .astats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border: 1.5px solid var(--border); border-radius: 16px; overflow: hidden; }
        .astat { background: var(--card-bg); padding: 24px 28px; border-right: 1.5px solid var(--border); }
        .astat:last-child { border-right: none; }
        .astat-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; display: flex; align-items: center; gap: 7px; }
        .astat-label svg { width: 13px; height: 13px; }
        .astat-value { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; color: var(--dark); line-height: 1; margin-bottom: 4px; }
        .astat-sub { font-size: 0.75rem; font-weight: 300; color: #4a6358; }

        .arow { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }

        .acard { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .acard-header { padding: 20px 24px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
        .acard-title { font-family: 'Fraunces', serif; font-size: 1rem; font-weight: 600; color: var(--dark); }
        .acard-link { font-size: 0.78rem; color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }

        .aorder-row { padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); transition: background 0.15s; }
        .aorder-row:last-child { border-bottom: none; }
        .aorder-row:hover { background: var(--highlight); }
        .aorder-user { font-size: 0.85rem; font-weight: 600; color: var(--dark); margin-bottom: 2px; }
        .aorder-plan { font-size: 0.75rem; color: var(--muted); font-weight: 300; }
        .aorder-right { text-align: right; }
        .aorder-amount { font-size: 0.85rem; font-weight: 600; color: var(--dark); margin-bottom: 4px; }
        .abadge { font-size: 0.68rem; font-weight: 600; padding: 3px 8px; border-radius: 100px; }

        .apending { background: var(--card-bg); border: 1.5px solid #f59e0b; border-radius: 14px; overflow: hidden; }
        .apending-header { padding: 18px 24px 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: #fffbeb; }
        .apending-title { font-family: 'Fraunces', serif; font-size: 1rem; font-weight: 600; color: #92400e; display: flex; align-items: center; gap: 8px; }
        .apending-badge { background: #f59e0b; color: #fff; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 100px; }
        .apending-row { padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); }
        .apending-row:last-child { border-bottom: none; }
        .apending-user { font-size: 0.875rem; font-weight: 600; color: var(--dark); }
        .apending-meta { font-size: 0.75rem; color: var(--muted); font-weight: 300; margin-top: 2px; }
        .apending-right { display: flex; align-items: center; gap: 12px; }
        .apending-amount { font-size: 0.875rem; font-weight: 700; color: var(--dark); }
        .apending-btn { padding: 7px 16px; background: var(--dark); color: var(--bg); border: none; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: background 0.2s; display: flex; align-items: center; gap: 6px; }
        .apending-btn:hover:not(:disabled) { background: var(--mid); }
        .apending-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .anim-stats { display: flex; flex-direction: column; gap: 0; }
        .anim-row { padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); }
        .anim-row:last-child { border-bottom: none; }
        .anim-stat-item { text-align: center; }
        .anim-stat-num { font-family: 'Fraunces', serif; font-size: 1.5rem; font-weight: 700; color: var(--dark); }
        .anim-stat-lbl { font-size: 0.72rem; color: var(--muted); font-weight: 400; margin-top: 2px; }

        .skeleton { background: linear-gradient(90deg,#e0e0e0 25%,#f0f0f0 50%,#e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 10px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        @media (max-width: 900px) {
          .astats { grid-template-columns: repeat(2, 1fr); }
          .astat:nth-child(2) { border-right: none; }
          .arow { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="aoverview-header">
        <p className="aoverview-label">Admin Panel</p>
        <h1 className="aoverview-title">Overview <em>Hoster.i</em></h1>
        <p className="aoverview-sub">Ringkasan aktivitas platform hari ini.</p>
      </div>

      {loading ? (
        <div className="astats">
          {[1,2,3,4].map(i => <div key={i} className="astat"><div className="skeleton" style={{height:80}} /></div>)}
        </div>
      ) : (
        <div className="astats">
          <div className="astat">
            <div className="astat-label"><Users size={13} /> Total Users</div>
            <div className="astat-value">{stats?.totalUsers ?? 0}</div>
            <div className="astat-sub">{stats?.nimDiscountUsers} pakai diskon NIM</div>
          </div>
          <div className="astat">
            <div className="astat-label"><CreditCard size={13} /> Total Orders</div>
            <div className="astat-value">{stats?.totalOrders ?? 0}</div>
            <div className="astat-sub">{stats?.pendingOrders} pending pembayaran</div>
          </div>
          <div className="astat">
            <div className="astat-label"><TrendingUp size={13} /> Revenue</div>
            <div className="astat-value" style={{fontSize:'1.3rem'}}>{formatRupiah(stats?.totalRevenue ?? 0)}</div>
            <div className="astat-sub">Dari orders lunas</div>
          </div>
          <div className="astat">
            <div className="astat-label"><Globe size={13} /> Sites</div>
            <div className="astat-value">{stats?.totalSites ?? 0}</div>
            <div className="astat-sub">{stats?.activeSites} aktif berjalan</div>
          </div>
        </div>
      )}

      {/* PENDING PAYMENTS */}
      {pendingPayments.length > 0 && (
        <div className="apending">
          <div className="apending-header">
            <span className="apending-title">
              <Clock size={16} /> Menunggu Konfirmasi Pembayaran
            </span>
            <span className="apending-badge">{pendingPayments.length}</span>
          </div>
          {pendingPayments.map((order: any) => (
            <div key={order.id} className="apending-row">
              <div>
                <div className="apending-user">{order.user?.name} <span style={{fontSize:'0.72rem',color:'var(--muted)'}}>#{order.user?.email}</span></div>
                <div className="apending-meta">
                  Paket {order.plan?.name} · Notif: {order.payment_notified_at ? new Date(order.payment_notified_at).toLocaleDateString('id-ID', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : '—'}
                </div>
              </div>
              <div className="apending-right">
                <div className="apending-amount">{new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',minimumFractionDigits:0}).format(order.final_amount)}</div>
                <button
                  className="apending-btn"
                  disabled={confirming === order.id}
                  onClick={() => handleConfirm(order.id)}
                >
                  {confirming === order.id ? <><Loader2 size={13} className="animate-spin" /> Memproses...</> : <><CheckCircle size={13} /> Konfirmasi</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="arow">
        <div className="acard">
          <div className="acard-header">
            <span className="acard-title">Order Terbaru</span>
            <a href="/admin/orders" className="acard-link">Lihat semua →</a>
          </div>
          {loading ? (
            <div style={{padding:'16px 24px', display:'flex', flexDirection:'column', gap:8}}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{height:44}} />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <div style={{padding:'32px 24px', textAlign:'center', color:'var(--muted)', fontSize:'0.85rem'}}>Belum ada order.</div>
          ) : (
            recentOrders.map((order: any) => (
              <div key={order.id} className="aorder-row">
                <div>
                  <div className="aorder-user">{order.user?.name ?? '—'}</div>
                  <div className="aorder-plan">Paket {order.plan?.name} · {new Date(order.created_at).toLocaleDateString('id-ID')}</div>
                </div>
                <div className="aorder-right">
                  <div className="aorder-amount">{formatRupiah(order.final_amount)}</div>
                  <span className="abadge" style={orderStatusStyle[order.status] ? Object.fromEntries(orderStatusStyle[order.status].split(';').map((s:string) => s.split(':'))) as any : {}}>
                    {orderStatusLabel[order.status] ?? order.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="acard">
          <div className="acard-header">
            <span className="acard-title">Statistik Platform</span>
          </div>
          {loading ? (
            <div style={{padding:'16px 24px'}}><div className="skeleton" style={{height:160}} /></div>
          ) : (
            <div className="anim-stats">
              <div className="anim-row">
                <div className="anim-stat-item">
                  <div className="anim-stat-num">{stats?.totalUsers}</div>
                  <div className="anim-stat-lbl">Total Users</div>
                </div>
                <div className="anim-stat-item">
                  <div className="anim-stat-num">{stats?.nimDiscountUsers}</div>
                  <div className="anim-stat-lbl">Pakai NIM UBSI</div>
                </div>
                <div className="anim-stat-item">
                  <div className="anim-stat-num">{stats?.totalUsers - stats?.nimDiscountUsers}</div>
                  <div className="anim-stat-lbl">Tanpa NIM</div>
                </div>
              </div>
              <div className="anim-row">
                <div className="anim-stat-item">
                  <div className="anim-stat-num">{stats?.activeSites}</div>
                  <div className="anim-stat-lbl">Sites Aktif</div>
                </div>
                <div className="anim-stat-item">
                  <div className="anim-stat-num">{stats?.totalSites - stats?.activeSites}</div>
                  <div className="anim-stat-lbl">Sites Suspend</div>
                </div>
                <div className="anim-stat-item">
                  <div className="anim-stat-num">{stats?.pendingOrders}</div>
                  <div className="anim-stat-lbl">Pending Orders</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}