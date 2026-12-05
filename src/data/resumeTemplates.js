// Each preset defines typography, hierarchy, spacing and reading order.
const professional = ['summary', 'experience', 'education', 'projects', 'skills'];
const technical = ['summary', 'skills', 'experience', 'projects', 'education'];
const graduate = ['summary', 'education', 'projects', 'experience', 'skills'];
const projectFirst = ['summary', 'projects', 'skills', 'experience', 'education'];
const make = (id, name, category, description, font, header, heading, density, order, extra = {}) => ({
  id: `ats-${id}`, name, category, description, font, header, heading, density, order,
  accent: '#25374a', nameSize: 28, dates: 'inline', ...extra,
});
const layouts = {
  scholar: { layout: 'scholar', layoutLabel: 'Academic manuscript', contactStyle: 'lines', entryStyle: 'institution', nameSize: 34, description: 'A formal academic manuscript: centered serif masthead, education-first entries and double-rule section dividers.' },
  clarity: { layout: 'clarity', layoutLabel: 'Modern letterhead', contactStyle: 'strip', entryStyle: 'company', nameSize: 42, description: 'An oversized modern letterhead, compact contact strip and company-first experience with generous white space.' },
  engineer: { layout: 'engineer', layoutLabel: 'Technical brief', contactStyle: 'lines', entryStyle: 'inline', nameSize: 30, description: 'A technical brief with boxed section labels, inline role and employer headings, and skills at the top.' },
  executive: { layout: 'executive', layoutLabel: 'Executive masthead', contactStyle: 'lines', entryStyle: 'company', nameSize: 40, description: 'A deep navy masthead, prominent employer names and finely ruled sections for experienced professionals.' },
  graduate: { layout: 'graduate', layoutLabel: 'Campus modern', contactStyle: 'strip', entryStyle: 'institution', nameSize: 38, description: 'A light modern nameplate with a bold top rule, open section headings and prominent education credentials.' },
  precision: { layout: 'precision', layoutLabel: 'Structured technical', contactStyle: 'stacked', entryStyle: 'date-first', nameSize: 32, description: 'A structured technical document with a monospaced masthead, dated entries and clear horizontal separators.' },
  heritage: { layout: 'heritage', layoutLabel: 'Traditional legal', contactStyle: 'lines', entryStyle: 'inline', nameSize: 33, description: 'A traditional legal-style resume with a centered Times masthead, double rules and compact inline entries.' },
  minimalist: { layout: 'minimalist', layoutLabel: 'Swiss minimal', contactStyle: 'stacked', entryStyle: 'date-first', nameSize: 49, description: 'A striking Swiss-inspired nameplate, stacked contact details and date-led entries with generous breathing room.' },
  research: { layout: 'research', layoutLabel: 'Research dossier', contactStyle: 'stacked', entryStyle: 'institution', nameSize: 36, description: 'An academic dossier with a left-ruled masthead, institution-first education and italic serif section titles.' },
  consultant: { layout: 'consultant', layoutLabel: 'Consulting standard', contactStyle: 'strip', entryStyle: 'company', nameSize: 31, description: 'A concise consulting format with uppercase employer names, bold black section rules and a centered header.' },
  developer: { layout: 'developer', layoutLabel: 'Developer document', contactStyle: 'lines', entryStyle: 'inline', nameSize: 35, description: 'A developer-focused document with a dark technical masthead, project-first ordering and understated section labels.' },
  fellowship: { layout: 'fellowship', layoutLabel: 'Academic folio', contactStyle: 'lines', entryStyle: 'institution', nameSize: 39, description: 'An academic folio with a centered serif title, framed contact details and spacious education-led sections.' },
  essential: { layout: 'essential', layoutLabel: 'Compact plain text', contactStyle: 'lines', entryStyle: 'inline', nameSize: 27, description: 'A compact plain-text layout with inline entries, short section rules and minimal decoration.' },
  analyst: { layout: 'analyst', layoutLabel: 'Business report', contactStyle: 'strip', entryStyle: 'company', nameSize: 37, description: 'A business-report layout with a pale blue nameplate, full-width section bands and distinct employer headings.' },
  intern: { layout: 'intern', layoutLabel: 'Early career', contactStyle: 'lines', entryStyle: 'institution', nameSize: 36, description: 'A fresh early-career layout with a compact contact block, bold education headings and clearly separated projects.' },
  editorial: { layout: 'editorial', layoutLabel: 'Editorial serif', contactStyle: 'strip', entryStyle: 'date-first', nameSize: 52, description: 'An editorial serif layout with an oversized name, a fine contact rule and elegant date-led entries.' },
  leadership: { layout: 'leadership', layoutLabel: 'Corporate statement', contactStyle: 'strip', entryStyle: 'company', nameSize: 43, description: 'A confident corporate statement with a thick masthead rule, dark section bands and employer-first experience.' },
  portfolio: { layout: 'portfolio', layoutLabel: 'Project showcase', contactStyle: 'lines', entryStyle: 'inline', nameSize: 40, description: 'A project-first showcase with a framed nameplate, open typography and strongly separated project entries.' },
  foundation: { layout: 'foundation', layoutLabel: 'Graduate classic', contactStyle: 'strip', entryStyle: 'institution', nameSize: 32, description: 'A disciplined graduate layout with a compact Times header, understated section bands and institution-led education.' },
  serif: { layout: 'serif', layoutLabel: 'Literary professional', contactStyle: 'stacked', entryStyle: 'company', nameSize: 45, description: 'A literary professional layout with a large serif name, inset contact details and small-cap section titles.' },
};
export const resumeTemplates = [
  make('scholar', 'Scholar', 'Academic', 'Traditional serif typography with centered contact details and fine section rules.', 'serif', 'center', 'rule', 'standard', graduate),
  make('clarity', 'Clarity', 'Professional', 'A clean left-aligned header, generous spacing and understated headings.', 'sans', 'left', 'plain', 'airy', professional),
  make('engineer', 'Engineer', 'Technical', 'Skills near the top, compact entries and bold technical section labels.', 'sans', 'left', 'rule', 'compact', technical, { headingCaps: true }),
  make('executive', 'Executive', 'Professional', 'A strong nameplate with a double divider and an experience-led structure.', 'serif', 'rule', 'double', 'standard', professional, { nameSize: 32 }),
  make('graduate', 'Graduate', 'Student', 'Education and projects take the lead in this approachable graduate layout.', 'sans', 'center', 'rule', 'airy', graduate),
  make('precision', 'Precision', 'Technical', 'Monospaced headings, tight spacing and a skills-first reading order.', 'sans', 'rule', 'mono', 'compact', technical, { nameFont: 'mono', headingCaps: true }),
  make('heritage', 'Heritage', 'Professional', 'Classic Times typography with uppercase headings and chronological experience.', 'times', 'center', 'double', 'standard', professional, { headingCaps: true }),
  make('minimalist', 'Minimalist', 'Minimal', 'Open whitespace, subtle section labels and an uncluttered left-aligned header.', 'sans', 'left', 'plain', 'airy', professional, { nameSize: 25, dates: 'below' }),
  make('research', 'Research', 'Academic', 'A serif academic layout that places education and project work up front.', 'serif', 'left', 'italic', 'standard', graduate, { dates: 'below' }),
  make('consultant', 'Consultant', 'Professional', 'A centered nameplate with strong headings and a compact experience section.', 'sans', 'center', 'rule', 'compact', professional, { headingCaps: true, nameSize: 30 }),
  make('developer', 'Developer', 'Technical', 'Project-led storytelling with monospaced labels and clearly listed skills.', 'sans', 'left', 'mono', 'standard', projectFirst, { nameFont: 'mono' }),
  make('fellowship', 'Fellowship', 'Academic', 'Airy serif text and small-cap headings for academic applications.', 'times', 'center', 'smallcaps', 'airy', graduate, { dates: 'below' }),
  make('essential', 'Essential', 'Minimal', 'A compact, plain-text approach with bold headings and no decorative rules.', 'sans', 'left', 'plain', 'compact', professional, { headingCaps: true, nameSize: 24 }),
  make('analyst', 'Analyst', 'Technical', 'Clear skills and experience hierarchy with restrained blue section rules.', 'sans', 'rule', 'rule', 'standard', technical, { accent: '#244666' }),
  make('intern', 'Intern', 'Student', 'A simple student layout with education first and room for practical projects.', 'sans', 'left', 'rule', 'standard', graduate, { dates: 'below', nameSize: 26 }),
  make('editorial', 'Editorial', 'Minimal', 'A large serif name, italic section titles and a calm vertical rhythm.', 'serif', 'rule', 'italic', 'airy', professional, { nameSize: 34 }),
  make('leadership', 'Leadership', 'Professional', 'A bold sans-serif header, double section rules and prominent experience.', 'sans', 'rule', 'double', 'standard', professional, { headingCaps: true, nameSize: 31 }),
  make('portfolio', 'Portfolio', 'Technical', 'Projects appear first, supported by a compact skills list and clear headings.', 'sans', 'center', 'plain', 'standard', projectFirst, { headingCaps: true }),
  make('foundation', 'Foundation', 'Student', 'Compact serif typography with education and projects as the foundation.', 'times', 'left', 'rule', 'compact', graduate, { headingCaps: true }),
  make('serif', 'Serif', 'Minimal', 'Classic book-like typography with small-cap labels and dates on their own line.', 'serif', 'left', 'smallcaps', 'standard', professional, { dates: 'below', nameSize: 30 }),
].map(template => ({ ...template, ...layouts[template.id.replace('ats-', '')] }));
export const templateCategories = ['All templates', 'Professional', 'Technical', 'Academic', 'Student', 'Minimal'];
export const findResumeTemplate = id => resumeTemplates.find(template => template.id === id);
export const DEFAULT_TEMPLATE = 'ats-scholar';

