'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Order {
  id: number;
  status: string;
  final_amount: number;
  payment_notified_at: string | null;
  plan: { name: string; duration_days: number };
  user: { name: string; email: string };
  created_at: string;
}

export default function InvoicePage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifying, setNotifying] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}/invoice`).then(r => setOrder(r.data)).catch(() => router.push('/dashboard/billing')).finally(() => setLoading(false));
  }, [id]);

  const handleNotify = async () => {
    if (!confirm('Konfirmasi bahwa kamu sudah melakukan pembayaran?')) return;
    setNotifying(true);
    try {
      await api.post(`/orders/${id}/notify-payment`);
      toast.success('Admin telah dinotifikasi! Tunggu konfirmasi.');
      setOrder(prev => prev ? { ...prev, status: 'waiting_confirmation', payment_notified_at: new Date().toISOString() } : prev);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirim notifikasi');
    } finally {
      setNotifying(false);
    }
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const formatRp = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

  if (loading) return <div style={{ padding: 40, fontFamily: 'sans-serif' }}>Memuat invoice...</div>;
  if (!order) return null;

  const isPending = order.status === 'pending';
  const isWaiting = order.status === 'waiting_confirmation';
  const isConfirmed = order.status === 'confirmed' || order.status === 'paid';

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: '0 16px', fontFamily: 'sans-serif', color: '#1e3a2f' }}>
      <div style={{ background: '#fff', border: '1px solid rgba(30,58,47,.12)', borderRadius: 20, padding: 36 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.4rem' }}>Hoster<span style={{ fontStyle: 'italic', color: '#2e5c45' }}>.i</span></div>
            <div style={{ fontSize: '.8rem', color: '#6b8f7e', marginTop: 4 }}>Invoice #{String(order.id).padStart(6, '0')}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '.8rem', color: '#6b8f7e' }}>Tanggal</div>
            <div style={{ fontSize: '.9rem', fontWeight: 600 }}>{new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #e5ede9', marginBottom: 24 }} />

        {/* Order detail */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: '.8rem', color: '#6b8f7e', marginBottom: 8 }}>DETAIL PESANAN</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f0f4f2' }}>
            <span>Paket {order.plan.name} ({order.plan.duration_days} hari)</span>
            <strong>{formatRp(order.final_amount)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: 700, fontSize: '1.05rem' }}>
            <span>Total</span>
            <span style={{ color: '#2e5c45' }}>{formatRp(order.final_amount)}</span>
          </div>
        </div>

        {/* Status */}
        {isConfirmed ? (
          <div style={{ background: '#dcfce7', color: '#166534', borderRadius: 12, padding: '14px 18px', marginBottom: 24, textAlign: 'center' }}>
            ✓ Pembayaran dikonfirmasi — cek halaman Billing untuk aktivasi paket
          </div>
        ) : isWaiting ? (
          <div style={{ background: '#fef9c3', color: '#854d0e', borderRadius: 12, padding: '14px 18px', marginBottom: 24, textAlign: 'center' }}>
            ⏳ Menunggu konfirmasi admin...
          </div>
        ) : null}

        {/* Payment methods */}
        {!isConfirmed && (
          <>
            <div style={{ fontSize: '.8rem', color: '#6b8f7e', marginBottom: 12 }}>METODE PEMBAYARAN</div>

            {/* Transfer Bank */}
            <div style={{ border: '1px solid #e5ede9', borderRadius: 12, padding: 16, marginBottom: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>🏦 Transfer Bank (BCA)</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8faf9', borderRadius: 8, padding: '10px 14px' }}>
                <div>
                  <div style={{ fontSize: '.78rem', color: '#6b8f7e' }}>No. Rekening</div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: 1 }}>343-268-8213</div>
                  <div style={{ fontSize: '.8rem', color: '#4a6358' }}>a.n. Errico Bagus Rahmatullah</div>
                </div>
                <button onClick={() => copy('1234567890', 'bank')} style={{ background: copied === 'bank' ? '#dcfce7' : '#e5ede9', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: '.8rem', color: '#2e5c45', fontWeight: 600 }}>
                  {copied === 'bank' ? '✓ Disalin' : 'Salin'}
                </button>
              </div>
            </div>

            {/* GoPay */}
            <div style={{ border: '1px solid #e5ede9', borderRadius: 12, padding: 16, marginBottom: 24 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>💚 GoPay / QRIS</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8faf9', borderRadius: 8, padding: '10px 14px' }}>
                <div>
                  <div style={{ fontSize: '.78rem', color: '#6b8f7e' }}>Nomor GoPay</div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: 1 }}>081210015352</div>
                  <div style={{ fontSize: '.8rem', color: '#4a6358' }}>a.n. Errico</div>
                </div>
                <button onClick={() => copy('08xxxxxxxxxx', 'gopay')} style={{ background: copied === 'gopay' ? '#dcfce7' : '#e5ede9', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: '.8rem', color: '#2e5c45', fontWeight: 600 }}>
                  {copied === 'gopay' ? '✓ Disalin' : 'Salin'}
                </button>
              </div>
            </div>

            <p style={{ fontSize: '.82rem', color: '#6b8f7e', marginBottom: 20, lineHeight: 1.6 }}>
              Setelah transfer, klik tombol di bawah dan admin akan mengonfirmasi pembayaran serta mengirim kode aktivasi.
            </p>

            {isPending && (
              <button
                onClick={handleNotify}
                disabled={notifying}
                style={{ width: '100%', background: '#1e3a2f', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 0', fontWeight: 700, fontSize: '1rem', cursor: notifying ? 'not-allowed' : 'pointer', opacity: notifying ? .7 : 1 }}
              >
                {notifying ? 'Mengirim...' : 'Saya Sudah Bayar'}
              </button>
            )}
          </>
        )}

        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button onClick={() => router.push('/dashboard/billing')} style={{ background: 'none', border: 'none', color: '#6b8f7e', cursor: 'pointer', fontSize: '.85rem', textDecoration: 'underline' }}>
            ← Kembali ke Billing
          </button>
        </div>
      </div>
    </div>
  );
}
