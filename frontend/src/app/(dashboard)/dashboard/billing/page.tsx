'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Check, Loader2, CreditCard, Clock, Key } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Plan, Order } from '@/types';
import { useRouter } from 'next/navigation';

export default function BillingPage() {
  const { user } = useAuthStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState<number | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [activationCode, setActivationCode] = useState('');
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, ordersRes] = await Promise.all([
          api.get('/plans'),
          api.get('/orders'),
        ]);
        setPlans(plansRes.data);
        setOrders(ordersRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOrder = async (planId: number) => {
    setOrdering(planId);
    try {
      const res = await api.post('/orders', { plan_id: planId });
      if (res.data.is_free) {
        toast.success('Free trial berhasil diaktifkan! Website sedang disiapkan...');
        setTimeout(() => router.push('/dashboard/sites'), 2000);
      } else {
        toast.success('Invoice berhasil dibuat! Mengarahkan ke halaman pembayaran...');
        router.push(`/dashboard/invoice/${res.data.order.id}`);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat order');
    } finally {
      setOrdering(null);
    }
  };

  const handleActivate = async () => {
    if (activationCode.length !== 10) {
      toast.error('Kode aktivasi harus 10 karakter');
      return;
    }
    setActivating(true);
    try {
      await api.post('/orders/activate', { code: activationCode.toUpperCase() });
      toast.success('Paket berhasil diaktifkan! Website sedang disiapkan...');
      setTimeout(() => router.push('/dashboard/sites'), 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Kode aktivasi tidak valid');
    } finally {
      setActivating(false);
    }
  };

  const confirmedOrders = orders.filter(o => o.status === 'confirmed');

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  const orderStatusLabel: Record<string, string> = {
    paid: 'Lunas', pending: 'Belum Bayar', waiting_confirmation: 'Menunggu Konfirmasi',
    confirmed: 'Dikonfirmasi — Belum Diaktifkan', failed: 'Gagal', expired: 'Kadaluarsa',
  };
  const orderStatusStyle: Record<string, string> = {
    paid: 'background:#dcfce7;color:#166534',
    pending: 'background:#fef9c3;color:#854d0e',
    waiting_confirmation: 'background:#fef3c7;color:#92400e',
    confirmed: 'background:#dbeafe;color:#1e40af',
    failed: 'background:#fee2e2;color:#991b1b',
    expired: 'background:#f3f4f6;color:#374151',
  };

  const router = useRouter();
  
  return (
    <div className="billing-page">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .billing-page { display: flex; flex-direction: column; gap: 40px; }

        /* PAGE HEADER */
        .billing-header { border-bottom: 1.5px solid var(--border); padding-bottom: 32px; }
        .billing-header-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
        .billing-header h1 { font-family: 'Fraunces', serif; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 700; letter-spacing: -0.03em; color: var(--dark); margin-bottom: 6px; }
        .billing-header h1 em { font-style: italic; color: var(--accent); }
        .billing-header p { font-size: 0.9rem; font-weight: 300; color: #4a6358; }

        /* NIM BANNER */
        .billing-nim-banner { background: var(--highlight); border: 1px solid var(--muted); border-radius: 12px; padding: 14px 20px; display: flex; align-items: center; gap: 12px; font-size: 0.875rem; color: var(--mid); font-weight: 500; }

        /* PLANS */
        .billing-plans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .billing-plan-card {
          border: 1.5px solid var(--border); border-radius: 20px;
          padding: 32px 28px; background: var(--card-bg);
          cursor: pointer; position: relative; overflow: hidden;
          transition: border-color 0.25s, transform 0.2s, box-shadow 0.25s, background 0.2s;
        }
        .billing-plan-card:hover { border-color: var(--accent); transform: translateY(-5px); box-shadow: 0 16px 48px rgba(30,58,47,0.1); background: #fff; }
        .billing-plan-card.featured { border-color: var(--dark); background: var(--dark); color: var(--bg); }
        .billing-plan-card.featured:hover { border-color: var(--accent); background: var(--mid); box-shadow: 0 16px 48px rgba(30,58,47,0.3); }
        .billing-plan-popular { position: absolute; top: 18px; right: 18px; background: var(--highlight); color: var(--mid); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 4px 10px; border-radius: 100px; }
        .billing-plan-card.featured .billing-plan-popular { background: rgba(255,255,255,0.15); color: #d4ede1; }
        .billing-plan-name { font-family: 'Fraunces', serif; font-size: 1.4rem; font-weight: 700; margin-bottom: 6px; letter-spacing: -0.02em; }
        .billing-plan-desc { font-size: 0.82rem; font-weight: 300; opacity: 0.65; line-height: 1.6; margin-bottom: 24px; }
        .billing-plan-price { margin-bottom: 8px; }
        .billing-plan-price .original { font-size: 0.85rem; text-decoration: line-through; opacity: 0.45; display: block; margin-bottom: 2px; }
        .billing-plan-price .amount { font-family: 'Fraunces', serif; font-size: 2rem; font-weight: 700; letter-spacing: -0.03em; }
        .billing-plan-price .period { font-size: 0.8rem; font-weight: 300; opacity: 0.55; margin-left: 3px; }
        .billing-plan-discount { display: inline-flex; align-items: center; gap: 5px; font-size: 0.75rem; font-weight: 600; color: #166534; background: #dcfce7; padding: 3px 10px; border-radius: 100px; margin-bottom: 20px; }
        .billing-plan-card.featured .billing-plan-discount { color: #d4ede1; background: rgba(255,255,255,0.15); }
        .billing-plan-divider { height: 1px; background: var(--border); margin-bottom: 20px; }
        .billing-plan-card.featured .billing-plan-divider { background: rgba(255,255,255,0.15); }
        .billing-plan-features { list-style: none; display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; }
        .billing-plan-feature { display: flex; align-items: center; gap: 9px; font-size: 0.85rem; font-weight: 400; }
        .billing-plan-feature-check { width: 18px; height: 18px; border-radius: 50%; background: var(--highlight); border: 1px solid var(--muted); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--accent); }
        .billing-plan-card.featured .billing-plan-feature-check { background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.3); color: #d4ede1; }
        .billing-plan-btn { width: 100%; padding: 12px 20px; border-radius: 100px; border: 1.5px solid var(--dark); background: transparent; color: var(--dark); font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background 0.2s, color 0.2s, transform 0.15s; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .billing-plan-btn:hover:not(:disabled) { background: var(--dark); color: var(--bg); transform: translateY(-1px); }
        .billing-plan-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .billing-plan-card.featured .billing-plan-btn { background: var(--bg); color: var(--dark); border-color: var(--bg); }
        .billing-plan-card.featured .billing-plan-btn:hover:not(:disabled) { background: var(--highlight); border-color: var(--highlight); }

        /* SECTION TITLE */
        .billing-section-title { font-family: 'Fraunces', serif; font-size: 1.2rem; font-weight: 600; letter-spacing: -0.02em; color: var(--dark); margin-bottom: 16px; }

        /* ORDER HISTORY */
        .billing-orders { display: flex; flex-direction: column; gap: 1.5px; background: var(--border); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .billing-order-row { background: var(--card-bg); padding: 18px 24px; display: flex; align-items: center; justify-content: space-between; transition: background 0.15s; }
        .billing-order-row:hover { background: var(--highlight); }
        .billing-order-left { display: flex; align-items: center; gap: 14px; }
        .billing-order-icon { width: 36px; height: 36px; border-radius: 8px; background: var(--highlight); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; color: var(--accent); flex-shrink: 0; }
        .billing-order-name { font-size: 0.9rem; font-weight: 600; color: var(--dark); margin-bottom: 2px; }
        .billing-order-meta { font-size: 0.75rem; font-weight: 300; color: var(--muted); }
        .billing-order-right { text-align: right; }
        .billing-order-amount { font-size: 0.9rem; font-weight: 600; color: var(--dark); margin-bottom: 4px; }
        .billing-order-badge { font-size: 0.7rem; font-weight: 600; padding: 3px 9px; border-radius: 100px; }

        /* ACTIVATION */
        .billing-activate { background: var(--card-bg); border: 1.5px solid var(--accent); border-radius: 16px; padding: 28px 28px; }
        .billing-activate-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
        .billing-activate-title { font-family: 'Fraunces', serif; font-size: 1.1rem; font-weight: 700; color: var(--dark); margin-bottom: 8px; }
        .billing-activate-desc { font-size: 0.85rem; font-weight: 300; color: #4a6358; margin-bottom: 20px; line-height: 1.6; }
        .billing-activate-row { display: flex; gap: 10px; }
        .billing-activate-input { flex: 1; padding: 12px 16px; border: 1.5px solid var(--border); border-radius: 10px; font-family: 'DM Mono', monospace, 'DM Sans', sans-serif; font-size: 1rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dark); background: #fff; outline: none; transition: border-color 0.2s; }
        .billing-activate-input:focus { border-color: var(--accent); }
        .billing-activate-btn { padding: 12px 24px; background: var(--dark); color: var(--bg); border: none; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background 0.2s; display: flex; align-items: center; gap: 8px; white-space: nowrap; }
        .billing-activate-btn:hover:not(:disabled) { background: var(--mid); }
        .billing-activate-btn:disabled { opacity: 0.7; cursor: not-allowed; }

        /* SKELETON */
        .skeleton { background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        @media (max-width: 768px) {
          .billing-plans-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* HEADER */}
      <div className="billing-header">
        <p className="billing-header-label">Billing</p>
        <h1>Pilih <em>Paket</em> Hosting</h1>
        <p>
          {user?.email?.toLowerCase().endsWith('@bsi.ac.id')
            ? '🎉 Diskon 50% aktif untuk email BSI kamu!'
            : 'Daftar menggunakan email @bsi.ac.id untuk mendapatkan diskon 50% di semua paket.'}
        </p>
      </div>

      {/* BSI DISCOUNT BANNER */}
      {user?.email?.toLowerCase().endsWith('@bsi.ac.id') && (
        <div className="billing-nim-banner">
          🎉 <span>Diskon 50% aktif untuk <strong>{user.email}</strong>.</span>
        </div>
      )}

      {/* PLANS */}
      {loading ? (
        <div className="billing-plans-grid">
          {[1, 2, 3].map(i => (
            <div key={i} style={{ border: '1.5px solid var(--border)', borderRadius: 20, padding: 32, background: 'var(--card-bg)' }}>
              <div className="skeleton" style={{ height: 24, width: '50%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 14, width: '80%', marginBottom: 24 }} />
              <div className="skeleton" style={{ height: 40, width: '60%', marginBottom: 20 }} />
              <div className="skeleton" style={{ height: 100, marginBottom: 24 }} />
              <div className="skeleton" style={{ height: 44, borderRadius: 100 }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="billing-plans-grid">
          {plans.map((plan) => (
            <div
              key={plan.slug}
              className={`billing-plan-card ${plan.slug === 'personal' ? 'featured' : ''}`}
              onMouseEnter={() => setHoveredPlan(plan.slug)}
              onMouseLeave={() => setHoveredPlan(null)}
            >
              {plan.slug === 'personal' && <span className="billing-plan-popular">Terpopuler</span>}
              <div className="billing-plan-name">{plan.name}</div>
              <div className="billing-plan-desc">{plan.description}</div>
              <div className="billing-plan-price">
                {plan.discount_active && (
                  <span className="original">{formatPrice(plan.original_price)}/bln</span>
                )}
                <span className="amount">{formatPrice(plan.discount_active ? plan.final_price : plan.price_monthly)}</span>
                <span className="period">/ bulan</span>
              </div>
              {plan.discount_active && (
                <div className="billing-plan-discount">
                  <Check size={11} /> Diskon 50% NIM aktif
                </div>
              )}
              <div className="billing-plan-divider" />
              <ul className="billing-plan-features">
                {[
                  `${plan.max_sites} website`,
                  `${plan.max_databases} database MySQL`,
                  `${plan.storage_gb} GB storage`,
                  'SSL gratis (HTTPS)',
                  'Subdomain erri.online',
                  'Support via WhatsApp',
                ].map((f, i) => (
                  <li key={i} className="billing-plan-feature">
                    <span className="billing-plan-feature-check"><Check size={10} /></span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                className="billing-plan-btn"
                disabled={ordering === plan.id}
                onClick={() => handleOrder(plan.id)}
              >
                {ordering === plan.id ? (
                  <><Loader2 size={14} className="animate-spin" /> Memproses...</>
                ) : (
                  `Pilih Paket ${plan.name}`
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ACTIVATION CODE */}
      {confirmedOrders.length > 0 && (
        <div className="billing-activate">
          <div className="billing-activate-label">Kode Aktivasi</div>
          <div className="billing-activate-title">Aktifkan Paket Kamu</div>
          <div className="billing-activate-desc">
            Pembayaran kamu sudah dikonfirmasi admin. Masukkan kode aktivasi yang kamu terima untuk mengaktifkan paket dan mulai membangun website-mu.
          </div>
          <div className="billing-activate-row">
            <input
              className="billing-activate-input"
              type="text"
              maxLength={10}
              placeholder="ER____0000"
              value={activationCode}
              onChange={e => setActivationCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleActivate()}
            />
            <button className="billing-activate-btn" onClick={handleActivate} disabled={activating}>
              {activating ? <><Loader2 size={14} className="animate-spin" /> Mengaktifkan...</> : <><Key size={14} /> Aktifkan</>}
            </button>
          </div>
        </div>
      )}

      {/* ORDER HISTORY */}
      {orders.length > 0 && (
        <div>
          <div className="billing-section-title">Riwayat Pembayaran</div>
          <div className="billing-orders">
            {orders.map((order) => {
              const isActionable = order.status === 'pending' || order.status === 'waiting_confirmation';
              return (
              <div
                key={order.id}
                className="billing-order-row"
                style={isActionable ? { cursor: 'pointer' } : {}}
                onClick={isActionable ? () => router.push(`/dashboard/invoice/${order.id}`) : undefined}
              >
                <div className="billing-order-left">
                  <div className="billing-order-icon"><CreditCard size={16} /></div>
                  <div>
                    <div className="billing-order-name">
                      Paket {order.plan?.name}
                      {isActionable && <span style={{ fontSize: '0.72rem', color: 'var(--accent)', marginLeft: 8 }}>→ Lihat Invoice</span>}
                    </div>
                    <div className="billing-order-meta">
                      {new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {order.nim_discount_applied && ' · Diskon NIM 50%'}
                    </div>
                  </div>
                </div>
                <div className="billing-order-right">
                  <div className="billing-order-amount">{formatPrice(order.final_amount)}</div>
                  <span
                    className="billing-order-badge"
                    style={Object.fromEntries((orderStatusStyle[order.status] || '').split(';').filter(Boolean).map(s => s.split(':').map(x => x.trim()))) as any}
                  >
                    {orderStatusLabel[order.status] ?? order.status}
                  </span>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* EMPTY ORDERS */}
      {!loading && orders.length === 0 && (
        <div style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 14, padding: '40px 32px', textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--highlight)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--accent)' }}>
            <Clock size={20} />
          </div>
          <p style={{ fontSize: '0.875rem', fontWeight: 300, color: '#4a6358' }}>Belum ada riwayat pembayaran.</p>
        </div>
      )}
    </div>
  );
}