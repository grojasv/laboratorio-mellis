// Un cas per a ta germana: one twin makes a case (the mystery, who did it, how they were dressed, which traces and where), passes the
// phone and the other one solves it. Her cases are kept, and can be solved again with other suspects.
(function () {
  'use strict';
  const M = window.Mellis, C = window.DCases, D = window.DClues, T = window.DTraces, art = window.DArt;
  const { t } = M, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  window.DMaker = kit => {
    const { $, L, btn, on, each, say, render, labels, twin, player } = kit;
    let draft = {};
    const LIMIT = 40, steps = ['pickPlace', 'pickStory', 'pickWho', 'dress', 'plant'];
    function bar(step, back) {
      $('active').hidden = true;
      $('book').hidden = true;
      $('back').textContent = '← ' + labels.back();
      $('hearts').innerHTML = steps.map((s, i) => `<i class="step${i <= steps.indexOf(step) ? ' on' : ''}"></i>`).join('');
      on('back', back);
    }

    function sister() {
      $('hearts').innerHTML = '';
      $('active').hidden = $('book').hidden = true;
      $('back').textContent = '← ' + labels.back();
      on('back', kit.home);
      const line = L('Qui prepara un cas per a la germana?', '¿Quién prepara un caso para su hermana?', 'Who is making a case for her sister?');
      $('view').innerHTML = `<h2>${line}</h2><div class="makers">${[1, 2].map(n => `<button class="maker" data-id="${n}">${twin(n)}<span>${player(n)}</span></button>`).join('')}</div>
        <div class="folders">${kit.made.map((c, i) => { const s = C.find(c.story); return `<button class="folder" data-id="${i}"><i>${s.item}</i><span>${t(s.title)}</span>${twin(c.by)}<b>${'🔍'.repeat(c.level)}${c.done ? ' ✓' : ''}</b></button>`; }).join('')}</div>`;
      each('maker', id => { draft = { by: +id, level: kit.level, kinds: [], at: [], look: 16 * M.pick([0, 1]) }; render(pickPlace); });
      each('folder', i => { draft = kit.made[i]; render(pass); });
      say(line);
    }
    function pickPlace() {
      bar('pickPlace', () => render(sister));
      const line = L('Secret! Que ta germana no miri. On passa?', '¡Secreto! Que tu hermana no mire. ¿Dónde pasa?', 'Top secret! Don’t let your sister look. Where does it happen?');
      $('view').innerHTML = `<h2>${line}</h2><div class="places">${C.locations.map(p => `<button class="place" data-id="${p.id}"><img src="${kit.image(p.id)}" alt=""><span>${t(p.name)}</span></button>`).join('')}</div>`;
      each('place', id => { draft.place = id; render(pickStory); });
      say(line);
    }
    function pickStory() {
      bar('pickStory', () => render(pickPlace));
      const line = L('Què ha passat?', '¿Qué ha pasado?', 'What happened?');
      $('view').innerHTML = `<h2>${line}</h2><div class="folders">${C.byPlace[draft.place].map(s => `<button class="folder" data-id="${s.id}"><i>${s.item}</i><span>${t(s.title)}</span></button>`).join('')}</div>`;
      each('folder', id => { draft.story = id; render(pickWho); });
      say(line);
    }
    function pickWho() {
      bar('pickWho', () => render(pickStory));
      const line = L('Qui ha estat?', '¿Quién ha sido?', 'Who did it?');
      $('view').innerHTML = `<h2>${line}</h2><div class="rogues">${C.characters.map(p => `<button class="pick" data-id="${p.id}" aria-label="${p.name}">${art.headOnly(p.id, 0)}</button>`).join('')}</div>`;
      each('pick', id => { draft.who = +id; render(dress); });
      say(line);
    }
    function dress() {
      bar('dress', () => render(pickWho));
      const line = L('Com anava?', '¿Qué llevaba?', 'What were they wearing?');
      $('view').innerHTML = `<h2>${line}</h2><div class="mannequin"></div><div class="row wardrobe">${[0, 1, 2, 3, 4].map(b => `<button class="cloth" data-id="${b}">${art.thing(b, true)}</button>`).join('')}</div>
        <div class="row">${btn('next', labels.next() + ' →')}</div>`;
      const paint = () => {
        $('view').querySelector('.mannequin').innerHTML = art.face(draft.who, draft.look);
        document.querySelectorAll('.cloth').forEach(b => { const on = !!(draft.look & (1 << b.dataset.id)); b.setAttribute('aria-pressed', on); if (b.dataset.id === '4') b.innerHTML = art.thing(4, on); });
      };
      each('cloth', id => { draft.look ^= 1 << id; M.sounds.pop(); paint(); });
      on('next', () => render(plant));
      paint();
      say(line);
    }
    // She leaves the traces: a tap puts one in the scene (or takes it back), and the finger carries it anywhere.
    function plant() {
      bar('plant', () => render(dress));
      const need = draft.level + 2;
      const line = L('Deixa els rastres i arrossega’ls on vulguis.', 'Deja los rastros y arrástralos donde quieras.', 'Leave the traces and drag them wherever you like.');
      // other clothes or another culprit may not leave the same traces
      const before = draft.kinds.map((k, i) => [k, draft.at[i]]);
      draft.kinds = []; draft.at = [];
      before.forEach(([k, at]) => { if (C.allowed(k, draft.kinds, draft)) { draft.kinds.push(k); draft.at.push(at); } });
      const look = k => T.lying({ kind: k, at: 255, is: D.body[k] ? D.groupOf(D.body[k], draft.who) : true });
      const kinds = D.names.filter(k => D.possible(k, draft.who, need));
      $('view').innerHTML = `<h2>${line}</h2><div class="floor"><img src="${kit.image(draft.place)}" alt=""></div>
        <div class="tray">${kinds.map((k, i) => `<button class="leave" data-id="${k}" aria-label="${labels.clue()} ${i + 1}">${look(k)}</button>`).join('')}</div>
        <div class="row"><strong id="count"></strong>${btn('ready', labels.next() + ' →')}</div>`;
      const floor = $('view').querySelector('.floor'), { spots } = C.locations.find(p => p.id === draft.place);
      const free = k => { const at = D.KINDS[k].on.flatMap(s => spots[s]); return at.map(p => [p, Math.min(99, ...draft.at.map(q => Math.hypot((p[0] - q[0]) * 1.5, p[1] - q[1])))]).sort((a, b) => b[1] - a[1])[0][0]; };
      const point = e => { const r = floor.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
      const inside = ([x, y]) => [clamp(x, 8, 92), clamp(y, 12, 90)].map(n => Math.round(n * 10) / 10);
      function paint() {
        floor.querySelectorAll('.laid').forEach(e => e.remove());
        draft.kinds.forEach((k, i) => {
          floor.insertAdjacentHTML('beforeend', `<span class="laid" data-kind="${k}" style="left:${draft.at[i][0]}%;top:${draft.at[i][1]}%">${look(k)}</span>`);
          const el = floor.lastElementChild;
          el.onpointerdown = e => carry(e, k, el);
        });
        document.querySelectorAll('.leave').forEach(b => {
          const k = b.dataset.id, placed = draft.kinds.includes(k);
          b.setAttribute('aria-pressed', placed);
          b.disabled = !placed && !C.allowed(k, draft.kinds, draft);
        });
        $('count').textContent = `${draft.kinds.length}/${need}`;
        $('ready').disabled = draft.kinds.length !== need;
      }
      function add(k, at) { draft.kinds.push(k); draft.at.push(inside(at)); }
      function apart() {   // two traces never end one on top of the other: she could not tap the one below
        for (let pass = 0; pass < 12; pass++) draft.at.forEach((a, i) => draft.at.forEach((b, j) => {
          if (j <= i) return;
          const dx = (b[0] - a[0]) * 1.5 || .1, dy = b[1] - a[1], far = Math.hypot(dx, dy);
          if (far >= 19) return;
          const push = (19 - far) / 2 / far;
          draft.at[j] = inside([b[0] + dx * push / 1.5, b[1] + dy * push]);
          draft.at[i] = inside([a[0] - dx * push / 1.5, a[1] - dy * push]);
        }));
      }
      function carry(e, k, el) {
        const id = e.pointerId, i = draft.kinds.indexOf(k);
        e.preventDefault();
        const move = ev => { if (ev.pointerId !== id) return; draft.at[i] = inside(point(ev)); el.style.left = draft.at[i][0] + '%'; el.style.top = draft.at[i][1] + '%'; };
        const stop = ev => { if (ev && ev.pointerId !== id) return; removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); if (!floor.isConnected) return; apart(); M.sounds.clink(); paint(); };
        el.classList.add('held');
        addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
      }
      document.querySelectorAll('.leave').forEach(b => {
        const k = b.dataset.id;
        let from = null, dragged = false;
        b.onpointerdown = e => { from = { x: e.clientX, y: e.clientY, id: e.pointerId }; dragged = false; try { b.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ } };
        b.onpointermove = e => {   // straight from the tray into the scene
          if (!from || e.pointerId !== from.id || Math.hypot(e.clientX - from.x, e.clientY - from.y) < 10 || draft.kinds.includes(k) || !C.allowed(k, draft.kinds, draft)) return;
          from = null; dragged = true;
          if (b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId);
          add(k, point(e)); paint();
          carry(e, k, floor.querySelector(`[data-kind="${k}"]`));
        };
        b.onpointerup = b.onpointercancel = () => { from = null; };
        b.onclick = () => {
          if (dragged) { dragged = false; return; }
          const i = draft.kinds.indexOf(k);
          if (i >= 0) { draft.kinds.splice(i, 1); draft.at.splice(i, 1); } else if (C.allowed(k, draft.kinds, draft)) add(k, free(k)); else return;
          apart(); M.sounds.pop(); paint();
        };
      });
      on('ready', () => {
        if (draft.kinds.length !== need) return;
        draft = C.mended(draft);
        kit.made.unshift(draft);
        // full: the oldest one already solved makes room
        if (kit.made.length > LIMIT) { const old = kit.made.map(c => c.done).lastIndexOf(true); kit.made.splice(old > 0 ? old : LIMIT, 1); }
        kit.saveMade();
        render(pass);
      });
      paint();
      say(line);
    }
    function pass() {
      $('hearts').innerHTML = '';
      $('active').hidden = $('book').hidden = true;
      $('back').textContent = '← ' + labels.back();
      on('back', () => render(sister));
      const s = C.find(draft.story), line = L('Passa el mòbil a ta germana!', '¡Pásale el móvil a tu hermana!', 'Pass the phone to your sister!');
      $('view').innerHTML = `<div class="paper"><h2>${line}</h2><div class="relay">${twin(draft.by)}<b>${s.item}<br>📱 →</b>${twin(3 - draft.by)}</div>
        <p>${t(s.title)}</p>${btn('solve', '🔍 ' + t(window.DLabels.solve))}</div>`;
      on('solve', () => kit.openMade(draft));
      say(line);
    }
    for (const f of [sister, pickPlace, pickStory, pickWho, dress, plant, pass]) f.bar = true;
    return { sister };
  };
})();
