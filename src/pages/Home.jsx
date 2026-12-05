import { useRef, useState } from 'react';
import ResumeStage3D from '../components/Home/ResumeStage3D';
import useHomeMotion from '../hooks/useHomeMotion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Check, Sparkles, LayoutTemplate, FileText, Mic, ScanText, Download, Plus, Github, ChevronDown, Pause, Play } from 'lucide-react';
import Navbar from '../components/Navbar';
import { TemplateThumbnail } from '../components/TemplateGallery';
import { findResumeTemplate } from '../data/resumeTemplates';
import './Home.css';

const featuredTemplates = ['ats-executive', 'ats-scholar', 'ats-analyst'].map(findResumeTemplate);
const features = [
  { icon: LayoutTemplate, title: 'A design for your story', text: 'Choose from 20 professional templates with clear headings and thoughtful typography.' },
  { icon: Sparkles, title: 'Find the right words', text: 'Work with your AI assistant to build a first draft or refine the experience you already have.' },
  { icon: FileText, title: 'See every change', text: 'Edit your details alongside a live preview, then save the version you want to keep.' },
  { icon: Download, title: 'Ready to share', text: 'Export through your browser as a PDF, or make your resume public and share its link.' },
];
const faqs = [
  ['How do I get started?', 'Create an account, choose a template, and add your information. You can also import a text-based PDF from your dashboard.'],
  ['Can I change my template later?', 'Yes. Open Templates in the resume editor and select a new design. Your information stays in place. Save your changes when you are ready.'],
  ['Are the templates ATS-friendly?', 'The template collection uses single-column text, standard section headings and simple typography. Tailor your content to the role and follow the file format requested by the employer. Compatibility can vary between applicant tracking systems.'],
  ['How do I download or share my resume?', 'Choose Export PDF in the editor and use Save as PDF in your browser print dialog. To share a link, make your resume public and select Share.'],
];

