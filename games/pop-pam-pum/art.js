(function () {
  const ink = '#342751', coral = '#ff7183', peach = '#ffb28e', yellow = '#ffda52', mint = '#54e3c2';
  const circle = (x, y, r, color, w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke-width="${w}"/>`;
  const line = (d, color = 'none', w = 3) => `<path d="${d}" fill="${color}" stroke-width="${w}"/>`;
  const dot = (x, y, r, color = ink) => circle(x, y, r, color, 0);
  const pair = (width, art) => art + `<g transform="translate(${width} 0) scale(-1 1)">${art}</g>`;
  const arm = (d, x, y) => `<path d="${d}" fill="none" stroke-width="23"/>
    <path d="${d}" fill="none" class="limb" stroke="${coral}" stroke-width="16"/>
    ${dot(x, y, 4, peach)}`;
  const sparkle = line('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10', yellow, 2);
  const note = line('M6 3 V-15 L18 -12 V-6 L6 -9', mint) + circle(1, 5, 6, mint);

  function pum() {
    const baton = line('M55 99 L24 45') + line('M55 99 L48 86', 'none', 7) + circle(24, 45, 5, yellow);
    const clap = arm('M124 124 Q99 173 151 166', 151, 166) +
      line('M137 165 Q135 151 141 153 L146 157 L140 143 Q139 137 145 139 L148 143 Q147 133 153 136 L157 144 Q160 139 163 145 L165 159 Q167 177 149 177 Q140 176 137 165', peach);
    const stick = (x, y) => line(`M${x} ${y} l-13 22`, 'none', 5) + circle(x - 13, y + 22, 6, yellow);
    return `<svg viewBox="0 0 340 216" aria-hidden="true" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
      <defs>
        <linearGradient id="skin" x2="0" y2="1">
          <stop stop-color="#ffab87"/><stop offset=".65" stop-color="${coral}"/><stop offset="1" stop-color="#f05082"/>
        </linearGradient>
      </defs>
      <ellipse cx="170" cy="199" rx="146" ry="12" fill="#17618b" opacity=".22" stroke="none"/>
      <g transform="translate(66 39) rotate(-17)">${note}</g>
      <g transform="translate(274 23) rotate(15)">${sparkle}</g>
      <g transform="translate(317 87) rotate(16)">${note}</g>
      <g transform="translate(28 122)">${sparkle}</g>
      ${pair(340, `<g class="baton">${baton}${arm('M132 118 Q84 152 54 95', 54, 95)}</g>`)}
      ${line('M113 72 C103 -4 237 -4 227 72', 'none', 17)}
      <path d="M113 72 C103 -4 237 -4 227 72" fill="none" stroke="${mint}" stroke-width="9"/>
      ${line('M105 99 C92 7 243 0 235 99 Q230 163 170 159 Q110 163 105 99', 'url(#skin)', 4)}
      ${pair(340, `
        <rect x="92" y="63" width="23" height="50" rx="11" fill="${mint}"/>
        ${circle(98, 88, 16, yellow, 4)}${dot(98, 88, 7, ink)}${dot(98, 88, 2, '#fff')}
        ${dot(132, 108, 9, '#ed4469')}${dot(129, 106, 2, peach)}${dot(135, 106, 2, peach)}
      `)}
      <path d="M133 53 Q143 42 160 41" fill="none" stroke="#ffe0bd" stroke-width="8"/>
      ${dot(172, 41, 4, '#ffe0bd')}
      <g class="bow-eyes">${pair(340, line('M130 86 Q145 101 160 86', 'none', 6))}</g>
      <g class="eyes">${pair(340, circle(145, 86, 13, ink) + dot(141, 81, 5, 'white') + dot(150, 90, 2.5, 'white'))}</g>
      <g class="shades">
        ${line('M115 82 H225', 'none', 6)}
        ${pair(340, line('M144 59 L153 73 L170 78 L159 92 L161 108 L144 102 L128 108 L130 91 L119 78 L136 73 Z', yellow)
          + circle(144, 85, 13, ink) + '<path d="M136 86 L145 77 M142 92 L152 82" stroke="#90fbff" stroke-width="4"/>')}
      </g>
      ${line('M151 109 Q170 115 189 109 C187 139 153 139 151 109', ink)}
      ${line('M158 124 Q170 112 182 124 Q170 136 158 124', '#ff96a2', 0)}
      <g class="kit-instruments">
        ${line('M24 162 V190 Q60 212 96 190 V162', '#9c77ed', 4)}
        ${line('M26 166 L44 196 L61 169 L78 196 L94 166', 'none', 4)}
        <ellipse cx="60" cy="162" rx="36" ry="11" fill="#fff3d4"/>
        ${circle(277, 170, 35, yellow, 4)}${circle(277, 170, 27, '#fff4da')}${circle(277, 170, 10, coral)}
      </g>
      <g class="drum playing">
        ${arm('M115 119 Q92 175 51 130', 51, 130)}${stick(51, 130)}
        ${arm('M120 133 Q117 153 86 135', 86, 135)}${stick(86, 135)}
      </g>
      <g class="bass playing">
        ${arm('M223 116 Q225 142 267 128', 267, 128)}
        ${arm('M222 136 Q228 190 259 177', 259, 177)}
        ${line('M258 177 L275 165', 'none', 6)}${circle(275, 165, 9, mint)}
      </g>
      ${pair(340, `<g class="clap playing">${clap}</g>`)}
      ${['clap','drum','bass'].map((part,i) =>
        `<g transform="translate(${[170,60,277][i]} ${[169,152,162][i]})"><g class="burst ${part}">
          ${pair(0, '<path d="M12 -15 L25 -33 M18 -4 L39 -10" stroke="#fff4a8" stroke-width="6"/>')}
          <g transform="translate(0 -32)">${sparkle}</g>
        </g></g>`).join('')}
      <g class="handoff">
        ${pair(340, arm('M121 126 Q69 204 34 139', 34, 139) + arm('M132 137 Q97 205 68 178', 68, 178))}
        ${pair(340, arm('M149 141 Q117 176 146 182', 146, 182) +
          line('M119 170 Q121 149 140 151 Q161 149 161 170 L163 198 Q163 211 149 208 L144 185 Q133 192 127 182 Q118 182 119 170', peach))}
      </g>
    </svg>`;
  }

  // Twelve sleeves: four sea creatures, each with a crown, sunglasses or a party hat.
  function artwork(i) {
    const creature = i % 4, costume = Math.floor(i / 4);
    const bg = ['#ffa4c3', '#66e7cf', '#ffd95b', '#92c6ff'][creature];
    const animal = [
      line('M34 59 L9 42 V76 Z M50 38 L76 21 L76 48', yellow) + circle(58, 60, 33, '#ff962e'),
      pair(112, line('M41 63 Q15 66 16 43 M30 75 L12 85 M38 79 L27 94') + line('M20 53 Q-2 42 11 25 L18 36 L25 25 Q39 42 20 53', coral)) + line('M23 63 C23 22 89 22 89 63 Q85 96 56 90 Q27 96 23 63', coral),
      line('M28 52 Q30 43 12 41 Q5 62 25 65 Q26 91 61 91 Q101 91 95 56 C90 21 43 19 28 52', '#54b5ff') + line('M27 67 Q60 91 95 64 Q85 106 40 85Z', '#c4f6ff'),
      pair(112, line('M28 69 Q18 81 30 88 T35 99 M47 70 Q37 84 47 95', 'none', 6)) + line('M17 69 C16 12 96 12 95 69 Q89 80 77 71 Q56 92 35 71 Q23 81 17 69', '#bf7ef6'),
    ][creature];
    const accessory = [
      line('M37 34 L32 9 L48 20 L56 6 L65 20 L81 9 L75 34 Z', yellow) + dot(56, 23, 4, coral),
      pair(112, line('M25 47 H53 Q53 70 39 66 Q27 66 25 47', ink) + line('M32 57 L40 50 M39 60 L46 53', 'none', 2).replace('<path', '<path stroke="white"')) + line('M50 52 H62'),
      line('M39 36 L60 8 L76 36 Z', mint) + line('M50 24 H68 L72 30 H45 Z', coral, 1) + circle(60, 9, 6, yellow),
    ][costume];
    return `<rect width="112" height="112" fill="${bg}" stroke="none"/>
      <path d="M0 0 L112 112 H0 M112 0 L56 56 H112" fill="#fff" opacity=".23" stroke="none"/>
      <g transform="translate(16 14) scale(.8)">${sparkle}</g><g transform="translate(98 91) scale(.8)">${sparkle}</g>
      ${animal}${pair(112, dot(42, 55, 6) + dot(40, 53, 2, 'white'))}
      ${line('M49 66 Q56 75 63 66')}${accessory}`;
  }
  const sleeve = i => `<svg class="sleeve" viewBox="0 0 112 112" aria-hidden="true" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${artwork(i)}</svg>`;
  // Cheering concert sea-friends for the finale, bow and encore ovation
  function crowd() {
    const fan = (x, col, r) => `<g transform="translate(${x} 40)">
      <path d="M-12 6 L-18 -8 M12 6 L18 -8" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="0" cy="4" r="${r}" fill="${col}" stroke="${ink}" stroke-width="3"/>
      <circle cx="-4" cy="2" r="2.2" fill="${ink}"/><circle cx="4" cy="2" r="2.2" fill="${ink}"/>
      <path d="M-4 8 Q0 12 4 8" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
    </g>`;
    return `<svg viewBox="0 0 320 56" aria-hidden="true">
      ${fan(36, '#ff88c8', 13)}${fan(96, '#ffd23f', 14)}${fan(160, '#54e3c2', 15)}${fan(224, '#bc9aff', 14)}${fan(284, '#ff9f1c', 13)}
    </svg>`;
  }
  window.PumArt = { pum, sleeve, crowd };
})();
