import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Check, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';
import TemplateGallery, { TemplateDialog, TemplateThumbnail } from '../components/TemplateGallery';

export default function Templates() {
  const { token } = useSelector(state => state.auth);
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const creatingRef = useRef(false);
  const createResume = async event => {
    event.preventDefault();
    if (!selected || creatingRef.current) return;
    if (!token) return toast.error('Please sign in to create a resume.');
    creatingRef.current = true;
    setCreating(true);
    try {
      const { data } = await api.post('/api/resumes/create', { title: title.trim() || `${selected.name} Resume`, template: selected.id }, { headers: { Authorization: token } });
      toast.success('Template selected. Add your details to get started.');
      navigate(`/app/builder/${data.resume._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create your resume. Please try again.');
    } finally { creatingRef.current = false; setCreating(false); }
  };
  return <main className="templates-page">
    <div className="templates-page-inner">
      <Link to="/app" className="templates-back">Dashboard</Link>
      <header className="templates-hero"><div><span className="templates-eyebrow">THE RESUME COLLECTION</span><h1>A strong resume starts<br />with the right template.</h1><p>Browse 20 thoughtfully designed layouts. Pick your starting point, add your story, and make it yours.</p></div><div className="templates-steps"><span className="current"><Check size={16} /> Choose a template</span><span><FileText size={16} /> Add your information</span><span>Export your resume</span></div></header>
      <div className="templates-guidance"><Check size={17} /><p>Designed for clear reading: simple typography, standard sections, and real text. Match your content to the role and follow the employer's requested file format.</p></div>
      <TemplateGallery onSelect={template => { setSelected(template); setTitle(''); }} />
      <p className="templates-footnote">Original layouts inspired by classic typeset resumes. Sample content is for preview only. ATS compatibility varies by system; no template guarantees a screening result.</p>
    </div>
    {selected && <TemplateDialog title={`${selected.name} template`} onClose={() => setSelected(null)} busy={creating}>
      <div className="template-detail"><div className="template-detail-paper"><TemplateThumbnail template={selected} large /></div><form className="template-detail-form" onSubmit={createResume}><span className="templates-eyebrow">{selected.category} / ATS-friendly</span><h3>{selected.name}</h3><p>{selected.description}</p><ul><li>Single-column reading order</li><li>Standard resume sections</li><li>Selectable text in PDF export</li><li>Change templates without retyping</li></ul><label htmlFor="new-resume-title">Resume title <span>(optional)</span></label><input id="new-resume-title" value={title} onChange={event => setTitle(event.target.value)} maxLength={120} placeholder={`${selected.name} Resume`} disabled={creating} /><button className="template-primary-button" type="submit" disabled={creating}>{creating ? <><Loader2 size={17} className="animate-spin" /> Creating...</> : 'Use this template'}</button><p className="template-detail-note">You will start with an empty resume. Your information goes in next.</p></form></div>
    </TemplateDialog>}
  </main>;
}
