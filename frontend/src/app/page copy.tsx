"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Plan } from "@/types";

const features = [
  {
    icon: "🚀",
    title: "Deploy Cepat",
    desc: "Website kamu online dalam hitungan menit, tanpa ribet konfigurasi server.",
  },
  {
    icon: "💸",
    title: "Harga Mahasiswa",
    desc: "Mulai Rp 25.000/bulan — lebih murah dari kopi kekinian favoritmu.",
  },
  {
    icon: "🛡️",
    title: "SSL Gratis",
    desc: "Setiap hosting sudah dilengkapi HTTPS otomatis. Aman dan terpercaya.",
  },
  {
    icon: "📦",
    title: "Database MySQL",
    desc: "Sudah termasuk database siap pakai untuk project PHP, Laravel, dan lainnya.",
  },
  {
    icon: "🎓",
    title: "Diskon Mahasiswa UBSI",
    desc: "Punya NIM UBSI Bogor? Daftar dan dapatkan diskon 50% untuk semua paket!",
  },
  {
    icon: "🛠️",
    title: "Support Aktif",
    desc: "Tim kami siap bantu kamu lewat Discord & WhatsApp.",
  },
];

function formatRupiah(num: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
}

export default function LandingPage() {
  const router = useRouter();
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    api.get('/plans')
      .then(res => setPlans(res.data))
      .catch(() => {
        // fallback static plans kalau API gagal
        setPlans([
          { id:1, name:"Starter", slug:"starter", description:"Cocok untuk tugas kuliah dan portfolio pribadi.", price_monthly:25000, original_price:25000, final_price:25000, discount_active:false, max_sites:1, max_databases:1, storage_gb:1, is_active:true },
          { id:2, name:"Personal", slug:"personal", description:"Untuk project pribadi dengan domain sendiri.", price_monthly:75000, original_price:75000, final_price:75000, discount_active:false, max_sites:1, max_databases:1, storage_gb:5, is_active:true },
          { id:3, name:"Business", slug:"business", description:"Untuk UMKM dan project yang butuh lebih banyak resource.", price_monthly:150000, original_price:150000, final_price:150000, discount_active:false, max_sites:1, max_databases:3, storage_gb:10, is_active:true },
        ]);
      })
      .finally(() => setLoadingPlans(false));
  }, []);

  return (
    <div className="landing-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,300&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .landing-root { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--dark); min-height: 100vh; overflow-x: hidden; }
        nav { position: sticky; top: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 18px 48px; background: var(--bg); border-bottom: 1.5px solid var(--border); }
        .nav-logo { display: flex; align-items: center; gap: 10px; font-family: 'Fraunces', serif; font-size: 1.35rem; font-weight: 700; color: var(--dark); text-decoration: none; letter-spacing: -0.02em; cursor: pointer; }
        .nav-logo svg { width: 28px; height: 28px; }
        .nav-links { display: flex; gap: 32px; list-style: none; align-items: center; }
        .nav-links a { font-size: 0.9rem; font-weight: 500; color: var(--accent); text-decoration: underline; text-underline-offset: 3px; transition: color 0.2s; cursor: pointer; }
        .nav-links a:hover { color: var(--dark); }
        .nav-cta { background: var(--dark); color: var(--bg) !important; text-decoration: none !important; padding: 9px 22px; border-radius: 100px; font-size: 0.88rem; font-weight: 600; transition: background 0.2s, transform 0.15s; }
        .nav-cta:hover { background: var(--mid) !important; transform: translateY(-1px); }
        .diag-bg { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
        .diag-bg line { stroke: var(--muted); stroke-width: 1.5; opacity: 0.45; }
        .hero { position: relative; min-height: 92vh; display: flex; flex-direction: column; justify-content: center; padding: 80px 48px 60px; border-bottom: 1.5px solid var(--border); overflow: hidden; }
        .hero-inner { position: relative; z-index: 2; max-width: 680px; }
        .hero-badge { display: inline-flex; align-items: center; gap: 7px; background: var(--highlight); border: 1px solid var(--muted); color: var(--mid); font-size: 0.78rem; font-weight: 600; padding: 5px 14px; border-radius: 100px; margin-bottom: 28px; letter-spacing: 0.04em; text-transform: uppercase; }
        .hero-badge::before { content: ''; width: 7px; height: 7px; background: var(--accent); border-radius: 50%; }
        .hero h1 { font-family: 'Fraunces', serif; font-size: clamp(2.8rem, 6vw, 5rem); font-weight: 700; line-height: 1.05; letter-spacing: -0.03em; margin-bottom: 28px; color: var(--dark); }
        .hero h1 em { font-style: italic; color: var(--accent); }
        .hero p { font-size: 1.1rem; font-weight: 300; line-height: 1.7; color: #4a6358; max-width: 520px; margin-bottom: 40px; }
        .hero-actions { display: flex; gap: 16px; flex-wrap: wrap; }
        .btn-primary { background: var(--dark); color: var(--bg); border: none; padding: 14px 32px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.95rem; font-weight: 600; cursor: pointer; transition: background 0.2s, transform 0.15s, box-shadow 0.2s; box-shadow: 0 4px 20px rgba(30,58,47,0.18); }
        .btn-primary:hover { background: var(--mid); transform: translateY(-2px); box-shadow: 0 8px 28px rgba(30,58,47,0.25); }
        .btn-outline { background: transparent; color: var(--dark); border: 1.5px solid var(--dark); padding: 14px 32px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.95rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.15s; }
        .btn-outline:hover { background: var(--highlight); transform: translateY(-2px); }
        .hero-scroll { position: absolute; bottom: 36px; left: 48px; display: flex; align-items: center; gap: 10px; font-size: 0.78rem; font-weight: 500; color: var(--muted); letter-spacing: 0.1em; text-transform: uppercase; z-index: 2; }
        .hero-scroll::before { content: ''; width: 36px; height: 1px; background: var(--muted); }
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 1.5px solid var(--border); }
        .stat-item { padding: 40px 48px; border-right: 1.5px solid var(--border); }
        .stat-item:last-child { border-right: none; }
        .stat-number { font-family: 'Fraunces', serif; font-size: 2.8rem; font-weight: 700; color: var(--dark); line-height: 1; margin-bottom: 6px; }
        .stat-label { font-size: 0.85rem; font-weight: 400; color: var(--accent); }
        section { padding: 80px 48px; border-bottom: 1.5px solid var(--border); position: relative; overflow: hidden; }
        .section-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 16px; }
        .section-title { font-family: 'Fraunces', serif; font-size: clamp(1.8rem, 3.5vw, 2.8rem); font-weight: 600; line-height: 1.15; letter-spacing: -0.025em; color: var(--dark); margin-bottom: 12px; }
        .section-title em { font-style: italic; color: var(--accent); }
        .section-sub { font-size: 1rem; font-weight: 300; color: #4a6358; line-height: 1.7; max-width: 520px; margin-bottom: 56px; }
        .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center; }
        .about-visual { background: var(--dark); border-radius: 16px; aspect-ratio: 4/3; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative; }
        .about-visual-text { font-family: 'Fraunces', serif; font-size: 5rem; font-weight: 700; color: rgba(255,255,255,0.08); letter-spacing: -0.05em; user-select: none; }
        .about-visual-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-end; padding: 28px; }
        .about-tag { background: var(--highlight); color: var(--mid); font-size: 0.78rem; font-weight: 600; padding: 5px 12px; border-radius: 6px; display: inline-block; margin-bottom: 12px; width: fit-content; }
        .about-caption { color: rgba(255,255,255,0.85); font-size: 1rem; font-weight: 300; line-height: 1.6; }
        .about-points { list-style: none; display: flex; flex-direction: column; gap: 20px; margin-top: 8px; }
        .about-point { display: flex; gap: 14px; align-items: flex-start; }
        .about-point-icon { width: 36px; height: 36px; background: var(--highlight); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; margin-top: 2px; }
        .about-point-text strong { display: block; font-size: 0.95rem; font-weight: 600; color: var(--dark); margin-bottom: 2px; }
        .about-point-text span { font-size: 0.85rem; font-weight: 300; color: #4a6358; line-height: 1.6; }
        .features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5px; background: var(--border); border: 1.5px solid var(--border); border-radius: 16px; overflow: hidden; }
        .feature-card { background: var(--card-bg); padding: 36px 32px; transition: background 0.2s; }
        .feature-card:hover { background: var(--highlight); }
        .feature-icon { font-size: 1.8rem; margin-bottom: 16px; display: block; }
        .feature-title { font-family: 'Fraunces', serif; font-size: 1.1rem; font-weight: 600; color: var(--dark); margin-bottom: 8px; }
        .feature-desc { font-size: 0.88rem; font-weight: 300; color: #4a6358; line-height: 1.7; }
        .pricing-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 48px; flex-wrap: wrap; gap: 20px; }
        .pricing-note { font-size: 0.82rem; color: var(--muted); font-weight: 400; font-style: italic; }
        .plans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .plan-card { border: 1.5px solid var(--border); border-radius: 20px; padding: 36px 32px; background: var(--card-bg); cursor: pointer; transition: border-color 0.25s, transform 0.2s, box-shadow 0.25s, background 0.2s; position: relative; overflow: hidden; }
        .plan-card:hover, .plan-card.hovered { border-color: var(--accent); transform: translateY(-6px); box-shadow: 0 16px 48px rgba(30,58,47,0.12); background: #fff; }
        .plan-card.highlight { border-color: var(--dark); background: var(--dark); color: var(--bg); }
        .plan-card.highlight:hover, .plan-card.highlight.hovered { border-color: var(--accent); background: var(--mid); box-shadow: 0 16px 48px rgba(30,58,47,0.3); }
        .plan-popular { position: absolute; top: 20px; right: 20px; background: var(--highlight); color: var(--mid); font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 4px 10px; border-radius: 100px; }
        .plan-card.highlight .plan-popular { background: rgba(255,255,255,0.15); color: #d4ede1; }
        .plan-name { font-family: 'Fraunces', serif; font-size: 1.5rem; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.02em; }
        .plan-desc { font-size: 0.85rem; font-weight: 300; opacity: 0.7; line-height: 1.6; margin-bottom: 28px; }
        .plan-price { margin-bottom: 28px; }
        .plan-price .amount { font-family: 'Fraunces', serif; font-size: 2.2rem; font-weight: 700; letter-spacing: -0.03em; }
        .plan-price .period { font-size: 0.82rem; font-weight: 300; opacity: 0.6; margin-left: 4px; }
        .plan-price .original { font-size: 0.9rem; text-decoration: line-through; opacity: 0.5; display: block; margin-bottom: 2px; }
        .plan-price .discount-badge { font-size: 0.72rem; font-weight: 700; background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 100px; margin-left: 8px; }
        .plan-divider { height: 1px; background: var(--border); margin-bottom: 24px; }
        .plan-card.highlight .plan-divider { background: rgba(255,255,255,0.15); }
        .plan-features { list-style: none; display: flex; flex-direction: column; gap: 11px; margin-bottom: 32px; }
        .plan-feature-item { display: flex; align-items: center; gap: 10px; font-size: 0.88rem; font-weight: 400; }
        .plan-feature-item::before { content: ''; width: 16px; height: 16px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='7' fill='%233d7a5c' opacity='0.2'/%3E%3Cpath d='M5 8l2 2 4-4' stroke='%233d7a5c' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); background-size: contain; flex-shrink: 0; }
        .plan-card.highlight .plan-feature-item::before { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='7' fill='rgba(255,255,255,0.2)'/%3E%3Cpath d='M5 8l2 2 4-4' stroke='white' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); }
        .plan-btn { width: 100%; padding: 13px 20px; border-radius: 100px; border: 1.5px solid var(--dark); background: transparent; color: var(--dark); font-family: 'DM Sans', sans-serif; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: background 0.2s, color 0.2s, transform 0.15s; }
        .plan-btn:hover { background: var(--dark); color: var(--bg); transform: translateY(-1px); }
        .plan-card.highlight .plan-btn { background: var(--bg); color: var(--dark); border-color: var(--bg); }
        .plan-card.highlight .plan-btn:hover { background: var(--highlight); border-color: var(--highlight); }
        .nim-banner { background: var(--highlight); border: 1px solid var(--muted); border-radius: 12px; padding: 16px 24px; margin-bottom: 32px; display: flex; align-items: center; gap: 12px; font-size: 0.9rem; color: var(--mid); font-weight: 500; }
        .cta-section { background: var(--dark); color: var(--bg); text-align: center; border-bottom: none; }
        .cta-section .section-title { color: var(--bg); }
        .cta-section .section-sub { color: rgba(244,243,238,0.65); max-width: 560px; margin-left: auto; margin-right: auto; }
        .cta-section .section-label { color: var(--muted); }
        .cta-actions { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; margin-top: 40px; }
        .cta-btn-primary { background: var(--bg); color: var(--dark); border: none; padding: 14px 36px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.95rem; font-weight: 700; cursor: pointer; transition: background 0.2s, transform 0.15s; }
        .cta-btn-primary:hover { background: var(--highlight); transform: translateY(-2px); }
        .cta-btn-outline { background: transparent; color: var(--bg); border: 1.5px solid rgba(244,243,238,0.35); padding: 14px 36px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.95rem; font-weight: 500; cursor: pointer; transition: border-color 0.2s, transform 0.15s; }
        .cta-btn-outline:hover { border-color: var(--bg); transform: translateY(-2px); }
        footer { padding: 36px 48px; border-top: 1.5px solid rgba(244,243,238,0.12); background: var(--dark); display: flex; align-items: center; justify-content: space-between; }
        .footer-logo { display: flex; align-items: center; gap: 8px; font-family: 'Fraunces', serif; font-size: 1.1rem; font-weight: 700; color: var(--bg); }
        .footer-copy { font-size: 0.8rem; color: rgba(244,243,238,0.4); }
        .footer-links { display: flex; gap: 24px; list-style: none; }
        .footer-links a { font-size: 0.82rem; color: rgba(244,243,238,0.5); text-decoration: none; transition: color 0.2s; cursor: pointer; }
        .footer-links a:hover { color: var(--bg); }
        .skeleton { background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        @media (max-width: 768px) {
          nav { padding: 14px 20px; }
          .nav-links { display: none; }
          .hero { padding: 60px 20px 48px; min-height: 80vh; }
          .stats { grid-template-columns: 1fr; }
          .stat-item { border-right: none; border-bottom: 1.5px solid var(--border); padding: 28px 20px; }
          section { padding: 56px 20px; }
          .about-grid { grid-template-columns: 1fr; gap: 36px; }
          .features-grid { grid-template-columns: 1fr; }
          .plans-grid { grid-template-columns: 1fr; }
          footer { flex-direction: column; gap: 16px; text-align: center; padding: 28px 20px; }
          .footer-links { flex-wrap: wrap; justify-content: center; }
        }
      `}</style>

      {/* NAV */}
      <nav>
        <div className="nav-logo" onClick={() => router.push('/')}>
          <svg viewBox="0 0 28 28" fill="none"><path d="M14 3C14 3 6 9.5 6 17C6 21.4 9.6 25 14 25C18.4 25 22 21.4 22 17C22 9.5 14 3 14 3Z" fill="#2e5c45"/><path d="M14 10C14 10 10 13.5 10 17C10 19.2 11.8 21 14 21C16.2 21 18 19.2 18 17C18 13.5 14 10 14 10Z" fill="#8aad9a" opacity="0.5"/></svg>
          Hoster.i
        </div>
        <ul className="nav-links">
          <li><a href="#about">About</a></li>
          <li><a href="#features">Fitur</a></li>
          <li><a href="#pricing">Harga</a></li>
          <li><a onClick={() => router.push('/login')}>Masuk</a></li>
          <li><a className="nav-cta" onClick={() => router.push('/register')}>Daftar Gratis</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <div className="hero">
        <div className="diag-bg">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <line x1="5%" y1="25%" x2="25%" y2="75%" /><line x1="55%" y1="5%" x2="80%" y2="40%" />
            <line x1="25%" y1="80%" x2="55%" y2="100%" /><line x1="72%" y1="60%" x2="98%" y2="95%" />
          </svg>
        </div>
        <div className="hero-inner">
          <div className="hero-badge">Hosting untuk Pelajar & Mahasiswa</div>
          <h1>Website-mu <em>online</em>,<br />tanpa pusing<br />soal server.</h1>
          <p>Hoster.i menyediakan layanan hosting terjangkau khusus untuk mahasiswa dan pelajar. Deploy cepat, harga bersahabat, dan diskon 50% untuk mahasiswa UBSI Bogor!</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => router.push('/register')}>Daftar Gratis Sekarang →</button>
            <button className="btn-outline" onClick={() => router.push('/login')}>Masuk</button>
          </div>
        </div>
        <div className="hero-scroll">Scroll untuk lanjut</div>
      </div>

      {/* STATS */}
      <div className="stats">
        <div className="stat-item"><div className="stat-number">Rp 12rb</div><div className="stat-label">Mulai dari harga segini/bulan (diskon NIM)</div></div>
        <div className="stat-item"><div className="stat-number">50%</div><div className="stat-label">Diskon untuk mahasiswa UBSI Bogor</div></div>
        <div className="stat-item"><div className="stat-number">Laravel</div><div className="stat-label">Stack PHP, MySQL, Node.js siap pakai</div></div>
      </div>

      {/* ABOUT */}
      <section id="about">
        <div className="diag-bg" style={{opacity: 0.4}}>
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <line x1="5%" y1="25%" x2="25%" y2="75%" /><line x1="55%" y1="5%" x2="80%" y2="40%" />
            <line x1="25%" y1="80%" x2="55%" y2="100%" /><line x1="72%" y1="60%" x2="98%" y2="95%" />
          </svg>
        </div>
        <div style={{position: 'relative', zIndex: 2}}>
          <p className="section-label">Tentang Kami</p>
          <div className="about-grid">
            <div>
              <h2 className="section-title">Dibuat untuk<br /><em>generasi pelajar</em><br />yang ingin berkarya.</h2>
              <p className="section-sub">Kami tahu rasanya pengen bikin website tapi bingung soal hosting — mahal, ribet, atau takut salah config. Hoster.i hadir untuk menghapus hambatan itu.</p>
              <ul className="about-points">
                <li className="about-point">
                  <div className="about-point-icon">🎓</div>
                  <div className="about-point-text"><strong>Untuk Tugas & Portfolio</strong><span>Upload project web kampus kamu dengan mudah dan bagikan ke dosen atau rekruter.</span></div>
                </li>
                <li className="about-point">
                  <div className="about-point-icon">⚡</div>
                  <div className="about-point-text"><strong>Setup dalam Menit</strong><span>Tidak perlu konfigurasi server yang rumit. Daftar, pilih paket, online.</span></div>
                </li>
                <li className="about-point">
                  <div className="about-point-icon">💸</div>
                  <div className="about-point-text"><strong>Diskon Khusus Mahasiswa UBSI</strong><span>Punya NIM UBSI Bogor? Daftar dan langsung dapat diskon 50% untuk semua paket!</span></div>
                </li>
              </ul>
            </div>
            <div className="about-visual">
              <div className="about-visual-text">Hi</div>
              <div className="about-visual-overlay">
                <span className="about-tag">✦ Hosting Terjangkau</span>
                <p className="about-caption">"Setiap developer besar pernah mulai dari project kecil yang perlu tempat online."</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features">
        <div style={{position: 'relative', zIndex: 2}}>
          <p className="section-label">Fitur Unggulan</p>
          <h2 className="section-title">Semua yang kamu butuhkan,<br /><em>sudah tersedia.</em></h2>
          <p className="section-sub">Tidak perlu pusing nyari layanan tambahan. Semua fitur penting sudah kami siapkan dalam satu paket.</p>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <span className="feature-icon">{f.icon}</span>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing">
        <div style={{position: 'relative', zIndex: 2}}>
          <div className="pricing-header">
            <div>
              <p className="section-label">Paket Hosting</p>
              <h2 className="section-title">Pilih paket yang<br /><em>pas buat kamu.</em></h2>
            </div>
            <p className="pricing-note">Semua paket dapat SSL gratis & subdomain hoster.i</p>
          </div>

          <div className="nim-banner">
            🎉 <span>Mahasiswa UBSI Bogor? Daftar dengan NIM kamu dan dapatkan <strong>diskon 50%</strong> otomatis untuk semua paket!</span>
            <button className="btn-primary" style={{marginLeft: 'auto', padding: '8px 20px', fontSize: '0.85rem'}} onClick={() => router.push('/register')}>Daftar Sekarang</button>
          </div>

          {loadingPlans ? (
            <div className="plans-grid">
              {[1,2,3].map(i => (
                <div key={i} className="plan-card">
                  <div className="skeleton" style={{height: '24px', width: '60%', marginBottom: '12px'}}></div>
                  <div className="skeleton" style={{height: '16px', width: '90%', marginBottom: '28px'}}></div>
                  <div className="skeleton" style={{height: '40px', width: '70%', marginBottom: '28px'}}></div>
                  <div className="skeleton" style={{height: '120px', marginBottom: '28px'}}></div>
                  <div className="skeleton" style={{height: '44px', borderRadius: '100px'}}></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="plans-grid">
              {plans.map((plan) => (
                <div
                  key={plan.slug}
                  className={`plan-card ${plan.slug === 'personal' ? 'highlight' : ''} ${hoveredPlan === plan.slug ? 'hovered' : ''}`}
                  onMouseEnter={() => setHoveredPlan(plan.slug)}
                  onMouseLeave={() => setHoveredPlan(null)}
                >
                  {plan.slug === 'personal' && <span className="plan-popular">Terpopuler</span>}
                  <div className="plan-name">{plan.name}</div>
                  <div className="plan-desc">{plan.description}</div>
                  <div className="plan-price">
                    <span className="amount">{formatRupiah(plan.price_monthly)}</span>
                    <span className="period">/ bulan</span>
                    <div style={{marginTop: '6px', fontSize: '0.8rem', color: plan.slug === 'personal' ? 'rgba(244,243,238,0.7)' : 'var(--accent)'}}>
                      atau {formatRupiah(plan.price_monthly * 0.5)}/bln dengan NIM UBSI 🎉
                    </div>
                  </div>
                  <div className="plan-divider"></div>
                  <ul className="plan-features">
                    <li className="plan-feature-item">{plan.storage_gb} GB Storage</li>
                    <li className="plan-feature-item">{plan.max_sites} Website</li>
                    <li className="plan-feature-item">{plan.max_databases} Database MySQL</li>
                    <li className="plan-feature-item">SSL Gratis (HTTPS)</li>
                    <li className="plan-feature-item">Subdomain erri.online</li>
                    <li className="plan-feature-item">Support via WhatsApp</li>
                  </ul>
                  <button className="plan-btn" onClick={() => router.push('/register')}>
                    Pilih Paket {plan.name}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <p className="section-label">Siap Mulai?</p>
        <h2 className="section-title" style={{marginBottom: '0'}}>
          Bikin website-mu <em style={{color: 'var(--muted)'}}>online</em><br />hari ini juga.
        </h2>
        <p className="section-sub">
          Bergabung dengan pelajar yang sudah mempercayakan project web mereka ke Hoster.i. Daftar gratis, tidak perlu kartu kredit.
        </p>
        <div className="cta-actions">
          <button className="cta-btn-primary" onClick={() => router.push('/register')}>Daftar Gratis Sekarang →</button>
          <button className="cta-btn-outline" onClick={() => router.push('/login')}>Sudah punya akun? Masuk</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">
          <svg width="20" height="20" viewBox="0 0 28 28" fill="none"><path d="M14 3C14 3 6 9.5 6 17C6 21.4 9.6 25 14 25C18.4 25 22 21.4 22 17C22 9.5 14 3 14 3Z" fill="#8aad9a"/></svg>
          Hoster.i
        </div>
        <p className="footer-copy">© 2026 Hoster.i — Hosting untuk pelajar Indonesia</p>
        <ul className="footer-links">
          <li><a href="#about">About</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a onClick={() => router.push('/login')}>Login</a></li>
          <li><a onClick={() => router.push('/register')}>Register</a></li>
        </ul>
      </footer>
    </div>
  );
}