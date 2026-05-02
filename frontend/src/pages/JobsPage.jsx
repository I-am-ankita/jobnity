import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, Edit3, ExternalLink, X, Crown, ChevronLeft, ChevronRight, Briefcase } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getJobs, createJob, updateJob, deleteJob } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';

const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
const EMPTY = { company: '', role: '', applicationDate: new Date().toISOString().split('T')[0], status: 'Applied', notes: '', jobUrl: '', salary: '', location: '' };
const badgeCls = { Applied: 'badge-applied', Interview: 'badge-interview', Selected: 'badge-selected', Rejected: 'badge-rejected' };

function JobModal({ job, onClose, onSaved }) {
  const [form, setForm] = useState(job ? { ...job, applicationDate: job.applicationDate?.split('T')[0] } : EMPTY);
  const [loading, setLoading] = useState(false);
  const isEdit = !!job?._id;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) { const { data } = await updateJob(job._id, form); onSaved(data.job, 'edit'); toast.success('Updated!'); }
      else        { const { data } = await createJob(form);           onSaved(data.job, 'add');  toast.success('Job added!'); }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
      if (err.response?.data?.requiresPremium) setTimeout(() => window.location.href = '/dashboard/pricing', 2000);
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: 18 }}>{isEdit ? 'Edit Application' : 'Add Application'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Company *</label><input value={form.company} onChange={e => setForm({...form, company: e.target.value})} required placeholder="Google" /></div>
            <div className="form-group"><label className="form-label">Role *</label><input value={form.role} onChange={e => setForm({...form, role: e.target.value})} required placeholder="Software Engineer" /></div>
          </div>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Date *</label><input type="date" value={form.applicationDate} onChange={e => setForm({...form, applicationDate: e.target.value})} required /></div>
            <div className="form-group"><label className="form-label">Status</label>
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Location</label><input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Bangalore / Remote" /></div>
            <div className="form-group"><label className="form-label">Salary/CTC</label><input value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} placeholder="18 LPA" /></div>
          </div>
          <div className="form-group"><label className="form-label">Job URL</label><input value={form.jobUrl} onChange={e => setForm({...form, jobUrl: e.target.value})} placeholder="https://..." /></div>
          <div className="form-group"><label className="form-label">Notes</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} placeholder="Interview notes, contacts…" style={{ resize: 'vertical' }} /></div>
          <div style={{ display: 'flex', gap: 9, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner" /> : isEdit ? 'Save' : 'Add Job'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs]     = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [pages, setPages]   = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort]     = useState('createdAt-desc');
  const [modal, setModal]   = useState(null);
  const debSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, order] = sort.split('-');
      const p = { page, limit: 15, sortBy, order };
      if (debSearch) p.search = debSearch;
      if (status)    p.status = status;
      const { data } = await getJobs(p);
      setJobs(data.jobs); setTotal(data.total); setPages(data.pages);
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  }, [page, debSearch, status, sort]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [debSearch, status]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteJob(id);
      setJobs(j => j.filter(x => x._id !== id));
      setTotal(t => t - 1);
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const handleSaved = (job, type) => {
    if (type === 'add')  { load(); }
    else                 { setJobs(j => j.map(x => x._id === job._id ? job : x)); }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 2 }}>Job Tracker</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{total} application{total !== 1 ? 's' : ''} tracked</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={15} /> Add Application</button>
      </div>

      {!user?.isPremium && total >= 10 && (
        <div style={{ background: 'var(--amber-dim)', border: '1px solid rgba(245,158,11,.25)', borderRadius: 8, padding: '10px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
          <Crown size={14} style={{ color: 'var(--amber)' }} />
          <span style={{ color: 'var(--amber)' }}>Free plan limit reached. <a href="/dashboard/pricing" style={{ textDecoration: 'underline' }}>Upgrade to add more.</a></span>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 9, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: 180 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, role…" style={{ paddingLeft: 34 }} />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} style={{ width: 130 }}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ width: 150 }}>
          <option value="createdAt-desc">Newest First</option>
          <option value="createdAt-asc">Oldest First</option>
          <option value="company-asc">Company A-Z</option>
          <option value="applicationDate-desc">Latest Applied</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={52} />
          <h3>{search || status ? 'No results' : 'No applications yet'}</h3>
          <p>{search || status ? 'Try adjusting your filters' : 'Start tracking your job search'}</p>
          {!search && !status && <button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={14} /> Add First Application</button>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {jobs.map(job => (
            <div key={job._id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ width: 38, height: 38, borderRadius: 9, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15, color: 'var(--accent)', flexShrink: 0 }}>
                {job.company[0].toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{job.company}</span>
                  <span className={`badge ${badgeCls[job.status]}`}>{job.status}</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                  {job.role}{job.location ? ` · ${job.location}` : ''}{job.salary ? ` · ${job.salary}` : ''}
                </div>
                {job.notes && <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 380 }}>{job.notes}</div>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                  {new Date(job.applicationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
                {job.jobUrl && <a href={job.jobUrl} target="_blank" rel="noreferrer" className="btn-icon"><ExternalLink size={13} /></a>}
                <button className="btn-icon" onClick={() => setModal(job)}><Edit3 size={13} /></button>
                <button className="btn-icon" onClick={() => handleDelete(job._id)} style={{ color: 'var(--red)' }}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 22 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}><ChevronLeft size={14} /></button>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {pages}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p + 1)} disabled={page === pages}><ChevronRight size={14} /></button>
        </div>
      )}

      {modal && <JobModal job={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={handleSaved} />}
    </div>
  );
}
