import { useEffect, useRef, useState } from 'react';
import ATSDocument from './ATSDocument';

// Keep the document's typesetting stable at every preview size.
export default function ATSPreview(props) {
  const viewport = useRef(null);
  const sheet = useRef(null);
  const [size, setSize] = useState({ width: 744, height: 1050 });
  useEffect(() => {
    const update = () => {
      if (viewport.current && sheet.current) setSize({ width: viewport.current.clientWidth || 744, height: sheet.current.scrollHeight || 1050 });
    };
    const observer = new ResizeObserver(update);
    observer.observe(viewport.current);
    observer.observe(sheet.current);
    update();
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(size.width / 744, 1);
  return <div ref={viewport} className="ats-preview-container" style={{ height: size.height * scale }}><div ref={sheet} className="ats-preview-sheet" style={{ width: 744, transform: `scale(${scale})`, transformOrigin: 'top left' }}><ATSDocument {...props} /></div></div>;
}
