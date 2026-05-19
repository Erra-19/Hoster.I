'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const res = await api.post('/login', data);
      setAuth(res.data.user, res.data.token);
      toast.success('Login berhasil!');
      if (res.data.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,300&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .login-root {
          font-family: 'DM Sans', sans-serif;
          background: var(--bg);
          color: var(--dark);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* NAV */
        .login-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 48px;
          border-bottom: 1.5px solid var(--border);
          background: var(--bg);
        }
        .login-nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: 'Fraunces', serif;
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--dark);
          cursor: pointer;
        }
        .login-nav-back {
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--accent);
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
          background: none;
          border: none;
          font-family: 'DM Sans', sans-serif;
        }
        .login-nav-back:hover { color: var(--dark); }

        /* MAIN */
        .login-main {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: calc(100vh - 65px);
        }

        /* LEFT PANEL */
        .login-left {
          background: var(--dark);
          padding: 64px 56px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }
        .login-left-diag {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .login-left-diag line {
          stroke: rgba(138,173,154,0.25);
          stroke-width: 1.5;
        }
        .login-left-content { position: relative; z-index: 2; }
        .login-left-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(212,237,225,0.12);
          border: 1px solid rgba(138,173,154,0.3);
          color: var(--muted);
          font-size: 0.72rem;
          font-weight: 600;
          padding: 5px 14px;
          border-radius: 100px;
          margin-bottom: 32px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .login-left-badge::before {
          content: '';
          width: 6px;
          height: 6px;
          background: var(--muted);
          border-radius: 50%;
        }
        .login-left h2 {
          font-family: 'Fraunces', serif;
          font-size: clamp(2rem, 3vw, 3rem);
          font-weight: 700;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: var(--bg);
          margin-bottom: 20px;
        }
        .login-left h2 em {
          font-style: italic;
          color: var(--muted);
        }
        .login-left p {
          font-size: 0.92rem;
          font-weight: 300;
          color: rgba(244,243,238,0.6);
          line-height: 1.7;
          max-width: 340px;
          margin-bottom: 48px;
        }
        .login-perks { display: flex; flex-direction: column; gap: 16px; }
        .login-perk { display: flex; align-items: flex-start; gap: 14px; }
        .login-perk-icon {
          width: 36px; height: 36px;
          background: rgba(212,237,225,0.1);
          border: 1px solid rgba(138,173,154,0.2);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; flex-shrink: 0;
        }
        .login-perk-text strong {
          display: block;
          font-size: 0.88rem; font-weight: 600;
          color: rgba(244,243,238,0.9); margin-bottom: 2px;
        }
        .login-perk-text span {
          font-size: 0.8rem; font-weight: 300;
          color: rgba(244,243,238,0.5); line-height: 1.5;
        }
        .login-left-footer {
          position: relative; z-index: 2;
          font-size: 0.75rem;
          color: rgba(244,243,238,0.3);
          font-weight: 300;
        }

        /* RIGHT PANEL */
        .login-right {
          padding: 56px 64px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: var(--bg);
        }
        .login-form-header { margin-bottom: 40px; }
        .login-form-label {
          font-size: 0.72rem; font-weight: 700;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--muted); margin-bottom: 8px;
        }
        .login-form-title {
          font-family: 'Fraunces', serif;
          font-size: 2.2rem; font-weight: 700;
          letter-spacing: -0.03em; color: var(--dark);
          margin-bottom: 8px;
        }
        .login-form-sub {
          font-size: 0.88rem; font-weight: 300; color: #4a6358;
        }

        /* FORM */
        .login-form { display: flex; flex-direction: column; gap: 20px; }
        .login-field { display: flex; flex-direction: column; gap: 6px; }
        .login-label {
          font-size: 0.82rem; font-weight: 600; color: var(--dark);
        }
        .login-input {
          padding: 13px 16px;
          border: 1.5px solid var(--border);
          border-radius: 10px;
          background: var(--card-bg);
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem; color: var(--dark);
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none; width: 100%;
        }
        .login-input::placeholder { color: var(--muted); }
        .login-input:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(61,122,92,0.08);
        }
        .login-input.error { border-color: #dc2626; }
        .login-error { font-size: 0.78rem; color: #dc2626; }

        .login-submit {
          background: var(--dark);
          color: var(--bg);
          border: none;
          padding: 14px 28px;
          border-radius: 100px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem; font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 20px rgba(30,58,47,0.18);
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .login-submit:hover:not(:disabled) {
          background: var(--mid);
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(30,58,47,0.25);
        }
        .login-submit:disabled { opacity: 0.6; cursor: not-allowed; }

        .login-register {
          text-align: center;
          font-size: 0.85rem; color: #4a6358; font-weight: 300;
        }
        .login-register a {
          color: var(--accent); font-weight: 600;
          text-decoration: underline; text-underline-offset: 3px;
        }
        .login-register a:hover { color: var(--dark); }

        .login-divider {
          display: flex; align-items: center; gap: 12px;
          font-size: 0.75rem; color: var(--muted);
        }
        .login-divider::before, .login-divider::after {
          content: ''; flex: 1; height: 1px; background: var(--border);
        }

        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(244,243,238,0.3);
          border-top-color: var(--bg);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 768px) {
          .login-main { grid-template-columns: 1fr; }
          .login-left { display: none; }
          .login-right { padding: 36px 24px; }
          .login-nav { padding: 14px 20px; }
        }
      `}</style>

      {/* NAV */}
      <nav className="login-nav">
        <div className="login-nav-logo" onClick={() => router.push('/')}>
          <img src="/icon.png" alt="logo" style={{ width: 28, height: 28, objectFit: 'contain' }} />
          Hoster.i
        </div>
        <button className="login-nav-back" onClick={() => router.push('/')}>
          ← Kembali ke beranda
        </button>
      </nav>

      <div className="login-main">
        {/* LEFT */}
        <div className="login-left">
          <svg className="login-left-diag" xmlns="http://www.w3.org/2000/svg">
            <line x1="5%" y1="25%" x2="25%" y2="75%" />
            <line x1="55%" y1="5%" x2="80%" y2="40%" />
            <line x1="25%" y1="80%" x2="55%" y2="100%" />
            <line x1="72%" y1="60%" x2="98%" y2="95%" />
          </svg>
          <div className="login-left-content">
            <div>
              <div className="login-left-badge">Selamat Datang Kembali</div>
              <h2>Lanjutkan<br />project <em>keren</em><br />kamu.</h2>
              <p>Dashboard kamu menunggu. Login dan pantau semua website yang sudah kamu deploy.</p>
            </div>
            <div className="login-perks">
              <div className="login-perk">
                <div className="login-perk-icon">📊</div>
                <div className="login-perk-text">
                  <strong>Monitor semua website</strong>
                  <span>Pantau status, uptime, dan resource usage dari satu dashboard.</span>
                </div>
              </div>
              <div className="login-perk">
                <div className="login-perk-icon">⚡</div>
                <div className="login-perk-text">
                  <strong>Deploy kapan saja</strong>
                  <span>Upload file baru dan perubahan langsung live dalam hitungan detik.</span>
                </div>
              </div>
              <div className="login-perk">
                <div className="login-perk-icon">🛠️</div>
                <div className="login-perk-text">
                  <strong>Support siap membantu</strong>
                  <span>Ada kendala? Tim kami aktif via WhatsApp & Discord.</span>
                </div>
              </div>
            </div>
          </div>
          <div className="login-left-footer">© 2026 Hoster.i — Hosting untuk pelajar Indonesia</div>
        </div>

        {/* RIGHT */}
        <div className="login-right">
          <div className="login-form-header">
            <p className="login-form-label">Masuk</p>
            <h1 className="login-form-title">Halo, selamat<br />datang kembali 👋</h1>
            <p className="login-form-sub">
              Belum punya akun?{' '}
              <Link href="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                Daftar gratis
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="login-form">
            <div className="login-field">
              <label className="login-label">Email</label>
              <input
                className={`login-input ${errors.email ? 'error' : ''}`}
                type="email"
                placeholder="email@example.com"
                {...register('email')}
              />
              {errors.email && <p className="login-error">{errors.email.message}</p>}
            </div>

            <div className="login-field">
              <label className="login-label">Password</label>
              <input
                className={`login-input ${errors.password ? 'error' : ''}`}
                type="password"
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password && <p className="login-error">{errors.password.message}</p>}
            </div>

            <p style={{textAlign:"right",marginBottom:8}}><Link href="/forgot-password" style={{fontSize:"0.82rem",color:"var(--accent)",fontWeight:500}}>Lupa password?</Link></p>
            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? <><div className="spinner" /> Memproses...</> : 'Masuk ke Dashboard →'}
            </button>

            <p className="login-register">
              Belum punya akun?{' '}
              <Link href="/register">Daftar gratis sekarang</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}