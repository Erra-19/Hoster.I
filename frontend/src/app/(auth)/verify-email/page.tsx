'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Suspense } from 'react';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setAuth, token } = useAuthStore();
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const id      = searchParams.get('id');
    const hash    = searchParams.get('hash');
    const expires = searchParams.get('expires');
    const sig     = searchParams.get('sig');

    if (id && hash && expires && sig) {
      setStatus('verifying');
      api.post('/email/verify', { id, hash, expires, sig })
        .then(res => {
          setStatus('success');
          setMessage(res.data.message);
          // Update auth store kalau user sudah login
          if (token) {
            api.get('/me').then(meRes => {
              if (user) setAuth(meRes.data, token);
            }).catch(() => {});
          }
          setTimeout(() => router.push('/dashboard'), 2500);
        })
        .catch(err => {
          setStatus('error');
          setMessage(err.response?.data?.message || 'Verifikasi gagal.');
        });
    }
  }, []);

  const handleResend = async () => {
    if (!token) {
      toast.error('Silakan login terlebih dahulu untuk mengirim ulang email verifikasi.');
      return;
    }
    setResending(true);
    try {
      await api.post('/email/resend');
      toast.success('Email verifikasi telah dikirim ulang!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirim ulang email.');
    } finally {
      setResending(false);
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
        borderRadius: 20, padding: '48px 40px', maxWidth: 460, width: '100%',
        textAlign: 'center',
      }}>
        {status === 'idle' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>📬</div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.6rem', fontWeight: 700, color: '#1e3a2f', marginBottom: 12 }}>
              Cek Email Kamu
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#4a6358', lineHeight: 1.6, marginBottom: 28 }}>
              Kami mengirim link verifikasi ke <strong>{user?.email || 'email kamu'}</strong>.
              Klik link tersebut untuk mengaktifkan akun kamu.
            </p>
            <p style={{ fontSize: '0.82rem', color: '#8aad9a', marginBottom: 20 }}>
              Tidak menerima email? Cek folder spam atau klik tombol di bawah.
            </p>
            <button
              onClick={handleResend}
              disabled={resending}
              style={{
                background: '#1e3a2f', color: '#f4f3ee', border: 'none',
                padding: '12px 28px', borderRadius: 100, cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', fontWeight: 600,
                opacity: resending ? 0.6 : 1,
              }}
            >
              {resending ? 'Mengirim...' : 'Kirim Ulang Email'}
            </button>
            <br /><br />
            <button
              onClick={() => router.push('/dashboard')}
              style={{
                background: 'none', border: 'none', color: '#3d7a5c',
                cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500,
                textDecoration: 'underline', textUnderlineOffset: 3,
              }}
            >
              Lewati dulu, ke dashboard →
            </button>
          </>
        )}

        {status === 'verifying' && (
          <>
            <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>⏳</div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.5rem', fontWeight: 700, color: '#1e3a2f' }}>
              Memverifikasi...
            </h1>
          </>
        )}

        {status === 'success' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>✅</div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.6rem', fontWeight: 700, color: '#1e3a2f', marginBottom: 12 }}>
              Email Terverifikasi!
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#4a6358', marginBottom: 8 }}>{message}</p>
            <p style={{ fontSize: '0.82rem', color: '#8aad9a' }}>Mengarahkan ke dashboard...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>❌</div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '1.5rem', fontWeight: 700, color: '#1e3a2f', marginBottom: 12 }}>
              Verifikasi Gagal
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#dc2626', marginBottom: 24 }}>{message}</p>
            <button
              onClick={handleResend}
              disabled={resending}
              style={{
                background: '#1e3a2f', color: '#f4f3ee', border: 'none',
                padding: '12px 28px', borderRadius: 100, cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', fontWeight: 600,
              }}
            >
              {resending ? 'Mengirim...' : 'Kirim Ulang Email Verifikasi'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f4f3ee' }} />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
