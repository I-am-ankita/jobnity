import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, FileText, Users, Zap, Check, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 48px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'rgba(10,10,15,.9)', backdropFilter: 'blur(12px)', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#fff', fontSize: 17 }}>J</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20 }}>Jobnity</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/login"    className="btn btn-ghost btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '90px 32px 72px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 300, background: 'radial-gradient(ellipse, rgba(108,99,255,.13) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <h1 style={{ fontSize: 'clamp(38px,7vw,76px)', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1.06, marginBottom: 22 }}>
          Your Job Search,<br /><span style={{ color: 'var(--accent)' }}>Supercharged.</span>
        </h1>
        <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Track applications, build your resume, and learn from real interview experiences — all in one place.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary btn-lg">Start Free <ArrowRight size={17} /></Link>
          <Link to="/login"    className="btn btn-ghost  btn-lg">Sign In</Link>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '0 48px 72px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 16 }}>
          {[
            { icon: <Briefcase size={26} />, color: 'var(--accent)', bg: 'var(--accent-glow)', title: 'Job Tracker',     desc: 'Track every application with status, notes, and analytics. Never lose track of your pipeline.' },
            { icon: <FileText  size={26} />, color: 'var(--green)',  bg: 'var(--green-dim)',   title: 'Resume Builder',  desc: 'Build a professional resume with live preview and download it as a PDF instantly.' },
            { icon: <Users     size={26} />, color: 'var(--amber)',  bg: 'var(--amber-dim)',   title: 'Community',       desc: 'Read real interview experiences from others. Know what to expect before you walk in.' },
            { icon: <Zap       size={26} />, color: 'var(--red)',    bg: 'var(--red-dim)',     title: 'Premium',         desc: 'Unlock unlimited jobs, resume downloads, and the ability to share your own experiences.' },
          ].map((f, i) => (
            <div key={i} className="card">
              <div style={{ width: 50, height: 50, borderRadius: 12, background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: f.color, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 17, marginBottom: 7 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '0 32px 80px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 32, marginBottom: 8 }}>Simple Pricing</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 40 }}>Start free, upgrade when you need more.</p>
        <div style={{ display: 'flex', gap: 18, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'stretch' }}>
          {[
            { name: 'Free', price: '₹0', sub: 'forever', features: ['10 job applications','3 resume downloads','Browse community posts','Basic resume builder'], hot: false },
            { name: 'Premium', price: '₹499', sub: 'per year', features: ['Unlimited job applications','Unlimited resume downloads','Post interview experiences','Priority support'], hot: true },
          ].map((p, i) => (
            <div key={i} className="card" style={{ width: 290, position: 'relative', border: p.hot ? '1px solid var(--accent)' : undefined, boxShadow: p.hot ? '0 0 36px var(--accent-glow)' : undefined, display: 'flex', flexDirection: 'column' }}>
              {p.hot && <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent)', color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 12px', borderRadius: 20 }}>Most Popular</div>}
              <h3 style={{ fontSize: 20, marginBottom: 4 }}>{p.name}</h3>
              <div style={{ fontSize: 38, fontWeight: 800, fontFamily: 'var(--font-display)', margin: '10px 0 2px' }}>{p.price}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 20 }}>{p.sub}</div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 22, flex: 1 }}>
                {p.features.map((f, j) => (
                  <li key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                    <Check size={13} style={{ color: 'var(--green)', flexShrink: 0 }} />{f}
                  </li>
                ))}
              </ul>
              <Link to="/register" className={`btn ${p.hot ? 'btn-primary' : 'btn-ghost'}`} style={{ justifyContent: 'center' }}>Get Started</Link>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ textAlign: 'center', padding: 32, borderTop: '1px solid var(--border)', color: 'var(--text-dim)', fontSize: 13 }}>
        © 2024 Jobnity · Built for job seekers
      </footer>
    </div>
  );
}
