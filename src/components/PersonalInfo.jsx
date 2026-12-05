import { useEffect, useState } from 'react';
import { User, Upload, X } from 'lucide-react';

const fields = [
  { label: 'Full name', key: 'full_name', required: true, placeholder: 'e.g. Alex Morgan', autoComplete: 'name' },
  { label: 'Professional title', key: 'profession', placeholder: 'e.g. Product Designer', autoComplete: 'organization-title' },
  { label: 'Email address', key: 'email', type: 'email', required: true, placeholder: 'alex@example.com', autoComplete: 'email' },
  { label: 'Phone number', key: 'phone', type: 'tel', placeholder: '+92 300 1234567', autoComplete: 'tel' },
  { label: 'Location', key: 'location', placeholder: 'City, Country', autoComplete: 'address-level2' },
  { label: 'LinkedIn profile', key: 'linkedin', type: 'url', placeholder: 'https://linkedin.com/in/yourname' },
  { label: 'Website or portfolio', key: 'website', type: 'url', placeholder: 'https://yourportfolio.com' },
];

const PersonalInfo = ({ data, onchange, removeBackground, setRemoveBackground, hidePhoto = false }) => {
  const [imagePreview, setImagePreview] = useState('');
  const [imageError, setImageError] = useState('');
  useEffect(() => {
    if (!(data.image instanceof File)) { setImagePreview(data.image || ''); return; }
    const url = URL.createObjectURL(data.image);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [data.image]);

  const handleChange = (field, value) => onchange({ ...data, [field]: value });

  return (
    <div className="personal-info-form">
      <div className="personal-info-heading"><h3>Personal information</h3><p>Make it easy for employers to get in touch.</p></div>
      {!hidePhoto && <div className="personal-photo-card">
        <div className="personal-photo-preview">{imagePreview ? <img src={imagePreview} alt="Your profile" /> : <User size={28} />}</div>
        <div className="personal-photo-copy"><strong>Profile photo <span>Optional</span></strong><p>Use a clear, professional headshot.</p>
          <div className="personal-photo-actions">
            <label className="personal-photo-upload"><Upload size={14} />{imagePreview ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/jpeg,image/png" aria-label="Upload profile photo" onChange={e => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!['image/jpeg', 'image/png'].includes(file.type)) { setImageError('Please choose a JPG or PNG image.'); e.target.value = ''; return; }
              setImageError(''); handleChange('image', file); e.target.value = '';
            }} /></label>
            {imagePreview && <button type="button" aria-label="Remove profile photo" onClick={() => { handleChange('image', ''); setRemoveBackground(false); }}><X size={16} /></button>}
          </div>
          <small>JPG or PNG</small>
        </div>
      </div>}
      {hidePhoto && <p className="personal-ats-note">This ATS-friendly template uses a text-only layout. Your contact details appear at the top of the resume.</p>}
      {imageError && <p role="alert" className="text-sm text-red-600">{imageError}</p>}
      {!hidePhoto && data.image instanceof File && <label className="personal-background-toggle"><input type="checkbox" checked={removeBackground} onChange={e => setRemoveBackground(e.target.checked)} /> Remove photo background when saving</label>}
      <div className="personal-fields">
        {fields.map(field => <div className="personal-field" key={field.key}>
          <label htmlFor={`personal-${field.key}`}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
          <input id={`personal-${field.key}`} type={field.type || 'text'} value={data[field.key] || ''} onChange={e => handleChange(field.key, e.target.value)} placeholder={field.placeholder} autoComplete={field.autoComplete} required={field.required} />
        </div>)}
      </div>
    </div>
  );
};

export default PersonalInfo;
