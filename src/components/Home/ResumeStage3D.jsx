import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Check, Sparkles, Layers3, MousePointer2 } from 'lucide-react';
import { TemplateThumbnail } from '../TemplateGallery';
import { findResumeTemplate } from '../../data/resumeTemplates';
import './ResumeStage3D.css';

const cards = [
  { id: 'ats-scholar', className: 'resume-stage-back', label: 'Scholar' },
  { id: 'ats-analyst', className: 'resume-stage-side', label: 'Analyst' },
  { id: 'ats-executive', className: 'resume-stage-front', label: 'Executive' },
];

export default function ResumeStage3D({ motionEnabled }) {
  const root = useRef(null);
  useEffect(() => {
    if (!motionEnabled) return;
    const media = gsap.matchMedia();
    media.add({ animate: '(prefers-reduced-motion: no-preference)', pointer: '(hover: hover) and (pointer: fine)', desktop: '(min-width: 700px)' }, context => {
      if (!context.conditions.animate) return;
      const stage = root.current;
      const rig = stage.querySelector('.resume-stage-rig');
      const select = gsap.utils.selector(stage);
      const loop = gsap.timeline({ repeat: -1, yoyo: true });
      loop.to(select('.resume-stage-float'), { y: context.conditions.desktop ? -17 : -8, rotationZ: 2, duration: 3.8, ease: 'sine.inOut' }, 0)
        .to(select('.resume-stage-badge'), { y: -12, duration: 3.8, ease: 'sine.inOut' }, 0)
        .to(select('.resume-stage-orb'), { y: -25, x: 12, duration: 3.8, ease: 'sine.inOut' }, 0);
      const orbit = gsap.to(select('.resume-stage-orbit-inner'), { rotation: 360, duration: 38, repeat: -1, ease: 'none' });
      gsap.from(select('.resume-stage-intro'), { y: 60, rotationY: -25, scale: .86, autoAlpha: 0, duration: 1.5, ease: 'power3.out', delay: .15 });
      const xTo = gsap.quickTo(rig, 'rotationX', { duration: .8, ease: 'power3.out' });
      const yTo = gsap.quickTo(rig, 'rotationY', { duration: .8, ease: 'power3.out' });
      const move = event => {
        if (!context.conditions.pointer || !context.conditions.desktop) return;
        const box = stage.getBoundingClientRect();
        xTo(8 - ((event.clientY - box.top) / box.height - .5) * 13);
        yTo(-12 + ((event.clientX - box.left) / box.width - .5) * 20);
      };
      const leave = () => { xTo(8); yTo(-12); };
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerleave', leave);
      let inView = true;
      const updatePlayback = () => { const paused = document.hidden || !inView; loop.paused(paused); orbit.paused(paused); };
      const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updatePlayback(); });
      observer.observe(stage);
      document.addEventListener('visibilitychange', updatePlayback);
      updatePlayback();
      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', updatePlayback);
        stage.removeEventListener('pointermove', move);
        stage.removeEventListener('pointerleave', leave);
      };
    }, root);
    return () => media.revert();
  }, [motionEnabled]);

  return <div ref={root} className="resume-stage" role="img" aria-label="Three professional resume designs displayed as a floating three-dimensional stack">
    <div className="resume-stage-glow" aria-hidden="true" />
    <div className="resume-stage-grid" aria-hidden="true" />
    <div className="resume-stage-orbit" aria-hidden="true"><div className="resume-stage-orbit-inner"><i /><i /></div></div>
    <div className="resume-stage-orb resume-stage-orb-one" aria-hidden="true" /><div className="resume-stage-orb resume-stage-orb-two" aria-hidden="true" />
    <div className="resume-stage-shadow" aria-hidden="true" />
    <div className="resume-stage-intro" aria-hidden="true"><div className="resume-stage-rig"><div className="resume-stage-float">
      {cards.map(card => <div key={card.id} className={`resume-stage-card ${card.className}`}><div className="resume-stage-card-top"><span /><span /><span /><b>{card.label}</b></div><TemplateThumbnail template={findResumeTemplate(card.id)} /></div>)}
    </div></div></div>
    <div className="resume-stage-badge resume-stage-badge-ai" aria-hidden="true"><span className="resume-stage-badge-icon"><Sparkles size={21} /></span><div><small>YOUR AI WRITING PARTNER</small><strong>Your experience, well told.</strong><span className="resume-stage-writing"><i /><i /><i /></span></div></div>
    <div className="resume-stage-badge resume-stage-badge-layout" aria-hidden="true"><Layers3 size={20} /><div><strong>20 professional layouts</strong><small>Designed for your next chapter</small></div><Check size={15} /></div>
    <div className="resume-stage-caption" aria-hidden="true"><MousePointer2 size={13} /><span className="resume-stage-pointer-hint">Move your cursor to explore</span><span className="resume-stage-touch-hint">A new perspective on your resume</span><span>Sample designs</span></div>
  </div>;
}
