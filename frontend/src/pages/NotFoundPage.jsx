import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', textAlign: 'center', padding: 32 }}>
      <div style={{ fontSize: 120, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--accent)', lineHeight: 1, marginBottom: 16, opacity: .8 }}>404</div>
      <h1 style={{ fontSize: 24, marginBottom: 10 }}>Page Not Found</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: 340, marginBottom: 32, lineHeight: 1.7 }}>
        This page went to a job interview and never came back.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
        <button className="btn btn-ghost" onClick={() => window.history.back()}>Go Back</button>
      </div>
    </div>
  );
}
