'use client';
// Auto-scrolling review strip, driven by a GPU transform (sub-pixel smooth, no jitter).
// Pauses on hover/touch, can be dragged or swiped, loops seamlessly (content rendered twice).

import { useEffect, useRef } from 'react';

export default function Marquee({ children, speed = 40 }) {
  const box = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    const el = box.current;
    const tr = track.current;
    if (!el || !tr) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let paused = false;
    let raf = 0;
    let last = performance.now();
    let pos = 0;
    let drag = null;
    let resumeT = 0;

    const half = () => tr.scrollWidth / 2;
    const norm = () => {
      const h = half();
      if (h <= 0) return;
      pos = ((pos % h) + h) % h;
    };
    const paint = () => { tr.style.transform = `translate3d(${-pos}px,0,0)`; };
    const tick = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!paused && !reduce && !drag) {
        pos += (speed * dt) / 1000;
        norm();
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    const pause = () => { clearTimeout(resumeT); paused = true; };
    const resume = (ms = 0) => {
      clearTimeout(resumeT);
      resumeT = setTimeout(() => { last = performance.now(); paused = false; }, ms);
    };

    const down = (e) => {
      pause();
      drag = { x: e.clientX, y: e.clientY, p: pos, moved: false, type: e.pointerType, axis: null };
    };
    const move = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis !== 'x') return;
      if (!drag.moved) { drag.moved = true; el.classList.add('marquee--drag'); }
      pos = drag.p - dx;
      norm();
      paint();
    };
    const up = () => {
      if (!drag) return;
      const wasMouse = drag.type === 'mouse';
      el.classList.remove('marquee--drag');
      drag = null;
      resume(wasMouse && el.matches(':hover') ? 1e9 : 1500);
    };
    const enter = (e) => { if (e.pointerType === 'mouse') pause(); };
    const leave = (e) => { if (e.pointerType === 'mouse' && !drag) resume(300); };
    const click = (e) => { if (el.classList.contains('marquee--drag')) e.preventDefault(); };

    paint();
    raf = requestAnimationFrame(tick);
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('click', click, true);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resumeT);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('click', click, true);
    };
  }, [speed]);

  return (
    <div className="marquee marquee--js marquee--tf" ref={box}>
      <ul className="marquee-track" ref={track}>{children}</ul>
    </div>
  );
}
