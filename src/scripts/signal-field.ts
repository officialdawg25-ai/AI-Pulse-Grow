/**
 * THE SIGNAL — scroll-driven particle field (Act I).
 *
 * Progress p ∈ [0,1] comes from scroll position. The visual story:
 *   0.00–0.20  disconnected signals drift in darkness
 *   0.15–0.45  nearby signals begin to connect
 *   0.35–0.70  connections organise into a network (6 disciplines + core)
 *   0.62–0.85  a central pulse emerges
 *   0.80–1.00  the pulse expands through the field; identity is revealed
 *
 * Canvas 2D is used deliberately instead of WebGL: the effect is a few
 * hundred points and lines, which 2D handles on low-end Android without a
 * 3D runtime download. Rendering pauses when off-screen or tab hidden.
 */

type P = { fx: number; fy: number; vx: number; vy: number; tx: number; ty: number; cluster: number; r: number; tw: number; hub: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Deterministic PRNG so the field is identical on every load (no layout "jumps" between visits).
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

export type FieldOptions = { canvas: HTMLCanvasElement; count: number; dprCap: number };

export function createSignalField({ canvas, count, dprCap }: FieldOptions) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;
  const rand = rng(7);
  const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;

  let w = 0, h = 0, dpr = 1, R = 1;
  const parts: P[] = [];
  const nodeAngle = (i: number) => (-90 + i * 60) * (Math.PI / 180);

  for (let i = 0; i < count; i++) {
    const hub = i < 6;
    const cluster = i % 6;
    const kind = rand();
    // Targets are stored in units of R (network radius) relative to centre.
    let tx: number, ty: number;
    if (hub) { tx = Math.cos(nodeAngle(i)); ty = Math.sin(nodeAngle(i)); }
    else if (kind < 0.42) { // cluster around a discipline node
      const a = nodeAngle(cluster); tx = Math.cos(a) + gauss() * 0.22; ty = Math.sin(a) + gauss() * 0.22;
    } else if (kind < 0.72) { // along the spoke between core and node
      const a = nodeAngle(cluster), t = 0.18 + rand() * 0.75; tx = Math.cos(a) * t + gauss() * 0.03; ty = Math.sin(a) * t + gauss() * 0.03;
    } else { // outer field: the wider market
      const a = rand() * Math.PI * 2, rr = 1.45 + rand() * 0.9; tx = Math.cos(a) * rr; ty = Math.sin(a) * rr;
    }
    parts.push({
      fx: rand() * 2 - 1, fy: rand() * 2 - 1,
      vx: (rand() - 0.5) * 0.00045, vy: (rand() - 0.5) * 0.00045,
      tx, ty, cluster, hub, r: hub ? 3.2 : 0.7 + rand() * 1.3, tw: rand() * Math.PI * 2,
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    w = Math.max(1, rect.width); h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(w, h) * (w < 700 ? 0.3 : 0.27);
  }

  /** Draw one frame. t = seconds (for ambient motion), p = scroll progress, ox = horizontal centre (0–1). */
  function draw(p: number, t: number, ox = 0.5) {
    const c = ctx!;
    c.clearRect(0, 0, w, h);
    const cx = w * ox, cy = h / 2;
    const connect = smooth(0.12, 0.42, p) * (1 - smooth(0.5, 0.7, p));
    const form = easeInOut(smooth(0.33, 0.7, p));
    const pulse = smooth(0.6, 0.85, p);
    const expand = smooth(0.8, 1, p);
    const fieldAlpha = 0.35 + smooth(0, 0.2, p) * 0.5;

    // Positions
    const xs = new Float32Array(parts.length), ys = new Float32Array(parts.length);
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      let fx = q.fx + q.vx * t * 60, fy = q.fy + q.vy * t * 60;
      fx = ((((fx + 1) % 2) + 2) % 2) - 1; fy = ((((fy + 1) % 2) + 2) % 2) - 1;
      const freeX = cx + fx * w * 0.55, freeY = cy + fy * h * 0.55;
      const breathe = 1 + Math.sin(t * 0.8 + q.tw) * 0.012 * form;
      const netX = cx + q.tx * R * breathe, netY = cy + q.ty * R * breathe;
      xs[i] = freeX + (netX - freeX) * form;
      ys[i] = freeY + (netY - freeY) * form;
    }

    // Emergent proximity links (signals finding each other)
    if (connect > 0.01) {
      const maxD = 40 + connect * 70, maxD2 = maxD * maxD;
      const BUCKETS = 4;
      const paths = Array.from({ length: BUCKETS }, () => new Path2D());
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const dx = xs[i] - xs[j], dy = ys[i] - ys[j], d2 = dx * dx + dy * dy;
          if (d2 < maxD2) {
            const b = Math.min(BUCKETS - 1, Math.floor((d2 / maxD2) * BUCKETS));
            paths[b].moveTo(xs[i], ys[i]); paths[b].lineTo(xs[j], ys[j]);
          }
        }
      }
      c.lineWidth = 0.6;
      for (let b = 0; b < BUCKETS; b++) {
        c.strokeStyle = `rgba(236,233,226,${(1 - (b + 0.5) / BUCKETS) * 0.34 * connect})`;
        c.stroke(paths[b]);
      }
    }

    // Structured network: particles → their discipline hub, hubs → core, hub ring
    if (form > 0.01) {
      c.lineWidth = 0.6;
      c.strokeStyle = `rgba(236,233,226,${0.09 * form})`;
      c.beginPath();
      for (let i = 6; i < parts.length; i++) {
        const q = parts[i];
        if (Math.hypot(q.tx, q.ty) > 1.4) continue;
        c.moveTo(xs[i], ys[i]); c.lineTo(xs[q.cluster], ys[q.cluster]);
      }
      c.stroke();
      c.lineWidth = 1;
      c.strokeStyle = `rgba(242,184,75,${0.4 * form})`;
      c.beginPath();
      for (let k = 0; k < 6; k++) { c.moveTo(cx, cy); c.lineTo(xs[k], ys[k]); }
      c.stroke();
      c.strokeStyle = `rgba(236,233,226,${0.16 * form})`;
      c.beginPath();
      for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; c.moveTo(xs[k], ys[k]); c.lineTo(xs[n], ys[n]); }
      c.stroke();

      // Signals travelling along spokes (information flowing to and from the core)
      const flow = form * (1 - expand * 0.5);
      for (let k = 0; k < 6; k++) {
        const s = (t * 0.35 + k / 6) % 1;
        const inward = k % 2 === 0 ? s : 1 - s;
        c.fillStyle = `rgba(242,184,75,${0.85 * flow})`;
        c.beginPath(); c.arc(xs[k] + (cx - xs[k]) * inward, ys[k] + (cy - ys[k]) * inward, 1.8, 0, Math.PI * 2); c.fill();
      }
    }

    // Expanding wave radius (used to light particles it passes)
    const maxR = Math.hypot(w, h) * 0.6;
    const waveR = expand * maxR;

    // Particles
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      const tw = 0.65 + Math.sin(t * 1.6 + q.tw) * 0.35;
      let a = fieldAlpha * tw;
      if (expand > 0) {
        const d = Math.hypot(xs[i] - cx, ys[i] - cy);
        a += Math.max(0, 1 - Math.abs(d - waveR) / 60) * 0.8 * (1 - expand * 0.6);
      }
      if (q.hub && form > 0.2) {
        c.fillStyle = `rgba(242,184,75,${0.18 * form})`;
        c.beginPath(); c.arc(xs[i], ys[i], q.r * 3.2, 0, Math.PI * 2); c.fill();
        c.fillStyle = `rgba(242,184,75,${clamp(a + form)})`;
      } else {
        c.fillStyle = `rgba(236,233,226,${clamp(a)})`;
      }
      c.beginPath(); c.arc(xs[i], ys[i], q.hub ? q.r * (0.6 + form * 0.4) : q.r, 0, Math.PI * 2); c.fill();
    }

    // Central pulse
    if (pulse > 0.01) {
      const core = 6 + pulse * 10;
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, core * 6);
      g.addColorStop(0, `rgba(242,184,75,${0.55 * pulse})`);
      g.addColorStop(1, 'rgba(242,184,75,0)');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, core * 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = `rgba(255,236,200,${pulse})`;
      c.beginPath(); c.arc(cx, cy, core * 0.55, 0, Math.PI * 2); c.fill();
      // Heartbeat rings
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.45 + k / 3) % 1;
        c.strokeStyle = `rgba(242,184,75,${(1 - ph) * 0.45 * pulse})`;
        c.lineWidth = 1;
        c.beginPath(); c.arc(cx, cy, core + ph * R * 1.1, 0, Math.PI * 2); c.stroke();
      }
    }

    // The expanding pulse wave
    if (expand > 0.01) {
      c.strokeStyle = `rgba(242,184,75,${0.55 * (1 - expand)})`;
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(cx, cy, waveR, 0, Math.PI * 2); c.stroke();
    }
  }

  resize();
  return { draw, resize };
}
