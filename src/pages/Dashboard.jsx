import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Plus, UploadCloud, Mic, ScanText, Search, Pencil, Trash2, X, Loader2, LockKeyhole, Globe, LayoutTemplate, Check, Clock3 } from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '../config/api.js';
import toast from 'react-hot-toast';
import pdfToText from 'react-pdftotext';
import { findResumeTemplate } from '../data/resumeTemplates';
import './Dashboard.css';

function DashboardDialog({ title, onClose, busy, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = ref.current;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; previousFocus?.focus(); };
  }, []);
  return createPortal(<dialog ref={ref} className="dash-dialog" aria-label={title} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}><div className="dash-dialog-header"><h2>{title}</h2><button className="dash-icon-button" disabled={busy} onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>{children}</dialog>, document.body);
}

const updatedTime = resume => new Date(resume.updatedAt || resume.createdAt || 0).getTime() || 0;
const updatedLabel = resume => updatedTime(resume) ? new Date(updatedTime(resume)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not available';

export default function Dashboard() {
  const { user, token } = useSelector(state => state.auth);
  const navigate = useNavigate();
  const [allResumes, setAllResumes] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');
  const [dialog, setDialog] = useState(null);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const mutationRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setFetching(true);
    setLoadError(false);
    if (!token) { setFetching(false); setLoadError(true); return; }
    api.get('/api/users/resumes', { headers: { Authorization: token }, signal: controller.signal })
      .then(({ data }) => setAllResumes(Array.isArray(data.resumes) ? data.resumes : []))
      .catch(error => { if (!controller.signal.aborted) { setLoadError(true); console.error('Could not load resumes:', error); } })
      .finally(() => { if (!controller.signal.aborted) setFetching(false); });
    return () => controller.abort();
  }, [token, reload]);

  const openDialog = (type, resume = null) => { setTitle(resume?.title || ''); setFile(null); setDialog({ type, resume }); };
  const closeDialog = () => { if (!mutationRef.current) { setDialog(null); setTitle(''); setFile(null); } };
  const submitDialog = async event => {
    event.preventDefault();
    if (mutationRef.current) return;
    if (dialog.type !== 'delete' && !title.trim()) return toast.error('Please enter a resume title.');
    if (dialog.type === 'upload' && !file) return toast.error('Please choose a PDF file.');
    mutationRef.current = true;
    setBusy(true);
    try {
      const headers = { Authorization: token };
      if (dialog.type === 'upload') {
        const resumeText = await pdfToText(file);
        if (!resumeText?.trim()) throw new Error('This PDF has no readable text. Please use a text-based PDF.');
        const { data } = await api.post('/api/ai/upload-resume', { title: title.trim(), resumeText }, { headers });
        toast.success('Resume imported successfully');
        navigate(`/app/builder/${data.resumeId}`);
      } else if (dialog.type === 'rename') {
        const { data } = await api.put('/api/resumes/update', { resumeId: dialog.resume._id, title: title.trim() }, { headers });
        setAllResumes(previous => previous.map(item => item._id === dialog.resume._id ? { ...item, title: title.trim(), updatedAt: data.resume?.updatedAt || new Date().toISOString() } : item));
        toast.success('Resume renamed');
      } else {
        await api.delete(`/api/resumes/delete/${dialog.resume._id}`, { headers });
        setAllResumes(previous => previous.filter(item => item._id !== dialog.resume._id));
        toast.success('Resume deleted');
      }
      setDialog(null); setFile(null); setTitle('');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Something went wrong. Please try again.');
    } finally { mutationRef.current = false; setBusy(false); }
  };
  const chooseFile = event => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!/\.pdf$/i.test(selected.name) || (selected.type && selected.type !== 'application/pdf')) { toast.error('Please select a PDF file.'); event.target.value = ''; return; }
    setFile(selected);
    if (!title.trim()) setTitle(selected.name.replace(/\.pdf$/i, ''));
  };
  const filtered = allResumes.filter(item => (item.title || '').toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === 'name' ? (a.title || '').localeCompare(b.title || '') : updatedTime(b) - updatedTime(a));
  const latest = [...allResumes].sort((a, b) => updatedTime(b) - updatedTime(a))[0];

  return <main className="dashboard-page"><div className="dashboard-inner">
    <header className="dash-welcome"><div><span className="dash-eyebrow">YOUR CAREER WORKSPACE</span><h1>Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1><p>Your next opportunity starts with a great first impression.</p></div><div className="dash-workspace-badge"><span><FileText size={18} /></span><div><strong>{fetching ? 'Loading workspace' : loadError ? 'Workspace unavailable' : `${allResumes.length} ${allResumes.length === 1 ? 'resume' : 'resumes'}`}</strong><small>Your personal collection</small></div></div></header>

    <section className="dash-tools" aria-label="Resume and career tools">
      <div className="dash-create-panel"><div className="dash-create-copy"><span className="dash-feature-label"><LayoutTemplate size={14} /> BUILT FOR YOUR NEXT CHAPTER</span><h2>Make your experience<br />stand out.</h2><p>Start with a professional template and turn your story into a resume you are proud to share.</p><div className="dash-create-actions"><Link to="/app/templates" className="dash-button dash-button-light"><Plus size={17} /> Create resume</Link><button className="dash-button dash-button-outline" onClick={() => openDialog('upload')}><UploadCloud size={17} /> Upload PDF</button></div><span className="dash-template-note"><Check size={14} /> 20 ATS-friendly templates to get started</span></div><div className="dash-document-art" aria-hidden="true"><div className="dash-art-sheet dash-art-sheet-back" /><div className="dash-art-sheet"><div className="dash-art-name" /><div className="dash-art-contact" /><div className="dash-art-rule" />{[0,1,2].map(index => <div className="dash-art-section" key={index}><b /><i /><i /><i /></div>)}<div className="dash-art-stamp"><Check size={13} /> Ready for your next role</div></div></div></div>
      <div className="dash-secondary-tools"><Link to="/interview-agent" className="dash-tool-card"><span className="dash-tool-icon dash-tool-purple"><Mic size={21} /></span><div><span className="dash-tool-label">PRACTICE WITH CONFIDENCE</span><h2>Interview agent</h2><p>Prepare your answers with a personalized AI practice session.</p><span className="dash-tool-cta">Start practicing</span></div></Link><Link to="/analyze-resume" className="dash-tool-card"><span className="dash-tool-icon dash-tool-blue"><ScanText size={21} /></span><div><span className="dash-tool-label">FIND ROOM TO IMPROVE</span><h2>Resume analysis</h2><p>Get feedback on your resume and discover what to improve.</p><span className="dash-tool-cta">Analyze a resume</span></div></Link></div>
    </section>

    <section className="dash-library" aria-labelledby="resume-library-title"><div className="dash-library-header"><div><h2 id="resume-library-title">Your resumes <span>{fetching ? '-' : allResumes.length}</span></h2><p>Keep every version organized, and pick up where you left off.</p></div>{latest && !loadError && <Link className="dash-continue" to={`/app/builder/${latest._id}`}><Clock3 size={15} /> Continue latest resume</Link>}</div>
      <div className="dash-library-toolbar"><label className="dash-search"><Search size={18} /><span className="sr-only">Search your resumes</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by resume title..." /></label><label className="dash-sort"><span>Sort by</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="recent">Last updated</option><option value="name">Name A-Z</option></select></label></div>
      {fetching ? <div className="dash-loading" role="status"><Loader2 size={25} className="animate-spin" /><p>Loading your resumes...</p></div> : loadError ? <div className="dash-empty" role="alert"><FileText size={30} /><h3>We could not load your resumes</h3><p>Please check your connection and try again.</p><button className="dash-button dash-button-primary" onClick={() => setReload(value => value + 1)}>Try again</button></div> : filtered.length === 0 ? <div className="dash-empty"><span className="dash-empty-icon"><FileText size={30} /></span><h3>{allResumes.length ? 'No matching resumes' : 'Your next chapter is a blank page'}</h3><p>{allResumes.length ? 'Try another title or clear your search.' : 'Choose a template or import an existing PDF to create your first resume.'}</p>{allResumes.length ? <button className="dash-button" onClick={() => setQuery('')}>Clear search</button> : <Link to="/app/templates" className="dash-button dash-button-primary"><Plus size={16} /> Create your first resume</Link>}</div> : <div className="dash-resume-grid">{filtered.map(item => {
        const template = findResumeTemplate(item.template);
        return <article className="dash-resume-card" key={item._id}><Link to={`/app/builder/${item._id}`} className="dash-resume-preview" aria-label={`Open ${item.title || 'Untitled resume'}`}><div className="dash-mini-paper" aria-hidden="true"><strong>{item.personal_info?.full_name || 'Your name'}</strong><span>{item.personal_info?.profession || 'Your professional story'}</span><div className="dash-mini-divider" /><b>PROFESSIONAL SUMMARY</b><p>{item.professional_summary || 'Add your experience, strengths and career goals.'}</p><b>{item.experience?.length ? 'EXPERIENCE' : 'EDUCATION'}</b><p>{item.experience?.[0]?.position || item.education?.[0]?.degree || 'Build the next chapter of your career.'}</p><p>{item.experience?.[0]?.company || item.education?.[0]?.institute || ''}</p><b>SKILLS</b><p>{item.skills?.slice(0, 6).join(' / ') || 'Showcase your skills and expertise.'}</p></div><span className={`dash-visibility ${item.public ? 'dash-visibility-public' : ''}`}>{item.public ? <Globe size={12} /> : <LockKeyhole size={12} />}{item.public ? 'Public' : 'Private'}</span></Link><div className="dash-resume-info"><span className="dash-resume-template">{template?.name || (item.template || 'Classic').replaceAll('-', ' ')} template</span><h3><Link to={`/app/builder/${item._id}`}>{item.title || 'Untitled resume'}</Link></h3><p>Updated {updatedLabel(item)}</p><div className="dash-resume-footer"><Link to={`/app/builder/${item._id}`} className="dash-edit-link"><Pencil size={14} /> Edit resume</Link><div><button className="dash-icon-button" aria-label={`Rename ${item.title || 'resume'}`} title="Rename resume" onClick={() => openDialog('rename', item)}><Pencil size={16} /></button><button className="dash-icon-button dash-delete-button" aria-label={`Delete ${item.title || 'resume'}`} title="Delete resume" onClick={() => openDialog('delete', item)}><Trash2 size={16} /></button></div></div></div></article>;
      })}<Link to="/app/templates" className="dash-new-card"><span><Plus size={25} /></span><h3>A fresh start</h3><p>Create another version<br />for your next opportunity.</p><strong>Browse templates</strong></Link></div>}
    </section>
    <footer className="dash-bottom-note"><Check size={14} /><span>A resume for every opportunity. Tailor your experience to each role.</span></footer>
  </div>
    {dialog && <DashboardDialog title={dialog.type === 'upload' ? 'Import your resume' : dialog.type === 'rename' ? 'Rename resume' : 'Delete resume?'} onClose={closeDialog} busy={busy}><form className="dash-dialog-form" onSubmit={submitDialog}>
      {dialog.type === 'delete' ? <p>Delete <strong>{dialog.resume.title || 'this resume'}</strong>? This action cannot be undone.</p> : <><p>{dialog.type === 'upload' ? 'Bring your existing PDF into your workspace and continue editing.' : 'Choose a title that helps you find this version later.'}</p><label htmlFor="dashboard-resume-title">Resume title</label><input id="dashboard-resume-title" value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Product designer - 2026" required maxLength={120} disabled={busy} /></>}
      {dialog.type === 'upload' && <label className="dash-file-upload"><UploadCloud size={28} /><strong>{file ? file.name : 'Choose a PDF file'}</strong><span>{file ? `${(file.size / 1024).toFixed(0)} KB - Click to replace` : 'Text-based PDFs work best'}</span><input type="file" accept="application/pdf,.pdf" onChange={chooseFile} disabled={busy} aria-label="Choose resume PDF" /></label>}
      <div className="dash-dialog-actions"><button type="button" className="dash-button" onClick={closeDialog} disabled={busy}>Cancel</button><button type="submit" className={`dash-button ${dialog.type === 'delete' ? 'dash-button-danger' : 'dash-button-primary'}`} disabled={busy}>{busy ? <><Loader2 size={16} className="animate-spin" />{dialog.type === 'upload' ? 'Importing...' : 'Please wait...'}</> : dialog.type === 'upload' ? 'Import resume' : dialog.type === 'rename' ? 'Save title' : 'Delete resume'}</button></div>
    </form></DashboardDialog>}
  </main>;
}
