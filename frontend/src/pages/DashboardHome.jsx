import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, FileText, Users, TrendingUp, Plus, ArrowRight, Crown, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getJobStats, getJobs } from '../utils/api';


const COLORS = { Applied: '#3b82f6', Interview: '#f59e0b', Selected: '#22d3a0', Rejected: '#ef4444' };
const STATUS_VAR = { Applied: 'blue', Interview: 'amber', Selected: 'green', Rejected: 'red' };

function DonutChart({ data, total }) {
  const R = 54, cx = 64, cy = 64, stroke = 14;
  const circumference = 2 * Math.PI * R;
  let offset = 0;
  const slices = data.filter(d => d.count > 0).map(d => {
    const dash = (d.count / total) * circumference;
    const gap  = circumference - dash;
    const s = { ...d, dash, gap, offset };
    offset += dash;
    return s;
  });

  return (
    <svg width={128} height={128} viewBox="0 0 128 128">
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--bg-elevated)" strokeWidth={stroke} />
      {slices.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={R} fill="none"
          stroke={COLORS[s._id] || '#888'} strokeWidth={stroke}
          strokeDasharray={`${s.dash} ${s.gap}`}
          strokeDashoffset={-s.offset} strokeLinecap="round"
          style={{ transform: 'rotate(-90deg)', transformOrigin: '64px 64px', transition: 'stroke-dasharray 0.6s ease' }}
        />
      ))}
      <text x={cx} y={cy - 5} textAnchor="middle" fill="var(--text)" fontSize={22} fontWeight={800} fontFamily="Syne,sans-serif">{total}</text>
      <text x={cx} y={cy + 13} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>total</text>
    </svg>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats]   = useState({ stats: [], total: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getJobStats(), getJobs({ page: 1, limit: 5, sortBy: 'createdAt', order: 'desc' })])
      .then(([s, j]) => { setStats(s.data); setRecent(j.data.jobs); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getCount = (s) => stats.stats.find(x => x._id === s)?.count || 0;
  const cards = [
    { status: 'Applied',   icon: '📤', label: 'Sent'       },
    { status: 'Interview', icon: '🎤', label: 'Interviews' },
    { status: 'Selected',  icon: '🎉', label: 'Offers'     },
    { status: 'Rejected',  icon: '❌', label: 'Rejected'   },
  ];
  const cr = stats.total > 0 ? Math.round((getCount('Selected') / stats.total) * 100) : 0;

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, marginBottom: 4 }}>Hey, {user?.name?.split(' ')[0]} 👋</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          {loading ? 'Loading your dashboard…' : `${stats.total} application${stats.total !== 1 ? 's' : ''} tracked · ${cr}% offer rate`}
        </p>
      </div>

      {/* Upgrade banner */}
      {!user?.isPremium && (
        <div style={{ background: 'linear-gradient(135deg,rgba(245,158,11,.08),rgba(108,99,255,.08))', border: '1px solid rgba(245,158,11,.22)', borderRadius: 'var(--radius-lg)', padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Crown size={20} style={{ color: 'var(--premium)', flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Unlock Premium</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Unlimited jobs, resume downloads &amp; community posting</div>
            </div>
          </div>
          <Link to="/dashboard/pricing" className="btn btn-premium btn-sm">Upgrade ₹499/yr</Link>
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14, marginBottom: 24 }}>
        {loading ? Array(4).fill(0).map((_,i) => (
          <div key={i} className="card" style={{ padding: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', marginBottom: 10, animation: 'pulse 1.4s ease infinite' }} />
            <div style={{ width: '55%', height: 34, borderRadius: 6, background: 'var(--bg-elevated)', marginBottom: 6, animation: 'pulse 1.4s ease infinite' }} />
            <div style={{ width: '70%', height: 11, borderRadius: 4, background: 'var(--bg-elevated)', animation: 'pulse 1.4s ease infinite' }} />
          </div>
        ))
          : cards.map(c => (
            <div key={c.status} className="card" style={{ position: 'relative', overflow: 'hidden', padding: '20px' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{c.icon}</div>
              <div style={{ fontSize: 34, fontWeight: 800, fontFamily: 'var(--font-display)', color: `var(--${STATUS_VAR[c.status]})`, lineHeight: 1 }}>{getCount(c.status)}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{c.label}</div>
              <div style={{ position: 'absolute', right: -12, bottom: -12, width: 56, height: 56, borderRadius: '50%', background: `var(--${STATUS_VAR[c.status]}-dim)`, opacity: 0.6 }} />
            </div>
          ))}
      </div>

      {/* Analytics row */}
      {!loading && stats.total > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 16, marginBottom: 24 }}>
          {/* Donut */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '20px 12px' }}>
            <DonutChart data={stats.stats} total={stats.total} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 10px', justifyContent: 'center' }}>
              {cards.map(c => getCount(c.status) > 0 && (
                <div key={c.status} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text-muted)' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS[c.status] }} />
                  {c.status}
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontSize: 15 }}>Pipeline Breakdown</h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stats.total} total</span>
            </div>
            <div style={{ display: 'flex', borderRadius: 6, overflow: 'hidden', height: 7, gap: 2, marginBottom: 16 }}>
              {cards.map(c => {
                const pct = stats.total > 0 ? (getCount(c.status) / stats.total) * 100 : 0;
                return pct > 0 ? <div key={c.status} style={{ height: '100%', width: `${pct}%`, background: COLORS[c.status], borderRadius: 3 }} title={`${c.status}: ${getCount(c.status)}`} /> : null;
              })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {cards.map(c => {
                const count = getCount(c.status);
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={c.status} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS[c.status], flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', flex: 1 }}>{c.status}</span>
                    <div style={{ width: 80, height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: COLORS[c.status], borderRadius: 2, transition: 'width .6s ease' }} />
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 22, textAlign: 'right' }}>{count}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--green-dim)', border: '1px solid rgba(34,211,160,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: 'var(--green)' }}>
                <strong>{cr}%</strong> offer conversion rate {cr >= 15 ? '🔥' : cr >= 5 ? '💪' : ''}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--text-muted)' }}>Quick Actions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12, marginBottom: 28 }}>
        {[
          { to: '/dashboard/jobs',      label: 'Add a Job',       sub: 'Track a new application',  icon: <Plus size={16} />,       color: 'var(--accent)', bg: 'var(--accent-glow)' },
          { to: '/dashboard/resume',    label: 'Edit Resume',      sub: 'Build & download PDF',     icon: <FileText size={16} />,   color: 'var(--green)',  bg: 'var(--green-dim)'  },
          { to: '/dashboard/community', label: 'Community',        sub: 'Real interview stories',   icon: <Users size={16} />,      color: 'var(--amber)',  bg: 'var(--amber-dim)'  },
          { to: '/dashboard/jobs',      label: 'All Jobs',         sub: `${stats.total} tracked`,   icon: <TrendingUp size={16} />, color: 'var(--blue)',   bg: 'var(--blue-dim)'   },
        ].map((a, i) => (
          <Link key={i} to={a.to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', cursor: 'pointer' }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: a.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: a.color, flexShrink: 0 }}>{a.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{a.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.sub}</div>
              </div>
              <ArrowRight size={13} style={{ color: 'var(--text-dim)', flexShrink: 0 }} />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent applications */}
      {recent.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-muted)' }}>Recent Applications</h2>
            <Link to="/dashboard/jobs" style={{ fontSize: 13, color: 'var(--accent)' }}>View all →</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recent.map(job => (
              <div key={job._id} className="card" style={{ padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: 'var(--accent)', flexShrink: 0 }}>
                  {job.company[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.company}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{job.role}</div>
                </div>
                <span className={`badge badge-${job.status.toLowerCase()}`} style={{ fontSize: 11, flexShrink: 0 }}>{job.status}</span>
                <span style={{ fontSize: 11, color: 'var(--text-dim)', flexShrink: 0 }}>
                  {new Date(job.applicationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
