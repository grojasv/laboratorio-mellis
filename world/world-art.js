// The drawings of the island: the twins' balloon and the parcel it brings.
// Colours that change at night are CSS variables from world.css. Every picture stands on the bottom of its box.
window.WorldArt = (() => {
  const O = 'stroke="var(--ink)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const thin = 'stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const svg = (w, h, body, cls) => `<svg viewBox="0 0 ${w} ${h}" class="${cls || ''}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  // ---------- The twins' balloon: envelope behind, the twins (M.mascotsSVG) in the middle, basket in front ----------
  const envelope = () => svg(200, 250, `
    <path d="M66 176 L78 214 M134 176 L122 214" ${thin}/>
    <path d="M100 4 C36 4 6 50 6 92 C6 134 48 158 64 180 H136 C152 158 194 134 194 92 C194 50 164 4 100 4 z" fill="#ff6fb5" ${O}/>
    <path d="M100 4 C76 30 66 60 66 92 C66 134 80 160 84 180 H116 C120 160 134 134 134 92 C134 60 124 30 100 4 z" fill="#ffd23f" ${thin}/>
    <path d="M100 4 C58 12 34 50 34 92 C34 134 62 158 72 180 H64 C48 158 6 134 6 92 C6 50 36 4 100 4 z M100 4 C142 12 166 50 166 92 C166 134 138 158 128 180 H136 C152 158 194 134 194 92 C194 50 164 4 100 4 z" fill="#9b5de5" ${thin}/>
    <path d="M100 4 C36 4 6 50 6 92 C6 134 48 158 64 180 H136 C152 158 194 134 194 92 C194 50 164 4 100 4 z" fill="none" ${O}/>
    <path d="M44 52 q10 -20 28 -28" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".65"/>
    <path d="M100 74 l6 13 14 2 -10 10 3 14 -13 -7 -13 7 3 -14 -10 -10 14 -2 z" fill="#fff" ${thin}/>`);
  const basket = () => svg(100, 46, `<path d="M8 8 L18 42 h64 L92 8 z" fill="#c98a4b" ${O}/><path d="M16 20 h68 M20 32 h60 M34 12 l4 28 M50 12 v28 M66 12 l-4 28" stroke="#8a5a34" stroke-width="3"/><rect x="3" y="2" width="94" height="12" rx="6" fill="#e0a862" ${O}/>`);
  const balloon = (mood) => `<span class="b-env">${envelope()}</span><span class="b-twins">${window.Mellis.mascotsSVG(mood || 'wave')}</span><span class="b-basket">${basket()}</span>`;

  // ---------- The parcel (160 × 150): the more stars, the more it cannot wait ----------
  const PAPER = [null, ['#ff8cc6', '#ffd23f', '#ffb3d9'], ['#2ec4b6', '#ff9f1c', '#7be0d6'], ['#9b5de5', '#ffd23f', '#c9a2ff']];
  const parcel = (level) => {
    const [a, rib, dot] = PAPER[level] || PAPER[1];
    const dots = level === 1 ? [[42, 80], [118, 76], [44, 118], [116, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${dot}"/>`).join('')
      : [[42, 82], [118, 78], [44, 118], [116, 116]].map(([x, y]) => `<path d="M${x} ${y - 10} l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1 z" fill="${dot}"/>`).join('');
    return svg(160, 150, `
      <rect x="22" y="56" width="116" height="88" rx="10" fill="${a}" ${O}/>${dots}
      <rect x="70" y="56" width="20" height="88" fill="${rib}" ${thin}/>
      <g class="p-gap"><rect x="26" y="44" width="108" height="26" rx="6" fill="#2a1a40"/><g class="p-eyes"><circle cx="58" cy="57" r="8" fill="#fff"/><circle cx="102" cy="57" r="8" fill="#fff"/><circle cx="60" cy="57" r="4" fill="#2a1a40"/><circle cx="104" cy="57" r="4" fill="#2a1a40"/></g></g>
      <g class="p-lid"><rect x="13" y="40" width="134" height="27" rx="8" fill="${a}" ${O}/><rect x="70" y="40" width="20" height="27" fill="${rib}" ${thin}/>
      <path d="M80 40 C50 40 34 26 44 14 C56 4 76 20 80 40 C84 20 104 4 116 14 C126 26 110 40 80 40 z" fill="${rib}" ${O}/><circle cx="80" cy="37" r="8" fill="${rib}" ${O}/></g>`, 'parcel');
  };
  const chute = () => svg(160, 90, `<path d="M10 60 L72 88 M150 60 L88 88 M58 62 L78 88 M102 62 L82 88" ${thin}/><path d="M8 62 C8 18 46 4 80 4 C114 4 152 18 152 62 Q134 48 116 62 Q98 48 80 62 Q62 48 44 62 Q26 48 8 62 z" fill="#fff" ${O}/><path d="M44 62 Q40 24 80 4 Q120 24 116 62 Q98 48 80 62 Q62 48 44 62 z" fill="#ff8cc6" ${thin}/>`);

  return { balloon, parcel, chute };
})();
