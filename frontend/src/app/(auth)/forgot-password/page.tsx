'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirim email reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif", background: '#f4f3ee',
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        background: '#faf9f5', border: '1.5px solid rgba(30,58,47,0.15)',
        borderRadius: 20, padding: '48px 40px', maxWidth: 440, width: '100%',
      }}>
        {!sent ? (
          <>
            <div style={{ marginBottom: 28 }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8aad9a', marginBottom: 8 }}>
                Reset Password
              </p>
              <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.8rem', fontWeight: 700, color: '#1e3a2f', marginBottom: 8 }}>
                Lupa Password?
              </h1>
              <p style={{ fontSize: '0.88rem', color: '#4a6358', lineHeight: 1.6 }}>
                Masukkan email akun kamu dan kami akan kirim link untuk reset password.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e3a2f' }}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                  style={{
                    padding: '11px 16px', border: '1.5px solid rgba(30,58,47,0.15)',
                    borderRadius: 10, background: '#f4f3ee',
                    fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', color: '#1e3a2f',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background: '#1e3a2f', color: '#f4f3ee', border: 'none',
                  padding: '13px', borderRadius: 100, cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif", fontSize: '0.95rem', fontWeight: 600,
                  opacity: loading ? 0.6 : 1, marginTop: 4,
                }}
              >
                {loading ? 'Mengirim...' : 'Kirim Link Reset'}
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#4a6358' }}>
                Ingat password? <Link href="/login" style={{ color: '#3d7a5c', fontWeight: 600 }}>Masuk di sini</Link>
              </p>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>📧</div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.6rem', fontWeight: 700, color: '#1e3a2f', marginBottom: 12 }}>
              Email Terkirim!
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#4a6358', lineHeight: 1.6, marginBottom: 24 }}>
              Kami mengirim link reset password ke <strong>{email}</strong>. Cek inbox atau folder spam kamu.
            </p>
            <button
              onClick={() => router.push('/login')}
              style={{
                background: '#1e3a2f', color: '#f4f3ee', border: 'none',
                padding: '12px 28px', borderRadius: 100, cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', fontWeight: 600,
              }}
            >
              Kembali ke Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
