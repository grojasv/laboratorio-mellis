// The people of Bons amics, ready to be moved: every part is its own group with a class (brows, eyes, mouth, arms with an elbow,
// shoulders), so a feeling is a set of numbers and a face really changes from one to the next (stage.js). How they are drawn, who is
// who and what each feeling looks like is in world/corners/friends.js, because on the island they are the prizes.
(function () {
  'use strict';
  const { KIDS, MOODS, HAIR, EYES, MOUTHS, EXTRAS, CHAIR, BROWS, CHEEKS, clothes, limb, cloth, shoe, freckles, specs, skull, clip, pen } = window.Mellis.world.def('friends').own;
  const { P, line, O, G, svg, INK, both } = pen;
  const goggles = (c) => P('M22 32Q60 20 98 32L97 38Q60 27 23 38Z', INK, 0) + O(46, 27, 9.6, 9.6, c, 3) + O(74, 27, 9.6, 9.6, c, 3) + O(43, 24, 2.6, 2.6, '#fff') + O(71, 24, 2.6, 2.6, '#fff');
  const leg = (side, x, k) => `<g class="leg ${side}" style="transform-origin:${x}px 128px">${limb(`M${x} 130V158`, cloth(k) ? k.low : k.skin, 11)}${cloth(k) ? '' : line(`M${x} 153V158`, 11, '#fff')}${shoe(x, k)}</g>`;
  const arm = (side, x, k) => `<g class="arm ${side}" transform="translate(${x} 97)"><g class="up">${limb('M0 0V17', k.top)}<g class="low" transform="translate(0 17)"><g class="bend">${limb('M0 1V13', k.kind === 'gown' || k.kind === 'long' ? k.top : k.skin, 8)}${O(0, 18, 6.6, 6.6, k.skin, 3)}<g class="held"></g></g></g></g></g>`;
  const face = (k) => {
    const eye = (s, x, d) => `<g class="eye ${s}" transform="translate(${x} 54)">${Object.entries(EYES).map(([n, f]) => G('e-' + n, f(d))).join('')}</g>`;
    return G('blush', CHEEKS) + freckles(k) + G('blink eyes', eye('l', 46, 1) + eye('r', 74, -1)) + specs(k) + `<g transform="translate(60 71)">${Object.entries(MOUTHS).map(([n, d]) => G('mouth m-' + n, d)).join('')}</g>`;
  };
  const brows = (k) => BROWS.map(([s, x, d]) => `<g transform="translate(${x} 39)"><g class="brow ${s}">${line(d, 6.4, k.skin)}${line(d, 4, k.brow || '#3b2a2a')}</g></g>`).join('');

  function draw(id) {
    const k = KIDS[id], [behind, over] = HAIR[k.hair](k.c, k);
    return svg('0 0 120 176', `<g class="person" style="--skin:${k.skin}"><g class="shade">${O(60, 168, 32, 5, '#2b255022')}</g>${k.chair ? CHAIR.back : ''}${G('legs', leg('l', 51, k) + leg('r', 69, k))}
      <g class="upper"><g class="breath">${clothes(k)}${k.chair ? CHAIR.front : ''}
      <g class="head">${behind}${skull(k)}<g class="turn"><g class="face">${face(k)}</g></g>${over}<g class="turn"><g class="face">${brows(k)}</g></g>${k.goggles ? goggles(k.goggles) : ''}${clip(k)}
        <g transform="translate(60 50)">${Object.entries(EXTRAS).map(([n, d]) => G('x x-' + n, n === 'tear' ? `<g transform="translate(-21 18)"><g class="run">${d}</g></g><g transform="translate(22 20)"><g class="run late">${d}</g></g>` : n === 'sweat' ? `<g transform="translate(33 -16)"><g class="run">${d}</g></g>` : d)).join('')}</g></g>
      ${arm('l', 43, k)}${arm('r', 77, k)}</g></g></g>`);
  }

  // Put a still person in one mood, with no animation: portraits, buttons and the first picture of a scene.
  const pose = (m) => ({ brow: [0, 0], blush: .45, head: [0, 0], body: 1, look: [0, 0], extra: '', ...MOODS[m] });
  const css = {
    brow: (s, [lean, dy]) => ({ translate: `0 ${dy}px`, rotate: (s === 'l' ? -lean : lean) + 'deg' }),
    up: (s, a) => ({ rotate: (s === 'l' ? a : -a) + 'deg' }), head: ([r, dy]) => ({ rotate: r + 'deg', translate: `0 ${dy}px` }),
    look: ([x, y]) => ({ translate: `${x}px ${y}px` }), body: (b) => ({ scale: `1 ${b}` }),
  };
  function set(el, mood) {
    const m = pose(mood), $ = (q) => el.querySelectorAll(q), put = (q, o) => $(q).forEach((n) => Object.assign(n.style, o));
    put('.eye > g, .mouth, .x', { opacity: 0 });
    put(`.e-${m.eyes}, .m-${m.mouth}${m.extra ? `, .x-${m.extra}` : ''}`, { opacity: 1 });
    ['l', 'r'].forEach((s, i) => { put('.brow.' + s, css.brow(s, m.brow)); put(`.arm.${s} .up`, css.up(s, m.arms[i][0])); put(`.arm.${s} .bend`, css.up(s, m.arms[i][1])); });
    put('.head', css.head(m.head)); put('.face', css.look(m.look)); put('.upper', css.body(m.body)); put('.blush', { opacity: m.blush });
    return el;
  }
  // only the head, for the buttons with a face
  function portrait(id, mood) {
    const box = document.createElement('span');
    box.className = 'portrait';
    box.innerHTML = draw(id).replace('viewBox="0 0 120 176"', 'viewBox="4 -8 112 112"');
    box.querySelectorAll('.legs').forEach((n) => n.remove());
    return set(box, mood);
  }
  window.FriendsPeople = { KIDS, MOODS, draw, set, pose, css, portrait, pen: { P, line, O, G, svg, INK, both } };
})();
