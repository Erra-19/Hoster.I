'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { User, Mail, Hash, CreditCard, Save, Eye, EyeOff, Lock, Phone } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Subscription } from '@/types';

export default function ProfilePage() {
  const { user, setAuth, token } = useAuthStore();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Profile form
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const isBsiEmail = user?.email?.toLowerCase().endsWith('@bsi.ac.id') ?? false;
  const autoNim = isBsiEmail ? (user?.email?.split('@')[0] ?? '') : null;

  useEffect(() => {
    api.get('/me')
      .then(res => {
        const me = res.data;
        setName(me.name);
        setPhone(me.phone ?? '');
        setSubscription(me.active_subscription);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await api.put('/me', {
        name,
        phone: phone || null,
        nim: autoNim,
      });
      if (token) setAuth(res.data.user, token);
      toast.success('Profil berhasil diperbarui!');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach((m: any) => toast.error(m));
      else toast.error(err.response?.data?.message || 'Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async () => {
    if (newPassword.length < 8) { toast.error('Password baru minimal 8 karakter'); return; }
    if (newPassword !== confirmPassword) { toast.error('Konfirmasi password tidak cocok'); return; }
    setSavingPassword(true);
    try {
      await api.put('/me/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      toast.success('Password berhasil diubah!');
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach((m: any) => toast.error(m));
      else toast.error(err.response?.data?.message || 'Gagal mengubah password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="profile-page">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .profile-page { display: flex; flex-direction: column; gap: 40px; }

        /* HEADER */
        .profile-header { border-bottom: 1.5px solid var(--border); padding-bottom: 32px; }
        .profile-header-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
        .profile-header h1 { font-family: 'Fraunces', serif; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 700; letter-spacing: -0.03em; color: var(--dark); margin-bottom: 6px; }
        .profile-header h1 em { font-style: italic; color: var(--accent); }
        .profile-header p { font-size: 0.9rem; font-weight: 300; color: #4a6358; }

        /* SECTION */
        .profile-section { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 16px; overflow: hidden; }
        .profile-section-header { padding: 24px 28px; border-bottom: 1.5px solid var(--border); display: flex; align-items: center; gap: 12px; }
        .profile-section-icon { width: 36px; height: 36px; border-radius: 9px; background: var(--highlight); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; color: var(--accent); flex-shrink: 0; }
        .profile-section-title { font-family: 'Fraunces', serif; font-size: 1.05rem; font-weight: 600; color: var(--dark); letter-spacing: -0.02em; }
        .profile-section-desc { font-size: 0.78rem; font-weight: 300; color: var(--muted); margin-top: 1px; }
        .profile-section-body { padding: 28px; display: flex; flex-direction: column; gap: 20px; }

        /* FORM */
        .profile-field { display: flex; flex-direction: column; gap: 7px; }
        .profile-label { font-size: 0.78rem; font-weight: 600; color: var(--dark); letter-spacing: 0.02em; display: flex; align-items: center; gap: 6px; }
        .profile-label svg { color: var(--muted); }
        .profile-input-wrap { position: relative; }
        .profile-input {
          width: 100%; padding: 11px 14px;
          background: var(--bg); border: 1.5px solid var(--border);
          border-radius: 10px; font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem; font-weight: 400; color: var(--dark);
          outline: none; transition: border-color 0.15s, box-shadow 0.15s;
        }
        .profile-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(61,122,92,0.1); }
        .profile-input:disabled { opacity: 0.55; cursor: not-allowed; background: #ece9e0; }
        .profile-input.error { border-color: #dc2626; }
        .profile-input-hint { font-size: 0.75rem; font-weight: 300; color: var(--muted); }
        .profile-input-hint.success { color: #166534; font-weight: 500; }
        .profile-input-hint.error { color: #dc2626; }
        .profile-eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--muted); padding: 4px; transition: color 0.15s; }
        .profile-eye-btn:hover { color: var(--dark); }

        /* FIELDS ROW */
        .profile-fields-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

        /* INFO ROW (read only) */
        .profile-info-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border); }
        .profile-info-row:last-child { border-bottom: none; padding-bottom: 0; }
        .profile-info-label { font-size: 0.78rem; font-weight: 600; color: var(--muted); display: flex; align-items: center; gap: 6px; }
        .profile-info-value { font-size: 0.875rem; font-weight: 500; color: var(--dark); text-align: right; }
        .profile-info-badge { font-size: 0.7rem; font-weight: 700; padding: 3px 10px; border-radius: 100px; }

        /* SAVE BUTTON */
        .profile-save-btn { display: inline-flex; align-items: center; gap: 8px; padding: 11px 24px; background: var(--dark); color: var(--bg); border: none; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background 0.15s, transform 0.15s; align-self: flex-start; }
        .profile-save-btn:hover:not(:disabled) { background: var(--mid); transform: translateY(-1px); }
        .profile-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        /* SKELETON */
        .skeleton { background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        @media (max-width: 768px) {
          .profile-fields-row { grid-template-columns: 1fr; }
          .profile-section-body { padding: 20px; }
        }
      `}</style>

      {/* HEADER */}
      <div className="profile-header">
        <p className="profile-header-label">Akun</p>
        <h1>Profil & <em>Pengaturan</em></h1>
        <p>Kelola informasi akun dan keamanan kamu.</p>
      </div>

      {/* PROFILE INFO */}
      <div className="profile-section">
        <div className="profile-section-header">
          <div className="profile-section-icon"><User size={16} /></div>
          <div>
            <div className="profile-section-title">Informasi Profil</div>
            <div className="profile-section-desc">Nama, email, dan nomor HP kamu</div>
          </div>
        </div>
        <div className="profile-section-body">
          {loading ? (
            <>
              <div className="skeleton" style={{ height: 44 }} />
              <div className="skeleton" style={{ height: 44 }} />
              <div className="skeleton" style={{ height: 44 }} />
            </>
          ) : (
            <>
              <div className="profile-fields-row">
                <div className="profile-field">
                  <label className="profile-label"><User size={13} /> Nama Lengkap</label>
                  <input
                    className="profile-input"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Nama lengkap kamu"
                  />
                </div>
                <div className="profile-field">
                  <label className="profile-label"><Mail size={13} /> Email</label>
                  <input
                    className="profile-input"
                    value={user?.email ?? ''}
                    disabled
                    placeholder="Email tidak bisa diubah"
                  />
                </div>
              </div>
              <div className="profile-fields-row">
                <div className="profile-field">
                  <label className="profile-label"><Phone size={13} /> No. HP</label>
                  <input
                    className="profile-input"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                {isBsiEmail && (
                  <div className="profile-field">
                    <label className="profile-label"><Hash size={13} /> NIM BSI</label>
                    <input
                      className="profile-input"
                      value={autoNim ?? ''}
                      disabled
                      placeholder="—"
                    />
                    <span className="profile-input-hint success">✓ Email BSI terdeteksi — diskon 50% aktif!</span>
                  </div>
                )}
              </div>
              <button
                className="profile-save-btn"
                onClick={handleSaveProfile}
                disabled={saving}
              >
                <Save size={14} />
                {saving ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* SUBSCRIPTION INFO */}
      <div className="profile-section">
        <div className="profile-section-header">
          <div className="profile-section-icon"><CreditCard size={16} /></div>
          <div>
            <div className="profile-section-title">Status Langganan</div>
            <div className="profile-section-desc">Paket hosting yang sedang aktif</div>
          </div>
        </div>
        <div className="profile-section-body">
          {loading ? (
            <div className="skeleton" style={{ height: 80 }} />
          ) : subscription ? (
            <>
              <div className="profile-info-row">
                <span className="profile-info-label"><CreditCard size={13} /> Paket</span>
                <span className="profile-info-value">{subscription.plan?.name}</span>
              </div>
              <div className="profile-info-row">
                <span className="profile-info-label">Status</span>
                <span
                  className="profile-info-badge"
                  style={{ background: '#dcfce7', color: '#166534' }}
                >
                  Aktif
                </span>
              </div>
              <div className="profile-info-row">
                <span className="profile-info-label">Berlaku hingga</span>
                <span className="profile-info-value">
                  {new Date(subscription.expired_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div className="profile-info-row">
                <span className="profile-info-label">Storage</span>
                <span className="profile-info-value">{subscription.plan?.storage_gb} GB</span>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 300, color: '#4a6358', marginBottom: 16 }}>
                Kamu belum berlangganan paket apapun.
              </p>
              <a
                href="/dashboard/billing"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', background: 'var(--dark)', color: 'var(--bg)', borderRadius: 100, fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}
              >
                Pilih Paket
              </a>
            </div>
          )}
        </div>
      </div>

      {/* CHANGE PASSWORD */}
      <div className="profile-section">
        <div className="profile-section-header">
          <div className="profile-section-icon"><Lock size={16} /></div>
          <div>
            <div className="profile-section-title">Ubah Password</div>
            <div className="profile-section-desc">Pastikan password kamu kuat dan aman</div>
          </div>
        </div>
        <div className="profile-section-body">
          <div className="profile-field">
            <label className="profile-label"><Lock size={13} /> Password Saat Ini</label>
            <div className="profile-input-wrap">
              <input
                className="profile-input"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                style={{ paddingRight: 40 }}
              />
              <button className="profile-eye-btn" onClick={() => setShowCurrent(!showCurrent)}>
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div className="profile-fields-row">
            <div className="profile-field">
              <label className="profile-label"><Lock size={13} /> Password Baru</label>
              <div className="profile-input-wrap">
                <input
                  className="profile-input"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Min. 8 karakter"
                  style={{ paddingRight: 40 }}
                />
                <button className="profile-eye-btn" onClick={() => setShowNew(!showNew)}>
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="profile-field">
              <label className="profile-label"><Lock size={13} /> Konfirmasi Password</label>
              <input
                className={`profile-input ${confirmPassword && confirmPassword !== newPassword ? 'error' : ''}`}
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
              />
              {confirmPassword && confirmPassword !== newPassword && (
                <span className="profile-input-hint error">Password tidak cocok</span>
              )}
            </div>
          </div>
          <button
            className="profile-save-btn"
            onClick={handleSavePassword}
            disabled={savingPassword || !currentPassword || !newPassword || !confirmPassword}
          >
            <Lock size={14} />
            {savingPassword ? 'Menyimpan...' : 'Ubah Password'}
          </button>
        </div>
      </div>
    </div>
  );
}