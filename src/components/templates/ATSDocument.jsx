import { findResumeTemplate, resumeTemplates } from '../../data/resumeTemplates';
import './ATSDocument.css';

const fonts = { sans: 'Arial, Helvetica, sans-serif', serif: 'Georgia, Times New Roman, serif', times: 'Times New Roman, Times, serif', mono: 'Courier New, Courier, monospace' };
const date = value => {
  if (!value) return '';
  const match = String(value).match(/^(\d{4})-(\d{2})/);
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) return String(value);
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(match[2]) - 1]} ${match[1]}`;
};
const bullets = text => text ? <ul>{String(text).split('\n').map(line => line.replace(/^[\s\u2022*-]+/, '').trim()).filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}</ul> : null;
const array = value => Array.isArray(value) ? value : [];

export default function ATSDocument({ data = {}, template, accentColor }) {
  const design = findResumeTemplate(template) || resumeTemplates[0];
  const personal = data.personal_info || {};
  const summary = data.professionalSummary ?? data.professional_summary;
  const contacts = [personal.email, personal.phone, personal.location, personal.linkedin, personal.website].filter(Boolean);
  const entries = (items, render) => array(items).map((item, index) => <div className="ats-entry" key={item._id || index}>{render(item)}</div>);
  const heading = (title, dates, organization, institution = false) => {
    const organizationFirst = organization && (design.entryStyle === 'company' || (institution && design.entryStyle === 'institution'));
    const inline = design.entryStyle === 'inline';
    return <div className="ats-entry-intro">
      {design.entryStyle === 'date-first' && dates && <p className="ats-date-eyebrow">{dates}</p>}
      <div className="ats-entry-heading"><h3>{organizationFirst ? organization : title}{inline && organization && <span className="ats-inline-organization"> / {organization}</span>}</h3>{design.entryStyle !== 'date-first' && dates && <p className="ats-dates">{dates}</p>}</div>
      {organizationFirst ? <p className="ats-role">{title}</p> : !inline && organization && <p className="ats-organization">{organization}</p>}
    </div>;
  };
  const sections = {
    summary: summary && <section className="ats-section-summary"><h2>Professional Summary</h2><p className="ats-summary">{summary}</p></section>,
    experience: array(data.experience).length > 0 && <section className="ats-section-experience"><h2>Work Experience</h2>{entries(data.experience, item => <>
      {heading(item.position || 'Position', [date(item.start_date), item.is_current ? 'Present' : date(item.end_date)].filter(Boolean).join(' - '), item.company)}
      {bullets(item.description)}
    </>)}</section>,
    education: array(data.education).length > 0 && <section className="ats-section-education"><h2>Education</h2>{entries(data.education, item => <>
      {heading([item.degree, item.field].filter(Boolean).join(' in '), date(item.graduation_date), item.institute, true)}
      {(item.gpa || item.marks) && <p>{[item.gpa && `GPA: ${item.gpa}`, item.marks && `Marks: ${item.marks}`].filter(Boolean).join(' | ')}</p>}
    </>)}</section>,
    projects: array(data.projects).length > 0 && <section className="ats-section-projects"><h2>Projects</h2>{entries(data.projects, item => <>
      {heading(item.name || 'Project')}{item.type && <p className="ats-organization">{item.type}</p>}
      {bullets(item.description)}{item.link && <p className="ats-link">Project: {item.link}</p>}{item.code_link && <p className="ats-link">Source: {item.code_link}</p>}
    </>)}</section>,
    skills: array(data.skills).length > 0 && <section className="ats-section-skills"><h2>Skills</h2><p>{data.skills.join(', ')}</p></section>,
  };
  return <article className={`ats-document ats-layout-${design.layout} ats-contact-${design.contactStyle} ats-header-${design.header} ats-heading-${design.heading} ats-density-${design.density} ats-dates-${design.dates} ${design.headingCaps ? 'ats-uppercase' : ''}`}
    style={{ '--ats-font': fonts[design.font], '--ats-name-font': fonts[design.nameFont || design.font], '--ats-accent': accentColor || design.accent, '--ats-name-size': `${design.nameSize}px` }}>
    <div className="ats-nameplate"><h1>{personal.full_name || 'Your Name'}</h1>{personal.profession && <p className="ats-profession">{personal.profession}</p>}{contacts.length > 0 && <p className="ats-contacts">{contacts.map((contact, index) => <span key={index}>{contact}</span>)}</p>}</div>
    {design.order.map(key => sections[key] ? <div key={key}>{sections[key]}</div> : null)}
  </article>;
}
