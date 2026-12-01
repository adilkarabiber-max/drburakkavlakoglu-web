'use client';
// Closes header menus (mega menu, mobile menu, language menu) on navigation,
// on a click outside them, on Escape, and after a link inside them is clicked.

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

function closeAll(except) {
  document.querySelectorAll('.hdr details[open]').forEach((d) => {
    if (!except || !d.contains(except)) d.removeAttribute('open');
  });
  const mega = document.querySelector('.hdr .mega');
  if (mega && (!except || !mega.contains(except))) {
    mega.classList.add('mega--shut');
    if (mega.contains(document.activeElement)) document.activeElement.blur();
  }
}

export default function MenuCloser() {
  const pathname = usePathname();

  useEffect(() => {
    closeAll(null);
  }, [pathname]);

  useEffect(() => {
    const mega = document.querySelector('.hdr .mega');
    const reopen = () => mega && mega.classList.remove('mega--shut');
    const onDown = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('.hdr a[href]') && t.closest('.mega-panel, .mnav-panel, .langmenu')) {
        setTimeout(() => closeAll(null), 0);
        return;
      }
      if (t.closest('.mega-btn')) {
        reopen();
        if (mega && mega.contains(document.activeElement) && !mega.classList.contains('mega--shut')) return;
      }
      closeAll(t);
    };
    const onKey = (e) => { if (e.key === 'Escape') closeAll(null); };
    const onLeave = () => reopen();
    // Opening one <details> closes the others
    const onToggle = (e) => {
      const d = e.target;
      if (d instanceof HTMLDetailsElement && d.open && d.matches('.hdr details:not(.mnav-cat)')) closeAll(d);
      // iOS Safari: content of a <details> opened inside the blurred header sometimes isn't painted – force a repaint
      if (d instanceof HTMLDetailsElement && d.matches('.mnav-cat')) {
        const panel = d.closest('.mnav-panel');
        if (panel) {
          panel.style.transform = 'translateZ(0.01px)';
          requestAnimationFrame(() => { void panel.offsetHeight; panel.style.transform = ''; });
        }
      }
    };
    document.addEventListener('click', onDown);
    document.addEventListener('keydown', onKey);
    document.addEventListener('toggle', onToggle, true);
    if (mega) mega.addEventListener('mouseleave', onLeave);
    return () => {
      document.removeEventListener('click', onDown);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('toggle', onToggle, true);
      if (mega) mega.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return null;
}
