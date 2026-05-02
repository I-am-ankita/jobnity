import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, FileText, Users, Zap, User, LogOut, Menu, X, Crown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/dashboard',           label: 'Overview',      icon: LayoutDashboard, end: true },
  { to: '/dashboard/jobs',      label: 'Job Tracker',   icon: Briefcase },
  { to: '/dashboard/resume',    label: 'Resume Builder',icon: FileText },
  { to: '/dashboard/community', label: 'Community',     icon: Users },
  { to: '/dashboard/pricing',   label: 'Upgrade',       icon: Zap, premium: true },
];

const linkStyle = (active, premium) => ({
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '8px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500,
  textDecoration: 'none', transition: 'all .15s',
  background: active ? 'var(--accent-glow)' : 'transparent',
  color:  active ? 'var(--accent-light)' : premium ? 'var(--amber)' : 'var(--text-muted)',
  border: active ? '1px solid rgba(108,99,255,.2)' : '1px solid transparent',
});

function Sidebar({ close, user, onLogout }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-display)', color: '#fff' }}>J</div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19 }}>Jobnity</span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {NAV.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end} onClick={close}
            style={({ isActive }) => linkStyle(isActive, item.premium)}>
            <item.icon size={16} />
            {item.label}
            {item.premium && !user?.isPremium && <Crown size={12} style={{ marginLeft: 'auto', opacity: .7 }} />}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '10px 8px', borderTop: '1px solid var(--border)' }}>
        {user?.isPremium && (
          <div style={{ padding: '7px 12px', borderRadius: 8, background: 'var(--premium-dim)', border: '1px solid rgba(245,158,11,.2)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Crown size={12} style={{ color: 'var(--premium)' }} />
            <span style={{ fontSize: 11, color: 'var(--premium)', fontWeight: 600 }}>Premium Active</span>
          </div>
        )}
        <NavLink to="/dashboard/profile" onClick={close} style={({ isActive }) => ({ ...linkStyle(isActive, false), marginBottom: 2 })}>
          <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          </div>
        </NavLink>
        <button onClick={onLogout} style={{ ...linkStyle(false, false), border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--red-dim)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Desktop sidebar */}
      <aside style={{ width: 228, flexShrink: 0, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', height: '100vh', position: 'sticky', top: 0 }} className="desk-sidebar">
        <Sidebar close={() => {}} user={user} onLogout={handleLogout} />
      </aside>

      {/* Mobile top bar */}
      <div className="mob-bar" style={{ display: 'none', position: 'fixed', top: 0, left: 0, right: 0, height: 52, background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 200 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff', fontSize: 14 }}>J</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17 }}>Jobnity</span>
        </div>
        <button className="btn-icon" onClick={() => setOpen(!open)}>{open ? <X size={17} /> : <Menu size={17} />}</button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 150, background: 'rgba(0,0,0,.6)' }} onClick={() => setOpen(false)}>
          <div style={{ width: 228, height: '100%', background: 'var(--bg-card)', borderRight: '1px solid var(--border)', paddingTop: 52 }} onClick={e => e.stopPropagation()}>
            <Sidebar close={() => setOpen(false)} user={user} onLogout={handleLogout} />
          </div>
        </div>
      )}

      {/* Content */}
      <main style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px' }} className="content-pad">
          <Outlet />
        </div>
      </main>

      <style>{`
        @media (min-width: 769px) { .desk-sidebar { display: block !important; } }
        @media (max-width: 768px) { .mob-bar { display: flex !important; } .content-pad { padding: 68px 16px 24px !important; } .desk-sidebar { display: none !important; } }
      `}</style>
    </div>
  );
}
