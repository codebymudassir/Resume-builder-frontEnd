import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function useHomeMotion(root, enabled) {
  useEffect(() => {
    if (!enabled) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const select = gsap.utils.selector(root);
      gsap.from(select('.home-hero-copy > *'), { y: 26, autoAlpha: 0, stagger: .1, duration: .85, ease: 'power3.out', delay: .1 });
      const groups = ['.home-feature-grid', '.home-template-grid', '.home-steps', '.home-tool-links'];
      groups.forEach(selector => {
        const group = root.current.querySelector(selector);
        if (!group) return;
        gsap.from(group.children, { y: 45, rotationX: 9, autoAlpha: 0, transformPerspective: 900, stagger: .12, duration: .85, ease: 'power3.out', scrollTrigger: { trigger: group, start: 'top 90%', once: true } });
      });
      select('.home-section-heading, .home-centered-heading, .home-tools-intro, .home-final-cta').forEach(element => {
        gsap.from(element, { y: 25, autoAlpha: 0, duration: .75, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 92%', once: true } });
      });
      const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(refresh);
    }, root);
    return () => media.revert();
  }, [root, enabled]);
}
