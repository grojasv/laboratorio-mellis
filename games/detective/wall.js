// The wall with the traces of the unknown friend (friends.js): one more after every solved case. With all six she puts the
// friend's portrait together, under the Mellis rule, and then finally meets them.
(function () {
  'use strict';
  const M = window.Mellis, F = window.DFriends, X = window.DLabels;
  const { t } = M;
  window.DWall = kit => {
    const { $, L, btn, on, each, say, render, labels } = kit;
    let look, story, round, wrongParts;   // the portrait on the table

    function notes(list, n) {
      return `<div class="clippings">${list.map(([art], i) => (i < n ? `<button class="clip" data-id="${i}" style="--i:${i}">${art}</button>` : '<span class="clip">?</span>')).join('')}</div>`;
    }
    const read = list => each('clip', id => {
      $('caption').textContent = t(list[id][1]);
      document.querySelectorAll('button.clip').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
      say(t(list[id][1]));
    });
    function meet(i, onNext) {
      const s = F.STORIES[i];
      kit.theatre({ id: s.id, who: 1, look: 0, friend: F.draw(s.id), face: F.draw(s.id), place: s.place, line: () => t(s.line), crowd: [5, 11, 2, 15, 7, 18], next: labels.next, onNext });
    }

    function mystery() {
      const { story: now, traces, stars } = kit.friend, current = F.STORIES[now], ready = traces === 6;
      const line = !current ? L('Ja coneixes els tres amics secrets!', '¡Ya conoces a los tres amigos secretos!', 'Now you know all three secret friends!') :
        ready ? L('Ja tens tots els rastres! Fes el retrat de l’amic secret.', '¡Ya tienes todos los rastros! Haz el retrato del amigo secreto.', 'You’ve got all the traces! Make the secret friend’s portrait.') :
          L('Algú deixa rastres estranys! Cada cas resolt en dona un.', '¡Alguien deja rastros extraños! Cada caso resuelto te da uno.', 'Someone is leaving strange traces! Every case you solve gives you one.');
      const frames = F.STORIES.map((s, i) => (i < now ? `<button class="frame${stars[i] === 3 ? ' gold' : ''}" data-id="${i}" aria-label="${t(X.friends[s.id])}">${F.draw(s.id)}<span>${t(X.friends[s.id])}</span></button>` : `<span class="frame">${i === now ? '?' : '🔒'}</span>`)).join('');
      $('view').innerHTML = `<div class="paper"><div class="frames${current ? '' : ' all'}">${frames}</div>
        <h2>${line}</h2>${current ? notes(current.traces, traces) + '<p id="caption"></p>' : ''}
        <div class="row">${btn('return', '← ' + labels.back(), ready ? 'soft' : 'action')}${ready ? btn('sketch', '✏️ ' + t(X.sketch)) : ''}</div></div>`;
      if (current) read(current.traces);
      each('frame', id => { if (F.STORIES[id] && id < now) meet(+id, () => render(mystery)); });
      on('return', kit.home);
      if (ready) on('sketch', begin);
      say(line);
    }

    function begin() {
      story = F.STORIES[kit.friend.story];
      look = F.sketch(story);
      wrongParts = [];
      round = M.round({ heartsEl: $('hearts'), onOut: begin });
      kit.setRound(round);
      round.start();
      portrait.touched = false;
      render(portrait);
    }
    function portrait() {
      $('back').textContent = '← ' + labels.back();
      on('back', () => render(mystery));
      $('book').hidden = true;
      $('active').hidden = true;
      const line = L('Mira els rastres i tria cada part.', 'Mira los rastros y elige cada parte.', 'Look at the traces and choose each part.');
      $('view').innerHTML = `${notes(story.traces, 6)}<p id="caption">${line}</p>
        <div class="easel"><div class="who"></div><div class="parts">${Object.entries(story.looks).map(([key, values]) => `<div class="part" data-key="${key}">${values.map((v, i) => `<button class="option" data-id="${key}:${i}">${F.part(key, v)}</button>`).join('')}</div>`).join('')}</div></div>
        <div class="row">${btn('done', '✓')}</div>`;
      $('done').setAttribute('aria-label', t(X.done));
      read(story.traces);
      const paint = () => {
        $('view').querySelector('.who').innerHTML = F.draw(story.id, look);
        document.querySelectorAll('.option').forEach(b => { const [key, i] = b.dataset.id.split(':'); b.setAttribute('aria-pressed', look[key] === story.looks[key][i]); });
        document.querySelectorAll('.part').forEach(p => p.classList.toggle('off', wrongParts.includes(p.dataset.key)));
        $('done').disabled = !portrait.touched;
      };
      each('option', id => {
        const [key, i] = id.split(':');
        if (round.busy || look[key] === story.looks[key][i]) return;
        look[key] = story.looks[key][i];
        wrongParts = wrongParts.filter(k => k !== key);
        portrait.touched = true;
        M.sounds.pop();
        paint();
      });
      on('done', async () => {
        if (round.busy || !portrait.touched) return;
        if (F.same(look, story.is)) return found();
        portrait.touched = false;
        $('done').disabled = true;
        const { reveal } = await round.wrong('friend');
        if (reveal) wrongParts = Object.keys(look).filter(k => look[k] !== story.is[k]);   // built things: which part is wrong
        if (reveal) paint();
      });
      paint();
      say(line);
    }
    portrait.bar = true;
    function found() {
      const { friend } = kit, i = friend.story;
      if (F.STORIES[i] !== story) return;   // already met
      friend.stars[i] = round.stars();
      friend.story++;
      friend.traces = 0;
      kit.saveFriend();
      const guest = { giant: 'bru', star: 'guspira', water: 'gota' }[story.id];   // the same friend, as a prize of the island
      if (!M.world.levels('detective')[guest]) M.world.choose('detective', guest);   // the next parcel brings them home
      meet(i, () => { render(mystery); M.sounds.win(); M.confetti(); });
    }
    return { mystery, portrait };
  };
})();
