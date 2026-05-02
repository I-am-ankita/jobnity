import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Download, Save, Eye, EyeOff, Crown, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getResume, saveResume, trackDownload } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Section = ({ title, children, style }) => (
  <div className="card" style={{ marginBottom: 16, ...style }}>
    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: 'var(--accent)', borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>{title}</h3>
    {children}
  </div>
);

const emptyEdu = { institution: '', degree: '', field: '', startYear: '', endYear: '', grade: '' };
const emptyExp = { company: '', role: '', startDate: '', endDate: '', current: false, description: '' };
const emptyProj = { name: '', description: '', techStack: '', link: '' };
const emptyCert = { name: '', issuer: '', year: '' };

export default function ResumePage() {
  const { user } = useAuth();
  const [resume, setResume] = useState(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const previewRef = useRef();

  useEffect(() => {
    getResume().then(res => setResume(res.data.resume)).catch(() => toast.error('Failed to load resume'));
  }, []);

  const update = (path, value) => {
    setResume(prev => {
      const next = { ...prev };
      const keys = path.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) { obj[keys[i]] = { ...obj[keys[i]] }; obj = obj[keys[i]]; }
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const updateArray = (field, index, key, value) => {
    setResume(prev => ({ ...prev, [field]: prev[field].map((item, i) => i === index ? { ...item, [key]: value } : item) }));
  };

  const addToArray = (field, empty) => setResume(prev => ({ ...prev, [field]: [...(prev[field] || []), { ...empty }] }));
  const removeFromArray = (field, index) => setResume(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !resume.skills?.includes(skillInput.trim())) {
      setResume(prev => ({ ...prev, skills: [...(prev.skills || []), skillInput.trim()] }));
      setSkillInput('');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveResume(resume);
      toast.success('Resume saved!');
    } catch { toast.error('Failed to save'); } finally { setSaving(false); }
  };

  const handleDownload = async () => {
    try {
      const { data } = await trackDownload();
      // Dynamic import jsPDF
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const p = resume.personalInfo || {};
      const margin = 18, pageW = 210, contentW = pageW - margin * 2;
      let y = 20;

      // Header
      doc.setFontSize(22); doc.setFont('helvetica', 'bold');
      doc.text(p.fullName || 'Your Name', margin, y); y += 8;
      doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(100);
      const contact = [p.email, p.phone, p.location, p.linkedin, p.github].filter(Boolean).join(' | ');
      doc.text(contact, margin, y); y += 6;
      if (p.summary) { doc.setFontSize(10); doc.setTextColor(60); doc.text(doc.splitTextToSize(p.summary, contentW), margin, y); y += (doc.splitTextToSize(p.summary, contentW).length * 5) + 4; }

      const drawSection = (title) => {
        doc.setDrawColor(200); doc.line(margin, y, margin + contentW, y); y += 5;
        doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(30);
        doc.text(title.toUpperCase(), margin, y); y += 6;
        doc.setFont('helvetica', 'normal'); doc.setTextColor(60);
      };

      if (resume.education?.length) {
        drawSection('Education');
        resume.education.forEach(e => {
          doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(30);
          doc.text(`${e.institution}`, margin, y);
          doc.text(`${e.startYear} - ${e.endYear}`, pageW - margin - 30, y); y += 5;
          doc.setFont('helvetica', 'normal'); doc.setTextColor(80);
          doc.text(`${e.degree} in ${e.field}${e.grade ? ` · ${e.grade}` : ''}`, margin, y); y += 7;
        });
      }

      if (resume.experience?.length) {
        drawSection('Experience');
        resume.experience.forEach(e => {
          doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(30);
          doc.text(`${e.role} at ${e.company}`, margin, y);
          doc.text(`${e.startDate} - ${e.current ? 'Present' : e.endDate}`, pageW - margin - 40, y); y += 5;
          if (e.description) { doc.setFont('helvetica', 'normal'); doc.setTextColor(80); const lines = doc.splitTextToSize(e.description, contentW); doc.text(lines, margin, y); y += (lines.length * 4.5) + 3; }
          y += 2;
        });
      }

      if (resume.skills?.length) {
        drawSection('Skills');
        doc.setFontSize(10); doc.text(resume.skills.join(' · '), margin, y, { maxWidth: contentW }); y += 10;
      }

      if (resume.projects?.length) {
        drawSection('Projects');
        resume.projects.forEach(pr => {
          doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(30);
          doc.text(pr.name, margin, y); y += 5;
          doc.setFont('helvetica', 'normal'); doc.setTextColor(80);
          if (pr.techStack) { doc.text(`Stack: ${pr.techStack}`, margin, y); y += 5; }
          if (pr.description) { const lines = doc.splitTextToSize(pr.description, contentW); doc.text(lines, margin, y); y += (lines.length * 4.5) + 4; }
        });
      }

      doc.save(`${p.fullName || 'resume'}_resume.pdf`);
      toast.success(`Resume downloaded! (${data.downloadsUsed}/3 free downloads used)`);
    } catch (err) {
      const msg = err.response?.data?.message;
      toast.error(msg || 'Download failed');
      if (err.response?.data?.requiresPremium) setTimeout(() => { window.location.href = '/dashboard/pricing'; }, 2000);
    }
  };

  if (!resume) return <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div>;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, marginBottom: 2 }}>Resume Builder</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {!user?.isPremium ? `${user?.resumeDownloads || 0}/3 free downloads used · ` : 'Unlimited downloads · '}
            Build your professional resume
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setPreview(!preview)}>{preview ? <EyeOff size={15} /> : <Eye size={15} />} {preview ? 'Edit' : 'Preview'}</button>
          <button className="btn btn-ghost" onClick={handleSave} disabled={saving}>{saving ? <span className="spinner" /> : <Save size={15} />} Save</button>
          <button className="btn btn-primary" onClick={handleDownload}><Download size={15} /> Download PDF {!user?.isPremium && <Crown size={13} />}</button>
        </div>
      </div>

      {/* Personal Info */}
      <Section title="Personal Information">
        <div className="grid-2" style={{ gap: 12 }}>
          {[['fullName','Full Name'],['email','Email'],['phone','Phone'],['location','Location'],['linkedin','LinkedIn URL'],['github','GitHub URL'],['portfolio','Portfolio URL']].map(([k, l]) => (
            <div key={k} className="form-group"><label className="form-label">{l}</label>
              <input value={resume.personalInfo?.[k] || ''} onChange={e => update(`personalInfo.${k}`, e.target.value)} placeholder={l} />
            </div>
          ))}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}><label className="form-label">Professional Summary</label>
            <textarea value={resume.personalInfo?.summary || ''} onChange={e => update('personalInfo.summary', e.target.value)} placeholder="Brief professional summary..." rows={3} style={{ resize: 'vertical' }} />
          </div>
        </div>
      </Section>

      {/* Education */}
      <Section title="Education">
        {resume.education?.map((edu, i) => (
          <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Education #{i + 1}</span>
              <button className="btn-icon" onClick={() => removeFromArray('education', i)} style={{ color: 'var(--red)' }}><Trash2 size={13} /></button>
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              {[['institution','Institution'],['degree','Degree'],['field','Field of Study'],['grade','Grade/CGPA']].map(([k, l]) => (
                <div key={k} className="form-group"><label className="form-label">{l}</label>
                  <input value={edu[k] || ''} onChange={e => updateArray('education', i, k, e.target.value)} placeholder={l} />
                </div>
              ))}
              <div className="form-group"><label className="form-label">Start Year</label><input value={edu.startYear || ''} onChange={e => updateArray('education', i, 'startYear', e.target.value)} placeholder="2020" /></div>
              <div className="form-group"><label className="form-label">End Year</label><input value={edu.endYear || ''} onChange={e => updateArray('education', i, 'endYear', e.target.value)} placeholder="2024" /></div>
            </div>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={() => addToArray('education', emptyEdu)}><Plus size={14} /> Add Education</button>
      </Section>

      {/* Experience */}
      <Section title="Work Experience">
        {resume.experience?.map((exp, i) => (
          <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Experience #{i + 1}</span>
              <button className="btn-icon" onClick={() => removeFromArray('experience', i)} style={{ color: 'var(--red)' }}><Trash2 size={13} /></button>
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              {[['company','Company'],['role','Role/Title'],['startDate','Start Date'],['endDate','End Date']].map(([k, l]) => (
                <div key={k} className="form-group"><label className="form-label">{l}</label>
                  <input value={exp[k] || ''} onChange={e => updateArray('experience', i, k, e.target.value)} placeholder={l} disabled={k === 'endDate' && exp.current} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0' }}>
              <input type="checkbox" id={`cur-${i}`} checked={exp.current || false} onChange={e => updateArray('experience', i, 'current', e.target.checked)} style={{ width: 'auto' }} />
              <label htmlFor={`cur-${i}`} style={{ fontSize: 13, color: 'var(--text-muted)' }}>Currently working here</label>
            </div>
            <div className="form-group"><label className="form-label">Description</label>
              <textarea value={exp.description || ''} onChange={e => updateArray('experience', i, 'description', e.target.value)} placeholder="Describe responsibilities and achievements..." rows={3} style={{ resize: 'vertical' }} />
            </div>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={() => addToArray('experience', emptyExp)}><Plus size={14} /> Add Experience</button>
      </Section>

      {/* Skills */}
      <Section title="Skills">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {resume.skills?.map((skill, i) => (
            <span key={i} style={{ background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 20, padding: '4px 12px', fontSize: 13, color: 'var(--accent-light)', display: 'flex', alignItems: 'center', gap: 6 }}>
              {skill}
              <button onClick={() => removeFromArray('skills', i)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={12} /></button>
            </span>
          ))}
        </div>
        <form onSubmit={addSkill} style={{ display: 'flex', gap: 8 }}>
          <input value={skillInput} onChange={e => setSkillInput(e.target.value)} placeholder="Add a skill (e.g. React.js)" />
          <button type="submit" className="btn btn-ghost" style={{ whiteSpace: 'nowrap' }}><Plus size={14} /> Add</button>
        </form>
      </Section>

      {/* Projects */}
      <Section title="Projects">
        {resume.projects?.map((proj, i) => (
          <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Project #{i + 1}</span>
              <button className="btn-icon" onClick={() => removeFromArray('projects', i)} style={{ color: 'var(--red)' }}><Trash2 size={13} /></button>
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              {[['name','Project Name'],['techStack','Tech Stack'],['link','Project Link']].map(([k, l]) => (
                <div key={k} className="form-group"><label className="form-label">{l}</label>
                  <input value={proj[k] || ''} onChange={e => updateArray('projects', i, k, e.target.value)} placeholder={l} />
                </div>
              ))}
            </div>
            <div className="form-group" style={{ marginTop: 10 }}><label className="form-label">Description</label>
              <textarea value={proj.description || ''} onChange={e => updateArray('projects', i, 'description', e.target.value)} placeholder="What did this project do? What did you build?" rows={2} style={{ resize: 'vertical' }} />
            </div>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={() => addToArray('projects', emptyProj)}><Plus size={14} /> Add Project</button>
      </Section>

      {/* Certifications */}
      <Section title="Certifications">
        {resume.certifications?.map((cert, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-end' }}>
            {[['name','Certification Name'],['issuer','Issuer'],['year','Year']].map(([k, l]) => (
              <div key={k} className="form-group" style={{ flex: k === 'year' ? '0 0 80px' : 1 }}>
                <label className="form-label">{l}</label>
                <input value={cert[k] || ''} onChange={e => updateArray('certifications', i, k, e.target.value)} placeholder={l} />
              </div>
            ))}
            <button className="btn-icon" onClick={() => removeFromArray('certifications', i)} style={{ color: 'var(--red)', marginBottom: 0, flexShrink: 0 }}><Trash2 size={13} /></button>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={() => addToArray('certifications', emptyCert)}><Plus size={14} /> Add Certification</button>
      </Section>
    </div>
  );
}
