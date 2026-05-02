import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Heart, MessageSquare, Bookmark, X, Crown, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getPosts, getPost, createPost, likePost, addComment, bookmarkPost } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';

const DIFF = ['Easy','Medium','Hard'];
const OUTCOMES = ['Selected','Rejected','Pending','Withdrew'];
const diffCls = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };
const outcomeColors = { Selected: 'var(--green)', Rejected: 'var(--red)', Pending: 'var(--blue)', Withdrew: 'var(--amber)' };

function PostModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ company: '', role: '', difficulty: 'Medium', outcome: 'Pending', description: '', tags: '' });
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const { data } = await createPost({ ...form, tags });
      toast.success('Experience shared!');
      onCreated(data.post); onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
      if (err.response?.data?.requiresPremium) setTimeout(() => window.location.href = '/dashboard/pricing', 2000);
    } finally { setLoading(false); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: 18 }}>Share Interview Experience</h2>
          <button className="btn-icon" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Company *</label><input value={form.company} onChange={e => setForm({...form,company:e.target.value})} required placeholder="Google" /></div>
            <div className="form-group"><label className="form-label">Role *</label><input value={form.role} onChange={e => setForm({...form,role:e.target.value})} required placeholder="SDE-2" /></div>
          </div>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Difficulty</label>
              <select value={form.difficulty} onChange={e => setForm({...form,difficulty:e.target.value})}>{DIFF.map(d => <option key={d}>{d}</option>)}</select>
            </div>
            <div className="form-group"><label className="form-label">Outcome</label>
              <select value={form.outcome} onChange={e => setForm({...form,outcome:e.target.value})}>{OUTCOMES.map(o => <option key={o}>{o}</option>)}</select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Your Experience *</label>
            <textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})} required rows={6} placeholder="Describe rounds, questions, tips…" style={{ resize:'vertical' }} minLength={50} />
          </div>
          <div className="form-group"><label className="form-label">Tags (comma-separated)</label>
            <input value={form.tags} onChange={e => setForm({...form,tags:e.target.value})} placeholder="DSA, System Design, Behavioral" />
          </div>
          <div style={{ display:'flex', gap:9, justifyContent:'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner"/> : 'Share'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetailModal({ postId, onClose, userId }) {
  const [post, setPost]   = useState(null);
  const [text, setText]   = useState('');
  const [sub, setSub]     = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getPost(postId).then(r => setPost(r.data.post)).catch(() => toast.error('Failed')).finally(() => setLoading(false)); }, [postId]);
  const submitComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSub(true);
    try { const { data } = await addComment(postId, text); setPost(p => ({...p, comments: data.comments})); setText(''); }
    catch { toast.error('Failed to comment'); }
    finally { setSub(false); }
  };
  if (loading || !post) return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" style={{ textAlign:'center', padding:60 }}><span className="spinner" style={{ width:32,height:32 }} /></div></div>
  );
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth:660 }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:14 }}>
          <div>
            <h2 style={{ fontSize:19, marginBottom:5 }}>{post.company} — {post.role}</h2>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <span className={`badge ${diffCls[post.difficulty]}`}>{post.difficulty}</span>
              <span className="badge" style={{ background: `${outcomeColors[post.outcome]}20`, color: outcomeColors[post.outcome] }}>{post.outcome}</span>
              <span style={{ fontSize:11, color:'var(--text-dim)' }}>by {post.authorName} · {new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={15} /></button>
        </div>
        <div style={{ fontSize:14, color:'var(--text-muted)', lineHeight:1.8, background:'var(--bg-elevated)', borderRadius:8, padding:14, marginBottom:14, whiteSpace:'pre-wrap' }}>
          {post.description}
        </div>
        {post.tags?.length > 0 && (
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:14 }}>
            {post.tags.map((t,i) => <span key={i} style={{ fontSize:11, padding:'2px 9px', borderRadius:20, background:'var(--bg-elevated)', color:'var(--text-muted)', border:'1px solid var(--border)' }}>#{t}</span>)}
          </div>
        )}
        <div className="divider" />
        <h4 style={{ fontSize:13, marginBottom:10, color:'var(--text-muted)' }}>Comments ({post.comments?.length || 0})</h4>
        <div style={{ maxHeight:180, overflowY:'auto', display:'flex', flexDirection:'column', gap:8, marginBottom:12 }}>
          {post.comments?.length === 0 && <p style={{ color:'var(--text-dim)', fontSize:13 }}>No comments yet.</p>}
          {post.comments?.map((c,i) => (
            <div key={i} style={{ background:'var(--bg-elevated)', borderRadius:8, padding:'9px 13px' }}>
              <div style={{ fontSize:12, color:'var(--accent)', fontWeight:600, marginBottom:3 }}>{c.userName}</div>
              <div style={{ fontSize:13, color:'var(--text-muted)' }}>{c.text}</div>
            </div>
          ))}
        </div>
        <form onSubmit={submitComment} style={{ display:'flex', gap:8 }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a comment…" />
          <button type="submit" className="btn btn-primary btn-sm" disabled={sub || !text.trim()}>Post</button>
        </form>
      </div>
    </div>
  );
}

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [pages, setPages]   = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [diff, setDiff]     = useState('');
  const [showNew, setShowNew]   = useState(false);
  const [detail, setDetail] = useState(null);
  const [liked, setLiked]   = useState(new Set());
  const [bookmarked, setBookmarked] = useState(new Set());
  const deb = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = { page, limit: 12 };
      if (deb)  p.search = deb;
      if (diff) p.difficulty = diff;
      const { data } = await getPosts(p);
      setPosts(data.posts); setTotal(data.total); setPages(data.pages);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [page, deb, diff]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [deb, diff]);

  const handleLike = async (id, e) => {
    e.stopPropagation();
    try {
      const { data } = await likePost(id);
      setPosts(p => p.map(x => x._id === id ? { ...x, likes: Array(data.likes).fill(null) } : x));
      setLiked(s => { const n = new Set(s); data.liked ? n.add(id) : n.delete(id); return n; });
    } catch { toast.error('Failed'); }
  };

  const handleBookmark = async (id, e) => {
    e.stopPropagation();
    try {
      const { data } = await bookmarkPost(id);
      setBookmarked(s => { const n = new Set(s); data.bookmarked ? n.add(id) : n.delete(id); return n; });
      toast.success(data.bookmarked ? 'Bookmarked!' : 'Removed');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, marginBottom:2 }}>Community</h1>
          <p style={{ color:'var(--text-muted)', fontSize:13 }}>{total} interview experiences shared</p>
        </div>
        {user?.isPremium
          ? <button className="btn btn-primary" onClick={() => setShowNew(true)}><Plus size={15} /> Share Experience</button>
          : <a href="/dashboard/pricing" className="btn btn-premium btn-sm"><Crown size={13} /> Upgrade to Post</a>
        }
      </div>

      {!user?.isPremium && (
        <div style={{ background:'var(--blue-dim)', border:'1px solid rgba(59,130,246,.2)', borderRadius:8, padding:'10px 16px', marginBottom:16, fontSize:13, color:'var(--blue)' }}>
          📖 Browse freely. <a href="/dashboard/pricing" style={{ textDecoration:'underline' }}>Upgrade to Premium</a> to share your own experiences.
        </div>
      )}

      <div style={{ display:'flex', gap:9, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:180 }}>
          <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-dim)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, role…" style={{ paddingLeft:34 }} />
        </div>
        <select value={diff} onChange={e => setDiff(e.target.value)} style={{ width:140 }}>
          <option value="">All Difficulty</option>
          {DIFF.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:60 }}><span className="spinner" style={{ width:32,height:32 }} /></div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <h3>No posts yet</h3>
          <p>{search || diff ? 'Try different filters' : 'Be the first to share!'}</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
          {posts.map(post => (
            <div key={post._id} className="card" style={{ cursor:'pointer', transition:'transform .18s' }}
              onClick={() => setDetail(post._id)}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:9 }}>
                <div>
                  <h3 style={{ fontSize:15, fontWeight:600, marginBottom:3 }}>{post.company}</h3>
                  <span style={{ fontSize:12, color:'var(--text-muted)' }}>{post.role}</span>
                </div>
                <span className={`badge ${diffCls[post.difficulty]}`}>{post.difficulty}</span>
              </div>
              <p style={{ fontSize:13, color:'var(--text-muted)', lineHeight:1.7, marginBottom:12, display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                {post.description}
              </p>
              {post.tags?.length > 0 && (
                <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:10 }}>
                  {post.tags.slice(0,3).map((t,i) => <span key={i} style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background:'var(--bg-elevated)', color:'var(--text-dim)', border:'1px solid var(--border)' }}>#{t}</span>)}
                </div>
              )}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', gap:12 }}>
                  <button onClick={e => handleLike(post._id, e)} style={{ background:'none', border:'none', display:'flex', alignItems:'center', gap:5, fontSize:12, color: liked.has(post._id) ? 'var(--red)' : 'var(--text-muted)', cursor:'pointer' }}>
                    <Heart size={13} fill={liked.has(post._id) ? 'currentColor' : 'none'} />{post.likes?.length || 0}
                  </button>
                  <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'var(--text-muted)' }}>
                    <MessageSquare size={13} />{post.comments?.length || 0}
                  </span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span className="badge" style={{ fontSize:10, background:`${outcomeColors[post.outcome]}18`, color:outcomeColors[post.outcome] }}>{post.outcome}</span>
                  <button onClick={e => handleBookmark(post._id, e)} style={{ background:'none', border:'none', cursor:'pointer', color: bookmarked.has(post._id) ? 'var(--amber)' : 'var(--text-dim)', display:'flex' }}>
                    <Bookmark size={13} fill={bookmarked.has(post._id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
              <div style={{ fontSize:10, color:'var(--text-dim)', marginTop:8 }}>by {post.authorName} · {new Date(post.createdAt).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginTop:24 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p-1)} disabled={page===1}><ChevronLeft size={14}/></button>
          <span style={{ fontSize:13, color:'var(--text-muted)' }}>Page {page} of {pages}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p+1)} disabled={page===pages}><ChevronRight size={14}/></button>
        </div>
      )}

      {showNew && <PostModal onClose={() => setShowNew(false)} onCreated={post => { setPosts(p => [post,...p]); setTotal(t=>t+1); }} />}
      {detail && <DetailModal postId={detail} onClose={() => setDetail(null)} userId={user?._id} />}
    </div>
  );
}
