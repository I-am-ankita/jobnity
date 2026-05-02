import React, { useState } from 'react';
import { Check, Crown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { activateDemoPremium } from '../utils/api';

const FREE_FEATURES    = ['10 job application entries','3 resume PDF downloads','Browse all community posts','Basic resume builder','Application statistics'];
const PREMIUM_FEATURES = ['Unlimited job applications','Unlimited resume downloads','Post interview experiences','Comment on community posts','Priority support'];

export default function PricingPage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const activate = async () => {
    setLoading(true);
    try {
      const { data } = await activateDemoPremium();
      updateUser(data.user);
      toast.success('🎉 Premium activated! All features unlocked.');
    } catch { toast.error('Failed to activate'); }
    finally { setLoading(false); }
  };

  if (user?.isPremium) return (
    <div className="fade-in" style={{ maxWidth:560, margin:'0 auto', textAlign:'center', padding:'60px 20px' }}>
      <div style={{ width:68, height:68, borderRadius:'50%', background:'var(--premium-dim)', border:'2px solid var(--premium)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 22px', fontSize:30 }}>👑</div>
      <h1 style={{ fontSize:26, marginBottom:8 }}>You're Premium!</h1>
      <p style={{ color:'var(--text-muted)', marginBottom:22 }}>Enjoy unlimited access to all Jobnity features.</p>
      {user.premiumExpiresAt && (
        <div style={{ background:'var(--premium-dim)', border:'1px solid rgba(245,158,11,.2)', borderRadius:8, padding:'11px 20px', display:'inline-block', fontSize:13, color:'var(--premium)' }}>
          Active until {new Date(user.premiumExpiresAt).toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'})}
        </div>
      )}
      <div className="card" style={{ marginTop:28, textAlign:'left' }}>
        <h3 style={{ marginBottom:14, fontSize:15 }}>Your Premium Benefits</h3>
        <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10 }}>
          {PREMIUM_FEATURES.map((f,i) => (
            <li key={i} style={{ display:'flex', alignItems:'center', gap:9, fontSize:13, color:'var(--text-muted)' }}>
              <Check size={14} style={{ color:'var(--green)', flexShrink:0 }}/>{f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      <div style={{ textAlign:'center', marginBottom:40 }}>
        <h1 style={{ fontSize:30, marginBottom:8 }}>Upgrade to Premium</h1>
        <p style={{ color:'var(--text-muted)', fontSize:15 }}>Unlock the full power of Jobnity</p>
      </div>

      <div style={{ display:'flex', gap:18, justifyContent:'center', flexWrap:'wrap', alignItems:'stretch' }}>
        {/* Free */}
        <div className="card" style={{ width:290, display:'flex', flexDirection:'column' }}>
          <h2 style={{ fontSize:19, marginBottom:4 }}>Free</h2>
          <div style={{ fontSize:36, fontWeight:800, fontFamily:'var(--font-display)', lineHeight:1.1 }}>₹0</div>
          <div style={{ color:'var(--text-muted)', fontSize:12, marginTop:3, marginBottom:20 }}>forever</div>
          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:9, flex:1, marginBottom:22 }}>
            {FREE_FEATURES.map((f,i) => (
              <li key={i} style={{ display:'flex', alignItems:'center', gap:9, fontSize:13, color:'var(--text-muted)' }}>
                <Check size={13} style={{ color:'var(--green)', flexShrink:0 }}/>{f}
              </li>
            ))}
          </ul>
          <div style={{ padding:'10px', background:'var(--bg-elevated)', borderRadius:8, textAlign:'center', fontSize:13, color:'var(--text-muted)' }}>Current Plan</div>
        </div>

        {/* Premium */}
        <div className="card" style={{ width:290, position:'relative', border:'1px solid var(--accent)', boxShadow:'0 0 36px var(--accent-glow)', display:'flex', flexDirection:'column' }}>
          <div style={{ position:'absolute', top:-12, left:'50%', transform:'translateX(-50%)', background:'var(--accent)', color:'#fff', fontSize:11, fontWeight:600, padding:'3px 12px', borderRadius:20, whiteSpace:'nowrap' }}>
            ⚡ Most Popular
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
            <h2 style={{ fontSize:19 }}>Premium</h2>
            <Crown size={15} style={{ color:'var(--premium)' }} />
          </div>
          <div style={{ fontSize:36, fontWeight:800, fontFamily:'var(--font-display)', lineHeight:1.1, color:'var(--accent)' }}>₹499</div>
          <div style={{ color:'var(--text-muted)', fontSize:12, marginTop:3, marginBottom:20 }}>per year · <del style={{ opacity:.5 }}>₹999</del> 50% off</div>
          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:9, flex:1, marginBottom:22 }}>
            {PREMIUM_FEATURES.map((f,i) => (
              <li key={i} style={{ display:'flex', alignItems:'center', gap:9, fontSize:13, color:'var(--text-muted)' }}>
                <div style={{ width:16, height:16, borderRadius:'50%', background:'var(--accent-glow)', border:'1px solid rgba(108,99,255,.3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Check size={10} style={{ color:'var(--accent)' }} />
                </div>
                {f}
              </li>
            ))}
          </ul>
          <button className="btn btn-primary" style={{ justifyContent:'center', padding:13 }} onClick={activate} disabled={loading}>
            {loading ? <span className="spinner"/> : <><Crown size={15}/> Activate Premium (Demo)</>}
          </button>
          <p style={{ fontSize:11, color:'var(--text-dim)', textAlign:'center', marginTop:8, lineHeight:1.5 }}>
            Demo mode — no payment required.<br/>In production, connect Razorpay in the backend.
          </p>
        </div>
      </div>

      {/* FAQ */}
      <div style={{ maxWidth:580, margin:'44px auto 0' }}>
        <h3 style={{ fontSize:17, marginBottom:18, textAlign:'center' }}>FAQ</h3>
        {[
          { q:'Is the demo premium real?', a:'Yes — clicking "Activate Premium (Demo)" upgrades your account in MongoDB immediately. To accept real payments, add your Razorpay keys to backend/.env.' },
          { q:'What happens to my data if I stop using the app?', a:"Your data stays in your local MongoDB. Nothing is sent anywhere — it's fully self-hosted on your desktop." },
          { q:'Can free users lose their jobs if they hit the limit?', a:'No. Existing entries are always visible. The limit only prevents adding new ones.' },
        ].map((item,i) => (
          <div key={i} className="card" style={{ marginBottom:10, padding:'14px 18px' }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:5 }}>{item.q}</div>
            <div style={{ fontSize:13, color:'var(--text-muted)', lineHeight:1.7 }}>{item.a}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
