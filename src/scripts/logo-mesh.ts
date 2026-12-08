/**
 * Breathing network for the AI PulseGrow mark.
 *
 * Every node drifts in and out from the network's centre on its own phase,
 * with a slight sideways sway, so the links between people continuously
 * stretch and relax: a living, interconnected network rather than a static
 * badge. Interactive instances (data-interactive) also lean towards the
 * pointer and lift the nearest people.
 *
 * One shared requestAnimationFrame loop; only visible marks are updated;
 * paused in background tabs; nothing runs under prefers-reduced-motion.
 */
type Node = { el: SVGGElement; inner: SVGGElement; x: number; y: number; ph: number; dx: number; dy: number; cx: number; cy: number };
type Mesh = { svg: SVGSVGElement; nodes: Node[]; lines: { el: SVGLineElement; a: number; b: number }[]; on: boolean; px: number; py: number; hover: number; target: number; amp: number };

const CX = 151;
const CY = 174; // centre person

export function initLogoMeshes(root: ParentNode = document) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const meshes: Mesh[] = [];

  root.querySelectorAll<SVGSVGElement>('svg[data-mesh]').forEach((svg) => {
    if (svg.dataset.meshReady) return;
    svg.dataset.meshReady = '1';
    const nodes = [...svg.querySelectorAll<SVGGElement>('[data-n]')].map((el, i) => ({
      el,
      inner: el.firstElementChild as SVGGElement,
      x: +el.dataset.x!,
      y: +el.dataset.y!,
      ph: i * 2.399, // golden-angle phases: no two nodes move together
      dx: 0, dy: 0, cx: 0, cy: 0,
    }));
    const lines = [...svg.querySelectorAll<SVGLineElement>('line[data-a]')].map((el) => ({ el, a: +el.dataset.a!, b: +el.dataset.b! }));
    const size = svg.width.baseVal.value || 34;
    const m: Mesh = { svg, nodes, lines, on: false, px: 0, py: 0, hover: 0, target: 0, amp: size < 56 ? 1.35 : 1 };
    meshes.push(m);

    if (svg.hasAttribute('data-interactive') && matchMedia('(pointer: fine)').matches) {
      const host = svg.closest('section, a, div') || svg;
      host.addEventListener('pointermove', (e) => {
        const ev = e as PointerEvent;
        const pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        const ctm = svg.getScreenCTM();
        if (!ctm) return;
        const p = pt.matrixTransform(ctm.inverse());
        m.px = p.x; m.py = p.y; m.target = 1;
      });
      host.addEventListener('pointerleave', () => { m.target = 0; });
    }
  });
  if (!meshes.length) return;

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const m = meshes.find((x) => x.svg === en.target);
      if (m) m.on = en.isIntersecting;
    }
    kick();
  });
  meshes.forEach((m) => io.observe(m.svg));

  let raf = 0;
  const kick = () => { if (!raf && !document.hidden && meshes.some((m) => m.on)) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', kick);

  function frame(now: number) {
    raf = 0;
    const t = now / 1000;
    for (const m of meshes) {
      if (!m.on) continue;
      m.hover += (m.target - m.hover) * 0.08;
      // Whole network inhales and exhales slowly; nodes add their own rhythm on top.
      const breath = Math.sin(t * 0.8) * 0.045;
      for (const n of m.nodes) {
        const ox = n.x - CX, oy = n.y - CY;
        const k = (breath + Math.sin(t * 1.3 + n.ph) * 0.075) * m.amp;
        let dx = ox * k + Math.sin(t * 0.9 + n.ph * 1.7) * 6 * m.amp;
        let dy = oy * k + Math.cos(t * 1.1 + n.ph * 1.3) * 6 * m.amp;
        let lift = 1;
        if (m.hover > 0.01) {
          const vx = m.px - n.x, vy = m.py - n.y;
          const d = Math.hypot(vx, vy);
          const f = Math.max(0, 1 - d / 170) * m.hover;
          dx += vx * f * 0.28; dy += vy * f * 0.28; // lean towards the visitor
          lift = 1 + f * 0.35;
        }
        n.cx = n.x + dx; n.cy = n.y + dy;
        n.el.setAttribute('transform', `translate(${n.cx.toFixed(2)} ${n.cy.toFixed(2)})`);
        if (lift > 1.001) n.inner.setAttribute('transform', `scale(${lift.toFixed(3)})`);
        else n.inner.removeAttribute('transform');
      }
      for (const l of m.lines) {
        const a = m.nodes[l.a], b = m.nodes[l.b];
        l.el.setAttribute('x1', a.cx.toFixed(2)); l.el.setAttribute('y1', a.cy.toFixed(2));
        l.el.setAttribute('x2', b.cx.toFixed(2)); l.el.setAttribute('y2', b.cy.toFixed(2));
      }
    }
    kick();
  }
}
