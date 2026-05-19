'use client';

import { useEffect, useState } from 'react';
import { Package, Plus, Edit2, Save, X, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Plan {
  id: number;
  name: string;
  slug: string;
  description: string;
  price_monthly: number;
  max_sites: number;
  max_databases: number;
  storage_gb: number;
  is_active: boolean;
}

const emptyPlan = { name: '', slug: '', description: '', price_monthly: 0, max_sites: 1, max_databases: 1, storage_gb: 1, is_active: true };

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<any>(emptyPlan);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    try {
      const res = await api.get('/plans');
      setPlans(res.data);
    } catch { toast.error('Gagal memuat plans'); }
    finally { setLoading(false); }
  };

  const handleEdit = (plan: Plan) => {
    setEditingId(plan.id);
    setForm({ ...plan });
    setShowAdd(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/plans/${editingId}`, form);
        toast.success('Plan berhasil diupdate!');
      } else {
        await api.post('/admin/plans', form);
        toast.success('Plan berhasil dibuat!');
      }
      setEditingId(null);
      setShowAdd(false);
      setForm(emptyPlan);
      fetchPlans();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan plan');
    } finally { setSaving(false); }
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowAdd(false);
    setForm(emptyPlan);
  };

  const formatPrice = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>
      {children}
    </div>
  );

  const Input = ({ value, onChange, type = 'text', placeholder = '' }: any) => (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{ padding: '9px 12px', background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: 9, fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', color: 'var(--dark)', outline: 'none', width: '100%' }}
    />
  );

  return (
    <div className="aplans">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .aplans { display: flex; flex-direction: column; gap: 28px; }
        .aplans-header { border-bottom: 1.5px solid var(--border); padding-bottom: 24px; display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
        .aplans-title { font-family: 'Fraunces', serif; font-size: 1.8rem; font-weight: 700; letter-spacing: -0.03em; color: var(--dark); }
        .aplans-title em { font-style: italic; color: var(--accent); }
        .aplans-sub { font-size: 0.875rem; font-weight: 300; color: #4a6358; margin-top: 4px; }
        .aplans-add-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: var(--dark); color: var(--bg); border: none; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background 0.15s; }
        .aplans-add-btn:hover { background: var(--mid); }

        /* FORM CARD */
        .aplans-form { background: var(--card-bg); border: 1.5px solid var(--accent); border-radius: 16px; padding: 28px; display: flex; flex-direction: column; gap: 20px; }
        .aplans-form-title { font-family: 'Fraunces', serif; font-size: 1.1rem; font-weight: 600; color: var(--dark); margin-bottom: 4px; }
        .aplans-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .aplans-form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
        .aplans-form-actions { display: flex; gap: 10px; }
        .aplans-save-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 22px; background: var(--dark); color: var(--bg); border: none; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background 0.15s; }
        .aplans-save-btn:hover:not(:disabled) { background: var(--mid); }
        .aplans-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .aplans-cancel-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 20px; background: transparent; color: var(--dark); border: 1.5px solid var(--border); border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: background 0.15s; }
        .aplans-cancel-btn:hover { background: var(--highlight); }

        /* PLANS GRID */
        .aplans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .aplan-card { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 16px; padding: 24px; position: relative; transition: border-color 0.2s; }
        .aplan-card.inactive { opacity: 0.6; }
        .aplan-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
        .aplan-card-icon { width: 36px; height: 36px; border-radius: 9px; background: var(--highlight); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; color: var(--accent); }
        .aplan-card-name { font-family: 'Fraunces', serif; font-size: 1.2rem; font-weight: 700; color: var(--dark); margin-bottom: 4px; letter-spacing: -0.02em; }
        .aplan-card-slug { font-size: 0.72rem; color: var(--muted); font-weight: 300; }
        .aplan-card-price { font-family: 'Fraunces', serif; font-size: 1.6rem; font-weight: 700; color: var(--dark); margin-bottom: 4px; }
        .aplan-card-price span { font-family: 'DM Sans', sans-serif; font-size: 0.8rem; font-weight: 300; color: var(--muted); }
        .aplan-card-desc { font-size: 0.82rem; font-weight: 300; color: #4a6358; line-height: 1.6; margin-bottom: 16px; }
        .aplan-card-specs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }
        .aplan-spec { background: var(--bg); border-radius: 8px; padding: 8px 10px; font-size: 0.75rem; }
        .aplan-spec-label { color: var(--muted); font-weight: 300; display: block; }
        .aplan-spec-value { color: var(--dark); font-weight: 600; display: block; margin-top: 1px; }
        .aplan-card-actions { display: flex; gap: 8px; }
        .aplan-action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.78rem; font-weight: 500; cursor: pointer; border: 1.5px solid var(--border); background: transparent; color: var(--dark); transition: background 0.15s, border-color 0.15s; }
        .aplan-action-btn:hover { background: var(--highlight); border-color: var(--accent); }
        .aplan-status-badge { font-size: 0.68rem; font-weight: 700; padding: 3px 9px; border-radius: 100px; }

        .skeleton { background: linear-gradient(90deg,#e0e0e0 25%,#f0f0f0 50%,#e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        @media (max-width: 900px) {
          .aplans-grid { grid-template-columns: 1fr; }
          .aplans-form-grid { grid-template-columns: 1fr; }
          .aplans-form-grid-3 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="aplans-header">
        <div>
          <h1 className="aplans-title">Manage <em>Plans</em></h1>
          <p className="aplans-sub">Kelola paket hosting yang tersedia untuk client.</p>
        </div>
        <button className="aplans-add-btn" onClick={() => { setShowAdd(true); setEditingId(null); setForm(emptyPlan); }}>
          <Plus size={15} /> Tambah Plan
        </button>
      </div>

      {/* FORM */}
      {(showAdd || editingId) && (
        <div className="aplans-form">
          <div className="aplans-form-title">{editingId ? 'Edit Plan' : 'Tambah Plan Baru'}</div>
          <div className="aplans-form-grid">
            <Field label="Nama Plan">
              <Input value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} placeholder="Starter" />
            </Field>
            <Field label="Slug (unik)">
              <Input value={form.slug} onChange={(e: any) => setForm({ ...form, slug: e.target.value })} placeholder="starter" />
            </Field>
          </div>
          <Field label="Deskripsi">
            <Input value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} placeholder="Cocok untuk..." />
          </Field>
          <div className="aplans-form-grid-3">
            <Field label="Harga/Bulan (Rp)">
              <Input type="number" value={form.price_monthly} onChange={(e: any) => setForm({ ...form, price_monthly: Number(e.target.value) })} />
            </Field>
            <Field label="Max Sites">
              <Input type="number" value={form.max_sites} onChange={(e: any) => setForm({ ...form, max_sites: Number(e.target.value) })} />
            </Field>
            <Field label="Max Databases">
              <Input type="number" value={form.max_databases} onChange={(e: any) => setForm({ ...form, max_databases: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="aplans-form-grid">
            <Field label="Storage (GB)">
              <Input type="number" value={form.storage_gb} onChange={(e: any) => setForm({ ...form, storage_gb: Number(e.target.value) })} />
            </Field>
            <Field label="Status">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 4 }}>
                <button
                  onClick={() => setForm({ ...form, is_active: !form.is_active })}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: form.is_active ? 'var(--accent)' : 'var(--muted)', padding: 0 }}
                >
                  {form.is_active ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                </button>
                <span style={{ fontSize: '0.875rem', color: form.is_active ? 'var(--dark)' : 'var(--muted)' }}>
                  {form.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
            </Field>
          </div>
          <div className="aplans-form-actions">
            <button className="aplans-save-btn" onClick={handleSave} disabled={saving}>
              <Save size={14} /> {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button className="aplans-cancel-btn" onClick={handleCancel}>
              <X size={14} /> Batal
            </button>
          </div>
        </div>
      )}

      {/* PLANS GRID */}
      {loading ? (
        <div className="aplans-grid">
          {[1,2,3].map(i => <div key={i} className="aplan-card"><div className="skeleton" style={{ height: 200 }} /></div>)}
        </div>
      ) : (
        <div className="aplans-grid">
          {plans.map((plan) => (
            <div key={plan.id} className={`aplan-card ${!plan.is_active ? 'inactive' : ''}`}>
              <div className="aplan-card-top">
                <div className="aplan-card-icon"><Package size={16} /></div>
                <span
                  className="aplan-status-badge"
                  style={{ background: plan.is_active ? '#dcfce7' : '#f3f4f6', color: plan.is_active ? '#166534' : '#374151' }}
                >
                  {plan.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              <div className="aplan-card-name">{plan.name}</div>
              <div className="aplan-card-slug">/{plan.slug}</div>
              <div className="aplan-card-price">
                {formatPrice(plan.price_monthly)} <span>/bulan</span>
              </div>
              <div className="aplan-card-desc">{plan.description}</div>
              <div className="aplan-card-specs">
                <div className="aplan-spec">
                  <span className="aplan-spec-label">Sites</span>
                  <span className="aplan-spec-value">{plan.max_sites}</span>
                </div>
                <div className="aplan-spec">
                  <span className="aplan-spec-label">Database</span>
                  <span className="aplan-spec-value">{plan.max_databases}</span>
                </div>
                <div className="aplan-spec">
                  <span className="aplan-spec-label">Storage</span>
                  <span className="aplan-spec-value">{plan.storage_gb} GB</span>
                </div>
                <div className="aplan-spec">
                  <span className="aplan-spec-label">Diskon NIM</span>
                  <span className="aplan-spec-value">{formatPrice(plan.price_monthly * 0.5)}</span>
                </div>
              </div>
              <div className="aplan-card-actions">
                <button className="aplan-action-btn" onClick={() => handleEdit(plan)}>
                  <Edit2 size={12} /> Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}