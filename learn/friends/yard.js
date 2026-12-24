// The school yard, the home of Bons amics: six corners where somebody has a cloud over their head (only one glows: where ▶️ goes), the
// almond tree with every friend she has helped sitting on its branches, the mirror of the faces and the hedgehog that breathes.
// A corner that is mended stays happy, with one of its friends; everybody else is on the tree, so nobody is in two places. The same tree, full of ribbons, is the corner of this unit on the island (world/corners/friends.js).
(function () {
  'use strict';
  const F = window.FriendsPeople, S = window.FriendsProps, { P, line, O } = F.pen;
  const { sky, cloud, bush, hills, village, facade, shutter, flowers, pot, tuft, sun, R, C, all, flat } = S.scenery;

  // Where each thing stands: [across, down (its feet)] in percent of what is free, and its width in percent of the shorter side
  const PLACE = {
    tree: [50, 50, 68], bench: [16, 55, 30], swing: [84, 55, 31], table: [17, 77, 33], door: [50, 77, 31], circle: [83, 77, 33], stage: [50, 99, 36], calm: [14, 97, 20], mirror: [87, 97, 17],
  };
  // what stands in each corner: drawings [name, left, bottom, width], then where its people are [left, bottom, width]
  const SPOTS = {
    bench: { things: [['bench', 3, 4, 94]], people: [[26, 7, 50], [-3, 0, 44], [60, 0, 44]] },
    swing: { things: [['swingFrame', 0, 2, 100], ['swing', 28, 13, 44]], people: [[28, 9, 44], [-10, -4, 44], [68, -4, 44]] },
    table: { things: [], front: [['longDesk', -4, 0, 108]], people: [[27, 13, 48], [-7, 11, 44], [64, 11, 44]] },
    door: { things: [['porch', 8, 2, 84]], people: [[26, -1, 48], [-9, -5, 44], [66, -5, 44]] },
    circle: { things: [['ring', 0, -4, 100]], people: [[27, 6, 48], [-4, 0, 44], [62, 0, 44]] },
    stage: { things: [['theatre', 0, 0, 100]], people: [[29, 12, 43], [2, 11, 39], [61, 11, 39]] },
  };
  S.T.ring = [200, 60, `<ellipse cx="100" cy="30" rx="94" ry="26" fill="none" stroke="#fff" stroke-width="7" opacity=".9"/>`];
  S.T.porch = [180, 200, `${P('M20 192V76A70 70 0 0 1 160 76V192Z', '#ffe4bb', 5)}${P('M42 192V82A48 48 0 0 1 138 82V192Z', '#57a48f', 5)}${line('M90 36V190', 3.4, '#3f8672')}${O(80, 122, 4.4, 4.4, '#ffd23f', 3)}${P('M8 188H172V199H8Z', '#e9bd8d', 5)}${[34, 146].map((x) => P(`M${x - 13} 188L${x - 16} 164H${x + 16}L${x + 13} 188Z`, '#d98a5f', 4) + O(x - 9, 156, 9, 9, '#6cbf68', 3) + O(x + 9, 156, 9, 9, '#6cbf68', 3) + O(x, 147, 10, 10, '#ff8fc4', 3) + O(x, 147, 3, 3, '#ffd23f', 0)).join('')}`];
  S.T.theatre = [220, 200, `<path d="M14 194V52Q110-22 206 52V194Z" fill="#7a3a72" stroke="#3a3a5c" stroke-width="5"/>${P('M14 54Q46 60 42 176H14ZM206 54Q174 60 178 176H206Z', '#e0455f', 5)}${P('M14 52Q110-22 206 52L202 74Q186 86 172 70Q156 90 142 68Q126 88 110 66Q94 88 78 68Q64 90 48 70Q34 86 18 74Z', '#e0455f', 5)}${P('M4 172H216V197H4Z', '#d99a55', 5)}<path d="M110 14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffe27a"/>`];
  S.T.mirror = [120, 180, `${P('M30 176L46 140M90 176L74 140', 'none', 9)}${P('M30 176L46 140M90 176L74 140', 'none', 4, '#c98745')}${O(60, 76, 52, 70, '#ffb52e', 5)}${O(60, 76, 40, 58, '#c9eefb', 4)}${line('M38 60Q42 38 58 30M46 74Q48 64 54 58', 6, '#fff')}`];
  const img = ([name, x, y, w], z = 1) => `<span class="y-art" style="left:${x}%;bottom:${y}%;width:${w}%;z-index:${z}">${S.draw(name)}</span>`;

  // the whole yard, on a sheet as the places of the stories: the horizon is at 54
  const back = () => S.sheet(sky('#7fd0f5', '#eaf8ff') + sun(112, -6, 8) + cloud(66, -20, 1) + cloud(-34, -34, 1.1) + cloud(8, -52, 1) + cloud(120, -58, 1.2) + hills(36) + village(84, 34, .8)
    + facade(-160, 16, [-140, -112, -84, -56, -28, -2].map((x) => shutter(x, -34)).join('') + [-112, -84, -56, -28, -2].map((x) => shutter(x, 12)).join('') + [-86, -30, -4].map((x) => flowers(x, 32, 4)).join(''))
    + R(16, 36, 500, 18, '#f3d3a4') + R(16, 34, 500, 3, '#dba878') + bush(20, 28, .6) + bush(70, 28, .7, '#8fd685', '#79c169') + bush(128, 28, .7) + pot(-44, 57, .7) + pot(12, 57, .7, '#8fb8dd')
    + all(54, 500, '#a5dc85') + flat('M-500 62Q-60 55 50 58T600 62V500H-500Z', '#98d47a')
    + flat('M22 500Q6 160 34 104Q48 80 20 66Q8 58 14 54H52Q44 62 66 74Q92 92 76 128Q70 170 96 500Z', '#f2dab0') + flat('M-60 118Q40 98 170 116V140Q40 122-60 144Z', '#f2dab0')
    + [[-10, 70], [96, 66], [8, 100], [90, 104], [6, 150], [94, 156], [-26, 108], [126, 92], [128, 150], [-34, 160]].map(([x, y], i) => tuft(x, y, '#6fbd5f') + C(x + 6, y - 2, 1.1, ['#fff', '#ffd23f', '#ff9fc2'][i % 3]) + C(x + 9, y + 1, 1, ['#ffd23f', '#ff9fc2', '#fff'][i % 3])).join(''));

  // ---------- the friends on the tree ----------
  // Their places in the tree's own box (170 across, 146 down) for as many as there are; [across, seat, on the ground]. Martina's wheels stay on the grass
  const GROUND = [[34, 144], [136, 145], [14, 146], [156, 146], [54, 147], [118, 147]];
  const SEATS = [
    [[56, 78], [112, 84], [84, 64]],
    [[68, 60], [100, 60], [52, 84], [84, 88], [116, 82]],
    [[84, 40], [58, 58], [110, 58], [34, 78], [136, 78], [84, 74], [60, 96], [112, 98]],
    [[84, 34], [56, 44], [112, 44], [30, 62], [140, 62], [84, 62], [58, 74], [110, 74], [14, 86], [156, 86], [36, 96], [134, 96], [84, 92]],
  ];
  function seated(friends, helped) {
    const n = helped >= 18 ? 3 : helped >= 12 ? 2 : helped >= 6 ? 1 : 0, seats = SEATS[n].slice(), ground = GROUND.slice(), out = [];
    friends.forEach((id) => { const up = !F.KIDS[id].chair && (n || out.length % 2 === 0) && seats.length; const at = up ? seats.shift() : ground.shift() || seats.shift() || [84, 60]; out.push({ id, x: at[0], y: at[1], sit: !!up }); });
    return out;
  }
  function treeArt(friends, state) {
    const own = window.Mellis.world.def('friends').own;
    return `${own.tree({ have: state.helped, total: state.total, gold: state.gold }, false)}${seated(friends, state.helped).sort((a, b) => a.y - b.y).map((f, i) => `<span class="y-friend${f.sit ? '' : ' down'}" data-kid="${f.id}" style="left:${(f.x / 1.7).toFixed(1)}%;top:${(f.y / 1.46).toFixed(1)}%;--i:${i}">${own.still(f.id, i % 3 === 1 ? 'laugh' : 'joy', { sit: f.sit, arms: [[20, -20], [112, 30]] })}</span>`).join('')}`;
  }

  // state: { me, lessons: [{ id, spot, kids: [the ones of its stories], now: the one who needs her or -1, stars }], friends: [helped], total, gold, next: the lesson of ▶️ }
  function draw(host, state, labels) {
    const at = (id, cls, body, label) => { const [x, y, w] = PLACE[id]; return `<button class="y-spot ${cls}" data-go="${id}" aria-label="${label}" style="--x:${x}%;--y:${y}%;--w:${w};z-index:${Math.round(y)}">${body}</button>`; };
    host.innerHTML = `<div class="yard"><div class="y-back">${back()}</div><div class="y-free">
      ${at('tree', 'y-tree', treeArt(state.friends, state), labels.tree)}
      ${state.lessons.map((l) => {
        const sp = SPOTS[l.spot], happy = l.now < 0, next = l.id === state.next;
        const people = happy ? [l.kids[0]] : [l.kids[l.now]];
        return at(l.spot, 'y-corner' + (happy ? ' happy' : '') + (next ? ' next' : ''), `<span class="y-box">${sp.things.map((t) => img(t)).join('')}${people.map((k, i) => { const [x, y, w] = sp.people[i]; return `<span class="y-kid" data-kid="${k}" data-mood="${happy ? 'joy' : l.moods[l.now]}" style="left:${x}%;bottom:${y}%;width:${w}%;--i:${i};z-index:${3 - i}">${F.draw(k)}</span>`; }).join('')}${(sp.front || []).map((t) => img(t, 5)).join('')}${happy ? '' : `<span class="y-cloud">${S.draw('gloom')}</span>`}</span>`, labels.lesson(l)) + (l.stars ? `<span class="y-sign" style="--x:${PLACE[l.spot][0]}%;--y:${PLACE[l.spot][1]}%">${l.stars === 3 ? '🥇' : '⭐'.repeat(l.stars)}</span>` : '');
      }).join('')}
      ${at('calm', 'y-calm', S.draw('hog'), labels.calm)}${at('mirror', 'y-mirror', S.draw('mirror') + `<span class="y-face"></span>`, labels.mirror)}
      <button class="y-me" data-go="me" aria-label="${state.me === 'rosa' ? '🩷' : '💜'}"><i aria-hidden="true">🔄</i></button></div></div>`;
    host.querySelectorAll('.y-kid').forEach((el) => F.set(el, el.dataset.mood));
    host.querySelector('.y-face').append(F.portrait(state.me, 'happy'));
    host.querySelector('.y-me').prepend(F.portrait(state.me, 'joy'));
  }
  window.FriendsYard = { draw, seated };
})();
