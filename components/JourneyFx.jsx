'use client';

import { useEffect } from 'react';

// Lights up the journey steps one after another (and fills the line between them) when the section scrolls into view.
export default function JourneyFx() {
  useEffect(() => {
    const list = document.querySelector('#journey .jsteps');
    if (!list) return undefined;
    const steps = [...list.querySelectorAll('.jstep')];
    const all = () => steps.forEach((s) => s.classList.add('is-on', 'is-done'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      all();
      return undefined;
    }
    const timers = [];
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      steps.forEach((s, k) => {
        timers.push(setTimeout(() => s.classList.add('is-on'), k * 850));
        timers.push(setTimeout(() => s.classList.add('is-done'), k * 850 + 150));
      });
    }, { threshold: 0.35 });
    io.observe(list);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);
  return null;
}
