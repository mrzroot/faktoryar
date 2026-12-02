import { useEffect, useRef } from 'react';

interface Spark {
  x0: number;
  y0: number;
  t: number;
  sp: number;
  bend: number;
  r: number;
  color: string;
}

interface Ripple {
  r: number;
  maxR: number;
  alpha: number;
}

interface Props {
  pulseKey: string;
  hostRef: React.RefObject<HTMLElement | null>;
  targetRef: React.RefObject<HTMLElement | null>;
}

const COLORS = ['#eab308', '#f59e0b', '#f97316', '#34d399', '#fbbf24'];

export function LedgerHeroCanvas({ pulseKey, hostRef, targetRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    ripplesRef.current.push({ r: 24, maxR: 360, alpha: 0.72 });
  }, [pulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    const spawnEdge = (): Spark => {
      const side = Math.random();
      const x0 = side < 0.5 ? Math.random() * w : side < 0.75 ? -10 : w + 10;
      const y0 = side < 0.5 ? -10 : Math.random() * h;
      return {
        x0,
        y0,
        t: Math.random(),
        sp: 0.13 + Math.random() * 0.11,
        bend: (Math.random() - 0.5) * 240,
        r: 1.5 + Math.random() * 2.1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    };

    const spawnBurst = (x: number, y: number) => {
      for (let i = 0; i < 20; i += 1) {
        sparksRef.current.push({
          x0: x + (Math.random() - 0.5) * 28,
          y0: y + (Math.random() - 0.5) * 28,
          t: Math.random() * 0.18,
          sp: 0.65 + Math.random() * 0.35,
          bend: (Math.random() - 0.5) * 260,
          r: 1.8 + Math.random() * 2.3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const targetCenter = () => {
      const hr = host.getBoundingClientRect();
      const tr = targetRef.current?.getBoundingClientRect();
      if (!tr || tr.width === 0) return { tx: w * 0.32, ty: h * 0.52 };
      return {
        tx: tr.left - hr.left + tr.width * 0.5,
        ty: tr.top - hr.top + tr.height * 0.5,
      };
    };

    const draw = (dt: number) => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural ledger horizontal rules & vertical brass column markers
      const rowStep = 28;
      ctx.lineWidth = 1;
      ctx.strokeStyle = dark ? 'rgba(234, 179, 8, 0.065)' : 'rgba(184, 74, 39, 0.075)';
      ctx.beginPath();
      for (let y = rowStep; y < h; y += rowStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      ctx.strokeStyle = dark ? 'rgba(249, 115, 22, 0.08)' : 'rgba(194, 120, 3, 0.09)';
      ctx.beginPath();
      for (let x = w * 0.14; x < w; x += w * 0.24) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      ctx.stroke();

      const { tx, ty } = targetCenter();
      const radial = ctx.createRadialGradient(tx, ty, 12, tx, ty, Math.max(260, w * 0.42));
      radial.addColorStop(0, dark ? 'rgba(234, 179, 8, 0.16)' : 'rgba(217, 119, 6, 0.14)');
      radial.addColorStop(0.55, dark ? 'rgba(249, 115, 22, 0.07)' : 'rgba(184, 74, 39, 0.05)');
      radial.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, w, h);

      // Ripples expanding when receipt updates
      for (let i = ripplesRef.current.length - 1; i >= 0; i -= 1) {
        const rp = ripplesRef.current[i];
        rp.r += dt * 320;
        rp.alpha *= Math.pow(0.2, dt);
        if (rp.r >= rp.maxR || rp.alpha < 0.02) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = dark
          ? `rgba(251, 191, 36, ${rp.alpha.toFixed(3)})`
          : `rgba(194, 120, 3, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(tx, ty, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Converging ledger ticks / sparks flowing toward the live receipt desk
      const want = w < 720 ? 28 : 56;
      while (sparksRef.current.length < want) {
        sparksRef.current.push(spawnEdge());
      }
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const s = sparksRef.current[i];
        if (!rm) s.t += s.sp * dt;
        if (s.t >= 1) {
          if (sparksRef.current.length > want) {
            sparksRef.current.splice(i, 1);
          } else {
            sparksRef.current[i] = { ...spawnEdge(), t: 0 };
          }
          continue;
        }
        const u = s.t;
        const k = u * u * (3 - 2 * u);
        const mx = (s.x0 + tx) * 0.5 + s.bend;
        const my = (s.y0 + ty) * 0.5 - s.bend * 0.45;
        const pt = (q: number) => {
          const a = 1 - q;
          return {
            x: a * a * s.x0 + 2 * a * q * mx + q * q * tx,
            y: a * a * s.y0 + 2 * a * q * my + q * q * ty,
          };
        };
        const p1 = pt(k);
        const p0 = pt(Math.max(0, k - 0.075));
        ctx.globalAlpha = (dark ? 0.55 : 0.42) * (1 - u * 0.35);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.r;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        ctx.globalAlpha = dark ? 0.9 : 0.75;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, s.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!document.hidden && visible) draw(dt);
      if (!rm) raf = requestAnimationFrame(tick);
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('a, button, input, label, select')) return;
      const hr = host.getBoundingClientRect();
      spawnBurst(e.clientX - hr.left, e.clientY - hr.top);
      ripplesRef.current.push({ r: 18, maxR: 260, alpha: 0.6 });
    };

    resize();
    draw(0);
    if (!rm) raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    host.addEventListener('pointerdown', onPointerDown);

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          })
        : null;
    io?.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointerdown', onPointerDown);
      io?.disconnect();
    };
  }, [hostRef, targetRef]);

  return <canvas ref={canvasRef} className="fy-hero-canvas" aria-hidden="true" />;
}
