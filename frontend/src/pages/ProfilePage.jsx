import React, { useState } from 'react';
import { User, Mail, Crown, Download, Briefcase, Calendar, Save, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../utils/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm]   = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [saving, setSaving] = useState(false);
  const [tab, setTab]     = useState('profile');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const TABS = [
    { id: 'profile',      label: 'Profile'           },
    { id: 'account',      label: 'Account & Security'},
    { id: 'subscription', label: 'Subscription'      },
  ];

  return (
    <div className="fade-in" style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>Settings</h1>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 3, marginBottom: 24, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: 4 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '8px 14px', borderRadius: 7, border: 'none',
            fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
            background: tab === t.id ? 'var(--bg-elevated)' : 'transparent',
            color:      tab === t.id ? 'var(--text)'         : 'var(--text-muted)',
          }}>{t.label}</button>
        ))}
      </div>

      {/* ── Profile tab ───────────────────────────── */}
      {tab === 'profile' && (
        <div className="fade-in">
          <div className="card">
            {/* Avatar row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24 }}>
              <div style={{
                width: 68, height: 68, borderRadius: '50%',
                background: form.avatar ? 'transparent' : 'var(--accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, fontWeight: 700, color: '#fff', flexShrink: 0,
                overflow: 'hidden', border: '2px solid var(--border)',
              }}>
                {form.avatar
                  ? <img src={form.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                  : initials}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 17 }}>{user?.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{user?.email}</div>
                {user?.isPremium && <span className="badge badge-premium" style={{ marginTop: 6 }}><Crown size={10} /> Premium</span>}
              </div>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" required />
              </div>
              <div className="form-group">
                <label className="form-label">Avatar URL</label>
                <input value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} placeholder="https://example.com/avatar.jpg" />
                <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Paste a direct image URL (GitHub, Gravatar, etc.)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" /> : <Save size={14} />} Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Account tab ───────────────────────────── */}
      {tab === 'account' && (
        <div className="fade-in">
          <div className="card" style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, marginBottom: 18 }}>Account Information</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: <User size={15} />,     label: 'Name',         value: user?.name },
                { icon: <Mail size={15} />,     label: 'Email',        value: user?.email },
                { icon: <Calendar size={15} />, label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
                { icon: <Briefcase size={15} />,label: 'Jobs Tracked', value: `${user?.jobCount || '—'} applications` },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'var(--bg-elevated)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{item.icon}</div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 1 }}>{item.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
              <Shield size={16} style={{ color: 'var(--accent)' }} />
              <h3 style={{ fontSize: 15 }}>Security</h3>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.7 }}>
              Your password is stored as a bcrypt hash (12 rounds). To change it, re-register or add a password-change route in the backend.
            </p>
            <div style={{ padding: '10px 14px', background: 'var(--green-dim)', border: '1px solid rgba(34,211,160,.2)', borderRadius: 8, fontSize: 13, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 8 }}>
              ✓ Password securely hashed with bcrypt (12 rounds)
            </div>
          </div>
        </div>
      )}

      {/* ── Subscription tab ──────────────────────── */}
      {tab === 'subscription' && (
        <div className="fade-in">
          <div className="card" style={{
            marginBottom: 14,
            background: user?.isPremium ? 'linear-gradient(135deg,rgba(245,158,11,.07),rgba(108,99,255,.07))' : undefined,
            border:     user?.isPremium ? '1px solid rgba(245,158,11,.22)' : undefined,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ width: 50, height: 50, borderRadius: '50%', background: user?.isPremium ? 'var(--premium-dim)' : 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                {user?.isPremium ? '👑' : '🔒'}
              </div>
              <div>
                <h3 style={{ fontSize: 17 }}>{user?.isPremium ? 'Premium Plan' : 'Free Plan'}</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {user?.isPremium
                    ? `Active until ${user.premiumExpiresAt ? new Date(user.premiumExpiresAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}`
                    : 'Upgrade for unlimited access'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 20 }}>
              {[
                { icon: <Briefcase size={14} />, label: 'Job Applications',   value: user?.isPremium ? 'Unlimited' : 'Up to 10',                       ok: true              },
                { icon: <Download size={14} />,  label: 'Resume Downloads',    value: user?.isPremium ? 'Unlimited' : `${user?.resumeDownloads || 0}/3 used`, ok: user?.isPremium || (user?.resumeDownloads || 0) < 3 },
                { icon: <Crown size={14} />,     label: 'Community Posting',   value: user?.isPremium ? 'Enabled'   : 'Premium only',                   ok: user?.isPremium   },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 14px', background: 'var(--bg-elevated)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--text-muted)', fontSize: 13 }}>
                    {item.icon} {item.label}
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: item.ok ? 'var(--green)' : 'var(--red)' }}>{item.value}</span>
                </div>
              ))}
            </div>

            {!user?.isPremium && (
              <a href="/dashboard/pricing" className="btn btn-premium" style={{ width: '100%', justifyContent: 'center' }}>
                <Crown size={15} /> Upgrade to Premium — ₹499/year
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
