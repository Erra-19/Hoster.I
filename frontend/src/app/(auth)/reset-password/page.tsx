'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import api from '@/lib/api';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      toast.error('Password tidak cocok.');
      return;
    }
    if (password.length < 8) {
      toast.error('Password minimal 8 karakter.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/reset-password', {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      toast.success('Password berhasil direset!');
      setTimeout(() => router.push('/login'), 1500);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Gagal reset password.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <p style={{ color: '#dc2626' }}>Link reset tidak valid. Minta link baru.</p>
        <Link href="/forgot-password" style={{ color: '#3d7a5c', fontWeight: 600 }}>Lupa Password</Link>
      </div>
    );
  }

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
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8aad9a', marginBottom: 8 }}>
            Reset Password
          </p>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.8rem', fontWeight: 700, color: '#1e3a2f', marginBottom: 8 }}>
            Password Baru
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#4a6358' }}>
            Untuk akun <strong>{decodeURIComponent(email)}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e3a2f' }}>Password Baru</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              required
              style={{
                padding: '11px 16px', border: '1.5px solid rgba(30,58,47,0.15)',
                borderRadius: 10, background: '#f4f3ee',
                fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', color: '#1e3a2f', outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e3a2f' }}>Konfirmasi Password</label>
            <input
              type="password"
              value={passwordConfirmation}
              onChange={e => setPasswordConfirmation(e.target.value)}
              placeholder="Ulangi password baru"
              required
              style={{
                padding: '11px 16px', border: '1.5px solid rgba(30,58,47,0.15)',
                borderRadius: 10, background: '#f4f3ee',
                fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', color: '#1e3a2f', outline: 'none',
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
            {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f4f3ee' }} />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
