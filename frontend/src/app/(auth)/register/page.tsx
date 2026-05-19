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

const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  password_confirmation: z.string(),
  phone: z.string().optional(),
}).refine((data) => data.password === data.password_confirmation, {
  message: 'Password tidak cocok',
  path: ['password_confirmation'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const hasBsiDiscount = email.toLowerCase().endsWith('@bsi.ac.id');

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      const res = await api.post('/register', data);
      setAuth(res.data.user, res.data.token);
      toast.success('Registrasi berhasil! Selamat datang di Hoster I!');
      router.push('/verify-email');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) {
        Object.values(errors).flat().forEach((msg: any) => toast.error(msg));
      } else {
        toast.error(err.response?.data?.message || 'Registrasi gagal');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,300&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .register-root {
          font-family: 'DM Sans', sans-serif;
          background: var(--bg);
          color: var(--dark);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* NAV */
        .reg-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 48px;
          border-bottom: 1.5px solid var(--border);
          background: var(--bg);
        }
        .reg-nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: 'Fraunces', serif;
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--dark);
          text-decoration: none;
          cursor: pointer;
        }
        .reg-nav-back {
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
        .reg-nav-back:hover { color: var(--dark); }

        /* MAIN */
        .reg-main {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: calc(100vh - 65px);
        }

        /* LEFT PANEL */
        .reg-left {
          background: var(--dark);
          padding: 64px 56px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }
        .reg-left-diag {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .reg-left-diag line {
          stroke: rgba(138,173,154,0.25);
          stroke-width: 1.5;
        }
        .reg-left-content { position: relative; z-index: 2; }
        .reg-left-badge {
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
        .reg-left-badge::before {
          content: '';
          width: 6px;
          height: 6px;
          background: var(--muted);
          border-radius: 50%;
        }
        .reg-left h2 {
          font-family: 'Fraunces', serif;
          font-size: clamp(2rem, 3vw, 3rem);
          font-weight: 700;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: var(--bg);
          margin-bottom: 20px;
        }
        .reg-left h2 em {
          font-style: italic;
          color: var(--muted);
        }
        .reg-left p {
          font-size: 0.92rem;
          font-weight: 300;
          color: rgba(244,243,238,0.6);
          line-height: 1.7;
          max-width: 340px;
          margin-bottom: 48px;
        }
        .reg-perks { display: flex; flex-direction: column; gap: 16px; }
        .reg-perk {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }
        .reg-perk-icon {
          width: 36px;
          height: 36px;
          background: rgba(212,237,225,0.1);
          border: 1px solid rgba(138,173,154,0.2);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          flex-shrink: 0;
        }
        .reg-perk-text strong {
          display: block;
          font-size: 0.88rem;
          font-weight: 600;
          color: rgba(244,243,238,0.9);
          margin-bottom: 2px;
        }
        .reg-perk-text span {
          font-size: 0.8rem;
          font-weight: 300;
          color: rgba(244,243,238,0.5);
          line-height: 1.5;
        }
        .reg-left-footer {
          position: relative;
          z-index: 2;
          font-size: 0.75rem;
          color: rgba(244,243,238,0.3);
          font-weight: 300;
        }

        /* RIGHT PANEL */
        .reg-right {
          padding: 56px 64px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: var(--bg);
          overflow-y: auto;
        }
        .reg-form-header { margin-bottom: 36px; }
        .reg-form-label {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 8px;
        }
        .reg-form-title {
          font-family: 'Fraunces', serif;
          font-size: 2rem;
          font-weight: 700;
          letter-spacing: -0.03em;
          color: var(--dark);
          margin-bottom: 8px;
        }
        .reg-form-sub {
          font-size: 0.88rem;
          font-weight: 300;
          color: #4a6358;
        }

        /* NIM BANNER */
        .nim-banner {
          background: var(--highlight);
          border: 1px solid var(--muted);
          border-radius: 10px;
          padding: 12px 18px;
          margin-bottom: 28px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.82rem;
          color: var(--mid);
          font-weight: 500;
        }

        /* FORM */
        .reg-form { display: flex; flex-direction: column; gap: 18px; }
        .reg-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .reg-field { display: flex; flex-direction: column; gap: 6px; }
        .reg-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--dark);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .reg-label-optional {
          font-size: 0.72rem;
          font-weight: 400;
          color: var(--muted);
        }
        .reg-input {
          padding: 11px 16px;
          border: 1.5px solid var(--border);
          border-radius: 10px;
          background: var(--card-bg);
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem;
          color: var(--dark);
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
          width: 100%;
        }
        .reg-input::placeholder { color: var(--muted); }
        .reg-input:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(61,122,92,0.08);
        }
        .reg-input.error { border-color: #dc2626; }
        .reg-error {
          font-size: 0.78rem;
          color: #dc2626;
          font-weight: 400;
        }
        .reg-hint {
          font-size: 0.78rem;
          color: var(--muted);
          font-weight: 300;
        }
        .reg-success-hint {
          font-size: 0.78rem;
          color: #166534;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .nim-badge {
          background: #dcfce7;
          color: #166534;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 100px;
        }
        .reg-submit {
          background: var(--dark);
          color: var(--bg);
          border: none;
          padding: 14px 28px;
          border-radius: 100px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 20px rgba(30,58,47,0.18);
          margin-top: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .reg-submit:hover:not(:disabled) {
          background: var(--mid);
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(30,58,47,0.25);
        }
        .reg-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .reg-login {
          text-align: center;
          font-size: 0.85rem;
          color: #4a6358;
          font-weight: 300;
          margin-top: 4px;
        }
        .reg-login a {
          color: var(--accent);
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .reg-login a:hover { color: var(--dark); }
        .reg-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.75rem;
          color: var(--muted);
          font-weight: 400;
        }
        .reg-divider::before, .reg-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border);
        }

        /* Spinner */
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(244,243,238,0.3);
          border-top-color: var(--bg);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 768px) {
          .reg-main { grid-template-columns: 1fr; }
          .reg-left { display: none; }
          .reg-right { padding: 36px 24px; }
          .reg-row { grid-template-columns: 1fr; }
          .reg-nav { padding: 14px 20px; }
        }
      `}</style>

      {/* NAV */}
      <nav className="reg-nav">
        <div className="reg-nav-logo" onClick={() => router.push('/')}>
          <img src="/icon.png" alt="logo" style={{ width: 28, height: 28, objectFit: 'contain' }} />
          Hoster.i
        </div>
        <button className="reg-nav-back" onClick={() => router.push('/')}>
          ← Kembali ke beranda
        </button>
      </nav>

      <div className="reg-main">
        {/* LEFT */}
        <div className="reg-left">
          <svg className="reg-left-diag" xmlns="http://www.w3.org/2000/svg">
            <line x1="5%" y1="25%" x2="25%" y2="75%" />
            <line x1="55%" y1="5%" x2="80%" y2="40%" />
            <line x1="25%" y1="80%" x2="55%" y2="100%" />
            <line x1="72%" y1="60%" x2="98%" y2="95%" />
          </svg>
          <div className="reg-left-content">
            <div>
              <div className="reg-left-badge">Daftar Gratis</div>
              <h2>Mulai perjalanan<br /><em>coding-mu</em><br />dari sini.</h2>
              <p>Tidak perlu kartu kredit. Tidak perlu konfigurasi server yang ribet. Cukup daftar dan website kamu langsung online.</p>
            </div>
            <div className="reg-perks">
              <div className="reg-perk">
                <div className="reg-perk-icon">🎓</div>
                <div className="reg-perk-text">
                  <strong>Diskon 50% untuk civitas BSI</strong>
                  <span>Daftar pakai email @bsi.ac.id dan diskon langsung diterapkan otomatis.</span>
                </div>
              </div>
              <div className="reg-perk">
                <div className="reg-perk-icon">🚀</div>
                <div className="reg-perk-text">
                  <strong>Deploy dalam hitungan menit</strong>
                  <span>Upload project PHP, Laravel, atau HTML kamu dan langsung online.</span>
                </div>
              </div>
              <div className="reg-perk">
                <div className="reg-perk-icon">🛡️</div>
                <div className="reg-perk-text">
                  <strong>SSL & Database gratis</strong>
                  <span>Setiap akun sudah dilengkapi HTTPS otomatis dan MySQL.</span>
                </div>
              </div>
            </div>
          </div>
          <div className="reg-left-footer">© 2026 Hoster.i — Hosting untuk pelajar Indonesia</div>
        </div>

        {/* RIGHT */}
        <div className="reg-right">
          <div className="reg-form-header">
            <p className="reg-form-label">Buat Akun</p>
            <h1 className="reg-form-title">Daftar Gratis</h1>
            <p className="reg-form-sub">Sudah punya akun? <Link href="/login" style={{color:'var(--accent)', fontWeight:600}}>Masuk di sini</Link></p>
          </div>

          {hasBsiDiscount && (
            <div className="nim-banner">
              🎉 <span>Email BSI terdeteksi — kamu dapat <strong>diskon 50%</strong> untuk semua paket!</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="reg-form">
            <div className="reg-row">
              <div className="reg-field">
                <label className="reg-label">Nama Lengkap</label>
                <input className={`reg-input ${errors.name ? 'error' : ''}`} placeholder="Nama kamu" {...register('name')} />
                {errors.name && <p className="reg-error">{errors.name.message}</p>}
              </div>
              <div className="reg-field">
                <label className="reg-label">
                  Email
                  {hasBsiDiscount && <span className="nim-badge">🎉 -50%</span>}
                </label>
                <input
                  className={`reg-input ${errors.email ? 'error' : ''}`}
                  type="email"
                  placeholder="nama@bsi.ac.id"
                  {...register('email')}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    register('email').onChange(e);
                  }}
                />
                {errors.email && <p className="reg-error">{errors.email.message}</p>}
                {hasBsiDiscount
                  ? <p className="reg-success-hint">✓ Email BSI terdeteksi — diskon 50% aktif!</p>
                  : <p className="reg-hint"></p>}
              </div>
            </div>

            <div className="reg-row">
              <div className="reg-field">
                <label className="reg-label">Password</label>
                <input className={`reg-input ${errors.password ? 'error' : ''}`} type="password" placeholder="••••••••" {...register('password')} />
                {errors.password && <p className="reg-error">{errors.password.message}</p>}
              </div>
              <div className="reg-field">
                <label className="reg-label">Konfirmasi Password</label>
                <input className={`reg-input ${errors.password_confirmation ? 'error' : ''}`} type="password" placeholder="••••••••" {...register('password_confirmation')} />
                {errors.password_confirmation && <p className="reg-error">{errors.password_confirmation.message}</p>}
              </div>
            </div>

            <div className="reg-field">
              <label className="reg-label">No. HP <span className="reg-label-optional">(opsional)</span></label>
              <input className="reg-input" placeholder="08xxxxxxxxxx" {...register('phone')} />
            </div>

            <button type="submit" className="reg-submit" disabled={loading}>
              {loading ? <><div className="spinner" /> Memproses...</> : 'Daftar Sekarang →'}
            </button>

            <p className="reg-login">
              Dengan mendaftar kamu menyetujui syarat & ketentuan layanan Hoster.i.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}