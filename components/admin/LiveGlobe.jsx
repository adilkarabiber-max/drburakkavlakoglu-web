'use client';

import { useEffect, useRef, useState } from 'react';
import { LAND, CENTROIDS } from '@/lib/globe-dots';

const RAD = Math.PI / 180;

function vec(lat, lon) {
  const p = lat * RAD;
  const l = lon * RAD;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
}

// Rotating dotted globe with live visitors (canvas, no libraries).
export default function LiveGlobe({ rows }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const state = useRef({ lon: 16, lat: 46, drag: null, idleAt: 0, t0: 0 });
  const pointsRef = useRef([]);
  const [tip, setTip] = useState(null);

  // Group visitors per city
  const groups = {};
  rows.forEach((r) => {
    let lat = r.lat == null ? null : Number(r.lat);
    let lon = r.lon == null ? null : Number(r.lon);
    if ((lat == null || lon == null) && r.country && CENTROIDS[r.country]) [lon, lat] = CENTROIDS[r.country];
    if (lat == null || lon == null) return;
    const key = `${lat.toFixed(1)},${lon.toFixed(1)}`;
    const g = (groups[key] ||= { lat, lon, n: 0, label: [r.city, r.country].filter(Boolean).join(', ') });
    g.n += 1;
  });
  const visitors = Object.values(groups);
  pointsRef.current = visitors;

  useEffect(() => {
    const cv = canvas.current;
    const box = wrap.current;
    if (!cv || !box) return undefined;
    const ctx = cv.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const land = [];
    for (let i = 0; i < LAND.length; i += 2) land.push(vec(LAND[i] / 10, LAND[i + 1] / 10));
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let last = performance.now();

    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(box);

    // rotation: centre longitude / latitude
    const rot = (v) => {
      const s = state.current;
      const l = -s.lon * RAD;
      const p = -s.lat * RAD;
      // rotate around z by l, then around y by p
      const x1 = v[0] * Math.cos(l) - v[1] * Math.sin(l);
      const y1 = v[0] * Math.sin(l) + v[1] * Math.cos(l);
      const z1 = v[2];
      const x2 = x1 * Math.cos(p) - z1 * Math.sin(p);
      const z2 = x1 * Math.sin(p) + z1 * Math.cos(p);
      return [x2, y1, z2]; // x2 = depth (towards viewer), y1 = screen x, z2 = screen y
    };

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = state.current;
      if (!s.drag && !reduce && now > s.idleAt) {
        // gentle sway around Europe / Türkiye
        const target = 16 + 28 * Math.sin((now / 1000) * 0.1);
        s.lon += (target - s.lon) * Math.min(1, dt * 0.8);
        s.lat += (46 - s.lat) * Math.min(1, dt * 0.8);
      }

      const R = Math.min(W, H) * 0.44;
      const cx = W / 2;
      const cy = H / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // soft blue glow around the sphere
      let g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.12);
      g.addColorStop(0, 'rgba(120, 160, 255, .28)');
      g.addColorStop(1, 'rgba(120, 160, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
      ctx.fill();

      // white sphere
      g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.7, '#F5F6F9');
      g.addColorStop(1, '#E6E9EF');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // land dots: round, dark in the middle, fading to grey at the rim
      const base = Math.max(0.9, R / 150);
      for (let i = 0; i < land.length; i++) {
        const v = rot(land[i]);
        if (v[0] <= 0.04) continue;
        const d = v[0];
        const a = Math.min(1, 0.12 + d * 1.05);
        const shade = Math.round(20 + (1 - d) * 120);
        ctx.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 14}, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + v[1] * R, cy - v[2] * R, base * (0.45 + 0.55 * d), 0, Math.PI * 2);
        ctx.fill();
      }

      // thin bright rim
      ctx.strokeStyle = 'rgba(255, 255, 255, .95)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // visitors: soft blue glowing points
      const pulse = ((now / 1000) % 2) / 2;
      const shown = [];
      pointsRef.current.forEach((p) => {
        const v = rot(vec(p.lat, p.lon));
        if (v[0] <= 0.05) return;
        const x = cx + v[1] * R;
        const y = cy - v[2] * R;
        const r = Math.min(7, (2.6 + Math.sqrt(p.n) * 1.3) * (0.6 + 0.4 * v[0]));
        ctx.strokeStyle = `rgba(70, 120, 230, ${(0.5 * (1 - pulse)).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, r + pulse * 7, 0, Math.PI * 2);
        ctx.stroke();
        const pg = ctx.createRadialGradient(x, y, 0, x, y, r * 1.9);
        pg.addColorStop(0, 'rgba(80, 125, 230, .55)');
        pg.addColorStop(1, 'rgba(80, 125, 230, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
        ctx.fill();
        const cg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
        cg.addColorStop(0, '#8FB0F5');
        cg.addColorStop(1, '#4D7BDE');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        if (p.n > 1) {
          ctx.fillStyle = '#fff';
          ctx.font = '700 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(p.n), x, y + 0.5);
        }
        shown.push({ x, y, r: r + 4, p });
      });
      state.current.hits = shown;

      if (visible && document.visibilityState === 'visible') raf = requestAnimationFrame(draw);
      else raf = requestAnimationFrame(wait);
    };
    const wait = () => {
      if (visible && document.visibilityState === 'visible') {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      } else raf = setTimeout(() => requestAnimationFrame(wait), 400);
    };
    raf = requestAnimationFrame(draw);

    // drag to rotate
    const down = (e) => {
      state.current.drag = { x: e.clientX, y: e.clientY, lon: state.current.lon, lat: state.current.lat };
      cv.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      const s = state.current;
      const r = cv.getBoundingClientRect();
      if (s.drag) {
        s.lon = s.drag.lon - (e.clientX - s.drag.x) * 0.35;
        s.lat = Math.max(-80, Math.min(80, s.drag.lat + (e.clientY - s.drag.y) * 0.35));
        setTip(null);
        return;
      }
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const hit = (s.hits || []).find((h) => Math.hypot(h.x - mx, h.y - my) <= h.r);
      setTip(hit ? { x: hit.x, y: hit.y, text: `${hit.p.label} · ${hit.p.n} ziyaretçi` } : null);
    };
    const up = () => {
      state.current.drag = null;
      state.current.idleAt = performance.now() + 3000;
    };
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => setTip(null));

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div className="globe" ref={wrap}>
      <canvas ref={canvas} role="img" aria-label={`Dünya küresi: ${rows.length} aktif ziyaretçi, ${visitors.length} konum`} />
      {tip ? <span className="globe-tip" style={{ left: tip.x, top: tip.y }}>{tip.text}</span> : null}
      <span className="globe-hint">Sürükleyerek çevirin</span>
    </div>
  );
}