export const templateSample = {
  personal_info: { full_name: 'Alex Morgan', profession: 'Software Engineer', email: 'alex.morgan@example.com', phone: '+1 555 012 3456', location: 'Austin, TX', linkedin: 'linkedin.com/in/alexmorgan', website: 'alexmorgan.dev' },
  professional_summary: 'Software engineer with experience building reliable web applications and accessible user experiences. Combines thoughtful problem-solving with clear communication and a practical approach to delivery.',
  experience: [
    { position: 'Software Engineer', company: 'Northstar Technologies', start_date: '2022-06', is_current: true, description: 'Built customer-facing applications with React, Node.js and PostgreSQL.\nCollaborated with product and design teams to deliver accessible features.\nImproved release reliability through automated tests and code reviews.' },
    { position: 'Junior Developer', company: 'Brightside Studio', start_date: '2020-08', end_date: '2022-05', description: 'Developed responsive websites for small businesses.\nDocumented reusable components and supported application maintenance.' },
  ],
  education: [{ degree: 'Bachelor of Science', field: 'Computer Science', institute: 'State University', graduation_date: '2020-05', gpa: '3.8 / 4.0' }],
  projects: [{ name: 'Community Resource Portal', type: 'Web application', description: 'Created a searchable directory connecting residents with local services.\nDesigned an accessible interface with clear navigation and responsive layouts.', link: 'example.com/community', code_link: 'github.com/example/community' }],
  skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Git', 'Testing', 'Accessibility'],
};
