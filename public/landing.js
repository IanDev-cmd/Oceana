// Landing page artwork and motion, using the Web Animations API.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// A damped spring sampled into a CSS linear() easing.
function spring(stiffness = 170, damping = 14) {
  const pts = [];
  let x = 0, v = 0;
  const dt = 1 / 60;
  for (let i = 0; i < 60; i++) {
    pts.push(+x.toFixed(4));
    v += ((1 - x) * stiffness - v * damping) * dt;
    x += v * dt;
  }
  pts.push(1);
  const easing = `linear(${pts.join(',')})`;
  return CSS.supports('animation-timing-function', easing) ? easing : 'cubic-bezier(.2,1.3,.4,1)';
}

const heart = 'M0 6C-10-1-6-9 0-4 6-9 10-1 0 6Z';

export function artwork() {
  const glyphs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  const ring = glyphs.map((g, k) => {
    const a = (k * Math.PI) / 6 - Math.PI / 2;
    const x = (150 + 118 * Math.cos(a)).toFixed(1), y = (150 + 118 * Math.sin(a)).toFixed(1);
    return `<text x="${x}" y="${y}" dy="5" text-anchor="middle" font-size="15" fill="#fff">${g}\uFE0E</text>`;
  }).join('');
  const stars = [[40, 50], [262, 62], [30, 240], [270, 236], [150, 12], [150, 290]]
    .map(([x, y]) => `<path class="spark" d="M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}Z" fill="#FFD45C"/>`).join('');
  const face = (id, cx) => `<g id="${id}"><circle cx="${cx}" cy="150" r="44" fill="#FFD45C"/>
    <path d="${heart}" transform="translate(${cx - 16} 140) scale(1.5)" fill="#D7233F"/>
    <path d="${heart}" transform="translate(${cx + 16} 140) scale(1.5)" fill="#D7233F"/>
    <path d="M${cx - 20} 162q20 22 40 0" fill="none" stroke="#04182D" stroke-width="6" stroke-linecap="round"/></g>`;
  return `<svg class="hero" viewBox="0 0 300 300" width="100%" aria-hidden="true">
    <circle cx="150" cy="150" r="140" fill="#04182D"/>
    <g id="orbit"><circle cx="150" cy="150" r="100" fill="none" stroke="#ffffff33" stroke-dasharray="3 7"/><circle cx="150" cy="50" r="5" fill="#FFD45C"/></g>${ring}
    ${stars}
    <path id="link" d="M150 150m-70 0a70 70 0 0 1 140 0" fill="none" stroke="#FFD45C" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    ${face('fa', 104)}${face('fb', 196)}
    <g id="beat"><path d="${heart}" transform="translate(150 92) scale(2.6)" fill="#D7233F" stroke="#fff" stroke-width="1"/></g>
  </svg>`;
}

export function animate(root) {
  if (reduced() || !root.animate) return;
  const ease = spring();
  const q = (s) => root.querySelector(s);
  const loop = (el, frames, duration, delay = 0) => el.animate(frames, { duration, delay, iterations: Infinity, easing: 'ease-in-out' });

  root.querySelectorAll('[data-rise]').forEach((el, k) => {
    el.animate([{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }],
      { duration: 900, delay: 120 + k * 110, easing: ease, fill: 'backwards' });
  });

  q('.hero').animate([{ opacity: 0, transform: 'scale(.7) rotate(-12deg)' }, { opacity: 1, transform: 'none' }], { duration: 1100, easing: ease });
  q('#orbit').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 60000, iterations: Infinity });
  q('#fa').animate([{ transform: 'translateX(-80px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 250, easing: ease, fill: 'backwards' });
  q('#fb').animate([{ transform: 'translateX(80px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 350, easing: ease, fill: 'backwards' });
  loop(q('#fa'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(0)' }], 2600, 1300);
  loop(q('#fb'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(0)' }], 2600, 1900);
  loop(q('#beat'), [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 1400, 600);
  root.querySelectorAll('.spark').forEach((s, k) => loop(s, [{ opacity: .2, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.2)' }, { opacity: .2, transform: 'scale(.6)' }], 1800 + k * 170, k * 200));
  const link = q('#link'), len = link.getTotalLength();
  link.style.strokeDasharray = len;
  link.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1400, delay: 500, easing: 'ease-out', fill: 'backwards' });

  root.querySelectorAll('button').forEach((b) => {
    b.addEventListener('pointerenter', () => b.animate([{ transform: 'none' }, { transform: 'scale(1.03)' }], { duration: 500, easing: ease, fill: 'forwards' }));
    b.addEventListener('pointerleave', () => b.animate([{ transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 400, easing: ease, fill: 'forwards' }));
    b.addEventListener('pointerdown', () => b.animate([{ transform: 'scale(1.03)' }, { transform: 'scale(.96)' }, { transform: 'none' }], { duration: 350, easing: 'ease-out', fill: 'forwards' }));
  });
}

export function reveal(el) {
  if (reduced() || !el.animate) return;
  el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: spring() });
}
