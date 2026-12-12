/**
 * « Juice » : tout ce qui fait sentir une action.
 * Web Animations API uniquement (aucune bibliothèque), et rien ne bouge si le joueur a demandé moins d'animations.
 */
const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Petit tremblement (Domino !, cochon). power ≈ amplitude en pixels. */
export function shake(el: Element | null, power = 6, ms = 320): void {
  if (!el || calm() || !(el as HTMLElement).animate) return;
  const f: Keyframe[] = [];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const k = 1 - i / steps;
    const x = i === steps ? 0 : (i % 2 ? -1 : 1) * power * k;
    const y = i === steps ? 0 : (i % 3 ? 1 : -1) * power * 0.4 * k;
    f.push({ transform: `translate(${x}px, ${y}px)` });
  }
  (el as HTMLElement).animate(f, { duration: ms, easing: 'ease-out', composite: 'add' });
}

/** Un nombre qui défile jusqu'à sa nouvelle valeur, puis un petit rebond. */
export function countUp(el: HTMLElement | null, to: number, ms = 700): void {
  if (!el) return;
  const from = Number(el.dataset.v ?? el.textContent ?? to) || 0;
  el.dataset.v = String(to);
  if (from === to || calm()) {
    el.textContent = String(to);
    return;
  }
  const t0 = performance.now();
  const tick = (t: number) => {
    const p = Math.min(1, (t - t0) / ms);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(from + (to - from) * e));
    if (p < 1) requestAnimationFrame(tick);
    else el.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  };
  requestAnimationFrame(tick);
}

/** Pièces qui volent d'un point vers le compteur, avec un son à chaque arrivée. */
export function flyCoins(
  from: { x: number; y: number },
  to: Element | null,
  n: number,
  onHit?: (i: number) => void,
): Promise<void> {
  if (!to || calm() || n <= 0) return Promise.resolve();
  const b = to.getBoundingClientRect();
  const tx = b.left + b.width / 2;
  const ty = b.top + b.height / 2;
  const count = Math.min(12, Math.max(3, n));
  const all: Promise<void>[] = [];
  for (let i = 0; i < count; i++) {
    const c = document.createElement('span');
    c.className = 'coin fly-coin';
    c.style.cssText = `position:fixed;left:${from.x}px;top:${from.y}px;z-index:4000;pointer-events:none;margin:-14px 0 0 -14px`;
    document.body.appendChild(c);
    const sx = (Math.random() - 0.5) * 140;
    const sy = -40 - Math.random() * 80;
    const a = c.animate(
      [
        { transform: 'translate(0,0) scale(.4)', opacity: 0 },
        { transform: `translate(${sx}px,${sy}px) scale(1.1)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${tx - from.x}px,${ty - from.y}px) scale(.7)`, opacity: 1 },
      ],
      { duration: 650 + i * 45, delay: i * 55, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' },
    );
    all.push(
      a.finished.then(() => {
        c.remove();
        onHit?.(i);
        to.animate?.([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 180 });
      }),
    );
  }
  return Promise.all(all).then(() => undefined);
}

/** Éclats de couleur autour d'un point (pose finale, cochon). */
export function burst(
  x: number,
  y: number,
  colors: string[] = ['#f5b71c', '#c62e26', '#2e9e45', '#fff3dc'],
  n = 14,
): void {
  if (calm()) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 40 + Math.random() * 50;
    const size = 5 + Math.random() * 6;
    s.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-radius:${i % 3 ? '50%' : '2px'};background:${colors[i % colors.length]};z-index:3500;pointer-events:none`;
    document.body.appendChild(s);
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) scale(.2) rotate(${Math.random() * 360}deg)`,
          opacity: 0,
        },
      ],
      { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.4,1)' },
    ).finished.then(() => s.remove());
  }
}

/** Entrée d'écran : glisse depuis la droite quand on avance, depuis la gauche quand on revient. */
export function screenIn(el: Element | null, dir: 1 | -1 = 1): void {
  if (!el || calm() || !(el as HTMLElement).animate) return;
  (el as HTMLElement).animate(
    [
      { transform: `translateX(${dir * 36}px)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' },
  );
}

/** Apparition des étoiles une par une (fin de manche). */
export function popIn(els: Iterable<Element>, stagger = 90): void {
  if (calm()) return;
  let i = 0;
  for (const e of els) {
    (e as HTMLElement).animate?.(
      [
        { transform: 'scale(0) rotate(-30deg)', opacity: 0 },
        { transform: 'scale(1.3) rotate(8deg)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 360, delay: 120 + i++ * stagger, easing: 'ease-out', fill: 'backwards' },
    );
  }
}

/**
 * Glisser un domino de la main vers la table.
 * canDrag(el) dit si ce domino se joue ; onDrop renvoie true si le coup est joué (sinon le domino revient).
 * Un simple toucher reste un clic normal.
 */
export function enableDrag(
  hand: HTMLElement,
  opt: {
    canDrag: (el: HTMLElement) => boolean;
    onDrop: (el: HTMLElement, x: number, y: number) => boolean;
    onStart?: (el: HTMLElement) => void;
    onEnd?: () => void;
  },
): void {
  let src: HTMLElement | null = null;
  let ghost: HTMLElement | null = null;
  let x0 = 0;
  let y0 = 0;
  let lx = 0;
  let dragging = false;
  let swallow = false;

  const end = () => {
    ghost?.remove();
    ghost = null;
    if (src) src.style.visibility = '';
    src = null;
    dragging = false;
    opt.onEnd?.();
  };

  hand.addEventListener('pointerdown', (e) => {
    const t = (e.target as HTMLElement).closest('.ht') as HTMLElement | null;
    if (!t || !opt.canDrag(t) || e.button > 0) return;
    src = t;
    x0 = lx = e.clientX;
    y0 = e.clientY;
    dragging = false;
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!src) return;
      if (!dragging) {
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < 10) return;
        dragging = true;
        const r = src.getBoundingClientRect();
        ghost = src.cloneNode(true) as HTMLElement;
        ghost.classList.add('drag-ghost');
        ghost.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:3000;pointer-events:none;margin:0`;
        document.body.appendChild(ghost);
        src.style.visibility = 'hidden';
        opt.onStart?.(src);
      }
      if (!ghost) return;
      const r = src.getBoundingClientRect();
      const tilt = Math.max(-18, Math.min(18, (e.clientX - lx) * 1.5));
      lx = e.clientX;
      ghost.style.transform = `translate(${e.clientX - x0}px, ${e.clientY - y0 - 18}px) rotate(${tilt}deg) scale(1.18)`;
      ghost.style.filter = `drop-shadow(0 ${14 + Math.min(20, (r.top - e.clientY) / 10)}px 10px rgba(0,0,0,.45))`;
      e.preventDefault();
    },
    { passive: false },
  );

  window.addEventListener('pointerup', (e) => {
    if (!src) return;
    if (!dragging) {
      src = null;
      return;
    }
    swallow = true;
    setTimeout(() => (swallow = false), 0);
    const el = src;
    const g = ghost;
    if (opt.onDrop(el, e.clientX, e.clientY)) {
      end();
      return;
    }
    // pas joué : le domino revient dans la main
    if (g && g.animate) {
      g.animate([{ transform: g.style.transform }, { transform: 'none' }], {
        duration: 220,
        easing: 'ease-out',
      }).finished.then(end);
      g.style.transform = 'none';
    } else end();
  });
  window.addEventListener('pointercancel', () => src && end());

  // un glisser ne doit pas aussi compter comme un toucher
  hand.addEventListener(
    'click',
    (e) => {
      if (swallow) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
}
