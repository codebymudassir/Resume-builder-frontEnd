import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Search, X } from 'lucide-react';
import ATSDocument from './templates/ATSDocument';
import { resumeTemplates, templateCategories, templateSample } from '../data/resumeTemplates';
import './TemplateGallery.css';

export function TemplateThumbnail({ template, large = false }) {
  const ref = useRef(null);
  const sheetRef = useRef(null);
  const [documentHeight, setDocumentHeight] = useState(1050);
  const [width, setWidth] = useState(large ? 600 : 260);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (ref.current) setWidth(ref.current.clientWidth);
      if (sheetRef.current) setDocumentHeight(sheetRef.current.scrollHeight);
    });
    if (ref.current) observer.observe(ref.current);
    if (sheetRef.current) observer.observe(sheetRef.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`template-thumbnail ${large ? 'template-thumbnail-large' : ''}`} aria-hidden="true" style={{ height: width * (large ? documentHeight : 1050) / 744 }}>
    <div ref={sheetRef} style={{ width: 744, transform: `scale(${width / 744})`, transformOrigin: 'top left', pointerEvents: 'none' }}>
      <ATSDocument data={templateSample} template={template.id} />
    </div>
  </div>;
}

export function TemplateDialog({ title, onClose, children, wide = false, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const focused = document.activeElement;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; focused?.focus(); };
  }, []);
  return createPortal(<dialog ref={ref} aria-label={title} className={`template-dialog ${wide ? 'template-dialog-wide' : ''}`} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="template-dialog-heading"><h2>{title}</h2><button type="button" disabled={busy} className="template-icon-button" onClick={onClose} aria-label="Close template dialog"><X size={21} /></button></div>
    {children}
  </dialog>, document.body);
}

export default function TemplateGallery({ onSelect, selectedId, actionLabel = 'Use template' }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All templates');
  const visible = resumeTemplates.filter(template => (category === 'All templates' || template.category === category) && `${template.name} ${template.category} ${template.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="template-gallery">
    <div className="template-gallery-controls">
      <div className="template-categories" aria-label="Filter templates">{templateCategories.map(item => <button key={item} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
      <label className="template-search"><Search size={17} /><span className="sr-only">Search templates</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search templates..." /></label>
    </div>
    <div className="template-results-count" role="status">{visible.length} templates <span>Single column / Selectable text / Standard headings</span></div>
    <div className="template-gallery-grid">
      {visible.map(template => <article className={`template-card ${selectedId === template.id ? 'template-card-selected' : ''}`} key={template.id}>
        <button className="template-card-preview" onClick={() => onSelect(template)} aria-label={`Preview and choose ${template.name}`}>
          <TemplateThumbnail template={template} /><span className="template-preview-label">Preview template</span>
        </button>
        <div className="template-card-info"><div className="template-card-title"><h3>{template.name}</h3><span>{template.category}</span></div><div className="template-layout-label">{template.layoutLabel}</div><p>{template.description}</p>
          <div className="template-card-bottom"><span><Check size={13} /> ATS-friendly</span><button onClick={() => onSelect(template)}>{selectedId === template.id ? 'Selected' : actionLabel}</button></div>
        </div>
      </article>)}
    </div>
    {visible.length === 0 && <div className="template-empty"><h3>No matching templates</h3><p>Try a different search or browse the full collection.</p><button onClick={() => { setQuery(''); setCategory('All templates'); }}>Show all templates</button></div>}
  </div>;
}
