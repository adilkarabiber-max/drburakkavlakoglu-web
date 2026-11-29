'use client';
// Auto-scrolling review strip. Pauses while hovered/touched, resumes when released,
// and can be dragged or swiped left/right. Loops seamlessly (content is rendered twice).

import { useEffect, useRef } from 'react';

export default function Marquee({ children, speed = 40 }) {
  const box = useRef(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let paused = false;
    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;
    let drag = null;
    let resumeT = 0;

    const half = () => el.scrollWidth / 2;
    const wrap = () => {
      const h = half();
      if (h <= 0) return;
      if (el.scrollLeft >= h) el.scrollLeft -= h;
      else if (el.scrollLeft <= 0) el.scrollLeft += h;
      pos = el.scrollLeft;
    };
    const tick = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!paused && !reduce) {
        pos += (speed * dt) / 1000;
        el.scrollLeft = pos;
        if (el.scrollLeft >= half()) { pos -= half(); el.scrollLeft = pos; }
      }
      raf = requestAnimationFrame(tick);
    };
    const pause = () => { clearTimeout(resumeT); paused = true; };
    const resume = (ms = 0) => {
      clearTimeout(resumeT);
      resumeT = setTimeout(() => { pos = el.scrollLeft; last = performance.now(); paused = false; }, ms);
    };

    // Mouse drag (touch uses native scrolling)
    const down = (e) => {
      pause();
      if (e.pointerType === 'mouse') {
        drag = { x: e.clientX, s: el.scrollLeft, moved: false };
        el.classList.add('marquee--drag');
      }
    };
    const move = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) drag.moved = true;
      el.scrollLeft = drag.s - dx;
      wrap();
      drag.s = el.scrollLeft + dx;
    };
    const up = (e) => {
      if (drag) {
        el.classList.remove('marquee--drag');
        drag = null;
      }
      resume(e && e.pointerType === 'mouse' && el.matches(':hover') ? 1e9 : 1200);
    };
    const onScroll = () => { if (paused) wrap(); };
    const enter = (e) => { if (e.pointerType === 'mouse') pause(); };
    const leave = (e) => { if (e.pointerType === 'mouse' && !drag) resume(300); };
    const touchEnd = () => resume(1500);

    el.scrollLeft = 1;
    pos = 1;
    raf = requestAnimationFrame(tick);
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('touchend', touchEnd, { passive: true });
    el.addEventListener('touchcancel', touchEnd, { passive: true });
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('wheel', () => { pause(); resume(1500); }, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resumeT);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('touchstart', pause);
      el.removeEventListener('touchend', touchEnd);
      el.removeEventListener('touchcancel', touchEnd);
      el.removeEventListener('scroll', onScroll);
    };
  }, [speed]);

  return (
    <div className="marquee marquee--js" ref={box}>
      <ul className="marquee-track">{children}</ul>
    </div>
  );
}
