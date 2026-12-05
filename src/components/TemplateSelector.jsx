import { useState } from 'react';
import { Layout } from 'lucide-react';
import TemplateGallery, { TemplateDialog, TemplateThumbnail } from './TemplateGallery';

export default function TemplateSelector({ SelectedTemplate, onChange }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  return <div className="template-selector">
    <button type="button" aria-label="Browse resume templates" onClick={() => setOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700"><Layout size={16} /><span>Templates</span></button>
    {open && <TemplateDialog wide title={preview ? `${preview.name} template` : 'Choose your resume template'} onClose={() => { setOpen(false); setPreview(null); }}>
      {preview ? <div className="template-detail"><div className="template-detail-paper"><TemplateThumbnail template={preview} large /></div><div className="template-detail-form"><h3>{preview.name}</h3><p>{preview.description}</p><p>Your existing information will be kept. Save your resume after applying the new design.</p><button className="template-primary-button" onClick={() => { onChange(preview.id); setOpen(false); setPreview(null); }}>Apply template</button><button className="templates-back" onClick={() => setPreview(null)}>Back to all templates</button></div></div> : <TemplateGallery selectedId={SelectedTemplate} onSelect={setPreview} />}
    </TemplateDialog>}
  </div>;
}