export default function Home() {
  const { user } = useSelector(state => state.auth);
  const pageRef = useRef(null);
  const [motionEnabled, setMotionEnabled] = useState(true);
  useHomeMotion(pageRef, motionEnabled);
  const startLink = user ? '/app/templates' : '/app?state=register';
  return <div ref={pageRef} className={`home-page home-immersive ${motionEnabled ? "motion-enabled" : "motion-paused"}`}><Navbar variant="public" />
    <main>
      <section className="home-hero home-container"><div className="home-hero-copy"><span className="home-kicker"><Sparkles size={14} /> A LITTLE GUIDANCE. A STRONGER RESUME.</span><h1>Your experience.<br />Your story.<br /><em>Your next chapter.</em></h1><p>Build a resume that feels like you, with professional templates and thoughtful AI support. From your first draft to your next opportunity.</p><div className="home-hero-actions"><Link to={startLink} className="home-button home-button-primary"><Plus size={17} /> Create your resume</Link><a href="#templates" className="home-button">Explore templates</a></div><div className="home-hero-points"><span><Check size={14} /> 20 professional layouts</span><span><Check size={14} /> Live preview</span><span><Check size={14} /> PDF export</span></div></div>
        <div className="home-3d-visual"><div className="home-scene-toolbar"><span>YOUR NEXT CHAPTER, IN A NEW DIMENSION</span><button onClick={() => setMotionEnabled(value => !value)} aria-pressed={!motionEnabled} aria-label={motionEnabled ? 'Pause animations' : 'Enable animations'}>{motionEnabled ? <Pause size={13} /> : <Play size={13} />}<span>{motionEnabled ? 'Pause motion' : 'Enable motion'}</span></button></div><ResumeStage3D motionEnabled={motionEnabled} /></div>
      </section>
      <div className="home-value-strip"><div className="home-container"><span><LayoutTemplate size={19} /> Thoughtfully designed templates</span><span><Sparkles size={19} /> AI writing support</span><span><ScanText size={19} /> Resume feedback</span><span><Mic size={19} /> Interview preparation</span></div></div>
      <section className="home-section home-container" id="features"><div className="home-section-heading"><div><span className="home-eyebrow">LESS FRICTION. MORE FOCUS.</span><h2>Everything your next<br />opportunity needs.</h2></div><p>Keep your resume, ideas and preparation in one place. Spend your energy on what you want to say.</p></div><div className="home-feature-grid">{features.map(({icon: Icon,title,text}) => <article className="home-feature" key={title}><span><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="home-templates-section" id="templates"><div className="home-container"><div className="home-section-heading"><div><span className="home-eyebrow">FIND YOUR STARTING POINT</span><h2>A strong first impression,<br />in your own style.</h2></div><div><p>From timeless academic layouts to confident executive designs. Find the one that fits your next step.</p><Link to="/app/templates" className="home-inline-link">Browse all 20 templates</Link></div></div><div className="home-template-grid">{featuredTemplates.map(template => <Link to="/app/templates" className="home-template-card" key={template.id}><div className="home-template-paper"><TemplateThumbnail template={template} /></div><div className="home-template-info"><div><h3>{template.name}</h3><span>{template.layoutLabel}</span></div><span className="home-template-tag">{template.category}</span></div></Link>)}</div></div></section>
      <section className="home-section home-container" id="how-it-works"><div className="home-centered-heading"><span className="home-eyebrow">FROM A BLANK PAGE TO YOUR NEXT CHAPTER</span><h2>A simple process. A resume that is yours.</h2></div><div className="home-steps">{[{icon:LayoutTemplate,title:'Choose your starting point',text:'Explore the template collection and pick a layout that suits your experience.'},{icon:FileText,title:'Make it your own',text:'Add your details, bring in your existing resume, or ask your AI assistant for help.'},{icon:Download,title:'Save, export and share',text:'Review your work, save your changes and export a PDF for your next application.'}].map(({icon:Icon,title,text},i) => <article key={title}><div className="home-step-icon"><Icon size={24} /><span>{i+1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="home-career-tools home-container"><div className="home-tools-intro"><span className="home-eyebrow">BEYOND THE RESUME</span><h2>Feel more prepared<br />for what comes next.</h2><p>Refine your application and practice telling your story before the real conversation.</p></div><div className="home-tool-links"><Link to="/analyze-resume"><span className="home-tool-symbol"><ScanText size={24} /></span><div><h3>A fresh perspective on your resume</h3><p>Get AI feedback and identify areas to improve.</p><strong>Analyze your resume</strong></div></Link><Link to="/interview-agent"><span className="home-tool-symbol"><Mic size={24} /></span><div><h3>Practice before the big moment</h3><p>Prepare for questions with your interview agent.</p><strong>Start interview practice</strong></div></Link></div></section>
      <section className="home-section home-container home-faq" id="faq"><div><span className="home-eyebrow">A FEW THINGS TO KNOW</span><h2>Questions?<br />Start here.</h2><p>A little clarity before your next step.</p></div><div className="home-faq-list">{faqs.map(([question,answer]) => <details key={question}><summary>{question}<ChevronDown size={17} /></summary><p>{answer}</p></details>)}</div></section>
      <section className="home-final-cta home-container" id="cta"><span className="home-eyebrow">YOUR NEXT CHAPTER IS WAITING</span><h2>Give your experience<br />the introduction it deserves.</h2><p>Start with a template. Make it your own.</p><Link to={startLink} className="home-button home-button-primary"><Plus size={17} /> Build my resume</Link></section>
    </main>
    <footer className="home-footer"><div className="home-container"><div className="home-footer-top"><div><Link to="/" className="home-footer-brand">resume<span>.</span></Link><p>Thoughtful tools for your next chapter.</p></div><nav aria-label="Footer navigation"><a href="#features">Features</a><a href="#templates">Templates</a><a href="#how-it-works">How it works</a><Link to="/app">Dashboard</Link></nav></div><div className="home-footer-bottom"><span>&copy; {new Date().getFullYear()} Resume Builder.</span><a href="https://github.com/Mudassir-ahmad551080" target="_blank" rel="noreferrer"><Github size={16} /> Find us on GitHub</a></div></div></footer>
  </div>;
}
