// The postcards of the island: 📷 takes what is on the screen, with a frame, the island's name and a stamp of the season. She sends it
// (Kit.share) or hangs it on the fridge of the twins' house. Nothing else is written on it: no names, no dates, nothing of hers.
// Its files come with the first 📷, or with the house. Saved: mellis.postcards = [{ id, date, img, at? }], the newest first, up to twelve and small;
// at: [x, y], where she left it on the door of the fridge, in %.
//   Postcard.snap(land, date)    takes one and shows it          Postcard.list()    the ones on the fridge
//   Postcard.big(n, changed)     one of them big: to send it, or to take it down          Postcard.place(one, at)    where it hangs now
window.Postcard = (() => {
  const M = window.Mellis, KEY = 'mellis.postcards', TWELVE = 12, ROOM = 60000, SMALL = 440;
  const L = (ca, es, en) => ({ ca, es, en });
  const T = {
    name: L("L'illa de les Mellis", 'La isla de las Mellis', 'Mellis Island'),
    got: L('Quina postal!', '¡Qué postal!', 'What a lovely postcard!'),
    send: L('Envia-la!', '¡Envíala!', 'Send it!'), keep: L('A la gelera!', '¡A la nevera!', 'On the fridge!'),
    kept: L('Ja és a la gelera de ca nostra!', '¡Ya está en la nevera de nuestra casa!', "It's on the fridge at our house!"),
    full: L('La gelera és plena! Quina llevam?', '¡La nevera está llena! ¿Cuál quitamos?', 'The fridge is full! Which one shall we take down?'),
    off: L('Lleva-la', 'Quítala', 'Take it down'), sure: L('Segur? Toca una altra vegada', '¿Seguro? Toca otra vez', 'Sure? Tap again'),
    noRoom: L('No hi cap cap postal més en aquest telèfon.', 'No caben más postales en este teléfono.', 'There\'s no room for more postcards on this phone.'),
    close: L('Tanca', 'Cerrar', 'Close'), back: L('Enrere', 'Atrás', 'Back'),
  };
  const t = (x) => M.t(x), say = (line) => M.speak(M.spoken(t(line)), M.lang);
  const pcard = () => document.getElementById('pcard');
  const list = () => { const v = M.store.get(KEY, []); return (Array.isArray(v) ? v : []).filter((c) => c && typeof c.img === 'string' && /^data:image\//.test(c.img)); };
  // Room is always left for the games to save (as the workshop's board does)
  function save(all) {
    try { localStorage.setItem(`${KEY}.room`, 'x'.repeat(ROOM)); } catch (e) { return false; } finally { try { localStorage.removeItem(`${KEY}.room`); } catch (e) { /* no storage */ } }
    return M.store.set(KEY, all) !== false;
  }

  // ---------- What is on the screen ----------
  // The land's canvas keeps its picture only while the frame is being painted: this looks right after it, until there is one
  const frame = () => new Promise((r) => { requestAnimationFrame(r); });
  async function picture(land, date) {
    const own = land && land.picture && await land.picture();
    if (own) return own;
    const src = document.querySelector('#land canvas');
    if (!src || !src.width) return drawn(date);
    const out = document.createElement('canvas'), g = out.getContext('2d', { willReadFrequently: true });
    out.width = src.width; out.height = src.height;
    for (let i = 0; i < 40; i++) {
      if (i % 8 === 0) land.change();
      await frame();
      g.drawImage(src, 0, 0);
      const d = g.getImageData(out.width >> 1, out.height >> 1, 8, 8).data;
      if (d.some((v, n) => n % 4 < 3 && v > 8)) return out;
    }
    return drawn(date);
  }
  // A land that cannot be painted (or looked at): the twins' house on its hill
  async function drawn(date) {
    const wide = innerWidth > innerHeight, c = document.createElement('canvas'), g = c.getContext('2d'), w = c.width = wide ? 1280 : 1000, h = c.height = wide ? 800 : 1160;
    const house = await draw(window.Pieces.svg('casa')), sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6fc3ff'); sky.addColorStop(0.7, '#d9f3ff'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = stampOf(date).id === 'winter' ? '#eef6ff' : '#8fd06a'; g.beginPath(); g.ellipse(w / 2, h * 1.12, w * 0.8, h * 0.42, 0, 0, 7); g.fill();
    if (house) { const k = Math.min(w, h) * 0.62 / Math.max(house.width, house.height); g.drawImage(house, (w - house.width * k) / 2, h * 0.8 - house.height * k, house.width * k, house.height * k); }
    return c;
  }
  const draw = (svg) => new Promise((ok) => {
    const box = document.createElement('template');
    box.innerHTML = svg.replace(/class="arm-o/g, 'style="fill:none;stroke:#3a3a5c;stroke-width:20;stroke-linecap:round" class="arm-o').replace(/class="arm /g, 'style="fill:none;stroke:#fff;stroke-width:14;stroke-linecap:round" class="arm ');
    const el = box.content.querySelector('svg'), i = new Image(), v = el.getAttribute('viewBox').split(/[\s,]+/).map(Number), S = window.Kit.season;
    if (el.matches('.mascots') && S.current) {                        // in the season's clothes, measured on the page and out of sight
      const off = document.createElement('div'); off.style.cssText = 'position:fixed;left:-999px;top:0;width:200px;visibility:hidden'; off.append(el); document.body.append(off);
      if (S.dress(el)) { const up = v[3] * S.room(el); v[1] -= up; v[3] += up; el.setAttribute('viewBox', v.join(' ')); el.dataset.up = up / v[3]; }
      off.remove();
    }
    el.setAttribute('width', v[2] * 3); el.setAttribute('height', v[3] * 3);
    i.onload = () => { i.up = +el.dataset.up || 0; ok(i); }; i.onerror = () => ok(null);
    i.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(el))}`;
  });
  // What the stamp shows: the feast, or the season
  function stampOf(date) {
    const Y = window.Year, feast = Y.feastAt(date), season = Y.seasonAt(date).season, svg = (id) => window.Pieces.svg(id);
    const COLOR = { winter: '#bfe4ff', blossom: '#ffd3e6', spring: '#d3f2b5', summer: '#ffe493', autumn: '#ffcf9e' };
    const own = feast && feast.add.map((a) => a[0]).find((id) => id !== 'garland' && window.Pieces.box[id]);
    return { id: feast ? feast.id : season, art: svg(own || { winter: 'snowman', blossom: 'almond', spring: 'poppies', summer: 'umbrella', autumn: 'squirrel' }[season]), color: feast ? '#ffb9b0' : COLOR[season] };
  }
  const INK = '#3a3a5c';
  const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // The picture fills the card, its frame is white paper, and the twins wave from a corner
  async function compose(pic, date) {
    await window.Pieces.later();
    const wide = pic.width > pic.height, W = wide ? 1350 : 1080, H = wide ? 1000 : 1350, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = W; c.height = H;
    const m = 44, foot = 150, pw = W - 2 * m, ph = H - m - foot, s = Math.max(pw / pic.width, ph / pic.height), stamp = stampOf(date);
    const [twins, art] = await Promise.all([draw(M.mascotsSVG('wave')), draw(stamp.art)]);
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    g.fillStyle = '#fffdf5'; g.fillRect(0, 0, W, H);
    g.save(); round(g, m, m, pw, ph, 26); g.clip(); g.drawImage(pic, m + (pw - pic.width * s) / 2, m + (ph - pic.height * s) / 2, pic.width * s, pic.height * s); g.restore();
    g.strokeStyle = INK; g.lineWidth = 8; round(g, m, m, pw, ph, 26); g.stroke();
    // the stamp: its teeth are little bites of its edge, so it is cut out on a paper of its own
    const sw = 210, sh = 250, x = W - m - sw - 26, y = m + 26, paper = document.createElement('canvas'), p = paper.getContext('2d');
    paper.width = sw; paper.height = sh;
    p.fillStyle = '#fff'; p.fillRect(0, 0, sw, sh);
    p.fillStyle = stamp.color; round(p, 22, 22, sw - 44, sh - 44, 8); p.fill(); p.strokeStyle = INK; p.lineWidth = 5; p.stroke();
    if (art) { const k = Math.min((sw - 66) / art.width, (sh - 66) / art.height); p.drawImage(art, (sw - art.width * k) / 2, sh - 34 - art.height * k, art.width * k, art.height * k); }
    p.globalCompositeOperation = 'destination-out';
    const bite = (a, b) => { p.beginPath(); p.arc(a, b, 8, 0, 7); p.fill(); };
    for (let i = 0; i <= 8; i++) { bite(i * sw / 8, 0); bite(i * sw / 8, sh); }
    for (let i = 1; i < 10; i++) { bite(0, i * sh / 10); bite(sw, i * sh / 10); }
    g.save(); g.translate(x + sw / 2, y + sh / 2); g.rotate(0.05); g.shadowColor = 'rgba(30,20,60,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.drawImage(paper, -sw / 2, -sh / 2); g.restore();
    // the postmark over its corner
    g.save(); g.globalAlpha = 0.62; g.strokeStyle = '#5a3fa8'; g.lineWidth = 6; g.translate(x - 6, y + sh - 26); g.rotate(-0.2);
    [62, 46].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
    [-24, 0, 24].forEach((dy) => { g.beginPath(); g.moveTo(-62 - 150, dy); for (let i = 0; i < 5; i++) g.quadraticCurveTo(-62 - 150 + i * 28 + 14, dy + (i % 2 ? 14 : -14), -62 - 150 + (i + 1) * 28, dy); g.stroke(); });
    g.fillStyle = '#5a3fa8'; g.font = '46px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, 3); g.restore();
    const th = twins ? 236 / (1 - twins.up) : 0, tw = twins ? twins.width * th / twins.height : 0;
    if (twins) g.drawImage(twins, m + 6, H - th, tw, th);        // they come up from its edge
    const left = m + tw + 16, room = W - m - left;
    let size = 84;
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
    do { size -= 2; g.font = `700 ${size}px ${getComputedStyle(document.body).fontFamily}`; } while (size > 30 && g.measureText(t(T.name)).width > room);
    g.fillText(t(T.name), left + room / 2, H - foot / 2 + 4);
    return c;
  }
  const small = (c) => { const k = SMALL / Math.max(c.width, c.height), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', 0.74); };
  // The share card the kit sends: the picture and the island's name, nothing more
  const card = (blob, w, h) => { const name = `postal-mellis.${/png/.test(blob.type) ? 'png' : 'jpg'}`; return { blob, file: window.File ? new File([blob], name, { type: blob.type }) : null, url: URL.createObjectURL(blob), width: w, height: h, text: t(T.name), title: t(T.name), name }; };
  // A phone that cannot send a picture keeps it among its files: words with no postcard are nothing to send
  const canSend = (c) => { try { return !!(c.file && navigator.share && navigator.canShare && navigator.canShare({ files: [c.file] })); } catch (e) { return false; } };
  function send(c) { M.sounds.whoosh(); return (canSend(c) ? window.Kit.share.send(c) : window.Kit.share.save(c)).catch((e) => console.error(e)); }

  // ---------- The one she has just taken ----------
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const box = (html, cls = '') => { const el = pcard(); el.innerHTML = `<div class="pc-box pt ${cls}"><button type="button" class="x" aria-label="${esc(t(T.close))}">✕</button>${html}</div>`; el.hidden = false; const b = el.firstElementChild; b.addEventListener('click', (e) => { if (!e.target.closest('.x')) e.stopPropagation(); }); return b; }; // a tap inside closes nothing
  const shut = () => { const el = pcard(); el.hidden = true; el.innerHTML = ''; };
  const button = (what, sign, line, cls = '') => `<button type="button" class="pc-go ${cls}" data-pt="${what}"><span aria-hidden="true">${sign}</span> <span>${esc(t(line))}</span></button>`;
  let busy = false;
  async function snap(land, date) {
    if (busy) return false;
    busy = true;
    try {
      M.sounds.flip();
      if (!M.calm) { const f = document.createElement('i'); f.className = 'pt-flash'; document.body.append(f); setTimeout(() => f.remove(), 500); } // at once: the picture takes a moment
      const pic = await picture(land, date);
      const c = await compose(pic, date), blob = await new Promise((r) => { c.toBlob(r, 'image/jpeg', 0.9); }), ready = card(blob, c.width, c.height);
      const b = box(`<h2>${esc(t(T.got))}</h2><img class="pt-img" src="${ready.url}" width="${c.width}" height="${c.height}" alt="${esc(t(T.name))}"><div class="pt-row">${button('send', '💌', T.send, 'trip')}${button('keep', '🧲', T.keep)}</div>`);
      say(T.got);
      b.addEventListener('click', (e) => {
        const what = (e.target.closest('[data-pt]') || { dataset: {} }).dataset.pt;
        if (what === 'send') send(ready);
        if (what === 'keep') keep({ id: date.getTime().toString(36) + Math.floor(Math.random() * 1296).toString(36), date: date.toISOString().slice(0, 10), img: small(c) }, b);
      });
      return true;
    } finally { busy = false; }
  }
  function keep(one, b) {
    const all = list();
    if (all.length >= TWELVE) { choose(one, all); return; }
    if (!save([one, ...all])) { say(T.noRoom); b.querySelector('h2').textContent = t(T.noRoom); b.querySelector('[data-pt="keep"]').remove(); return; }
    b.querySelector('[data-pt="keep"]').remove();
    M.sounds.match(); say(T.kept);
    const img = b.querySelector('.pt-img');
    if (!M.calm) img.animate([{ transform: 'none' }, { transform: 'scale(.82) rotate(-7deg)' }, { transform: 'scale(1.04) rotate(3deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' });
    b.querySelector('.pt-row').insertAdjacentHTML('beforeend', `<a class="pc-go" href="#casa"><span aria-hidden="true">🏡</span></a>`);
    b.querySelector('a').addEventListener('click', shut);
    try { sessionStorage.setItem('laboratorio-mellis.house', 2); } catch (e) { /* she will find the kitchen */ }
  }
  // Twelve already: she says which one comes down, with two taps, or none
  function choose(one, all) {
    const b = box(`<h2>${esc(t(T.full))}</h2><div class="pt-grid">${all.map((c, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}"><img src="${c.img}" alt=""></button>`).join('')}</div>${button('off', '🧲', T.off)}`, 'pt-full'), go = b.querySelector('[data-pt="off"]');
    let at = -1;
    go.disabled = true;
    say(T.full);
    b.addEventListener('click', (e) => {
      const i = e.target.closest('[data-i]');
      if (i) { at = +i.dataset.i; b.querySelectorAll('[data-i]').forEach((x) => x.classList.toggle('on', x === i)); go.disabled = false; M.sounds.pop(); }
      if (e.target.closest('[data-pt="off"]') && at >= 0 && save([one, ...all.filter((_, n) => n !== at)])) { M.sounds.match(); say(T.kept); shut(); }
    });
  }

  // ---------- The fridge ----------
  function place(one, at) { save(list().map((c) => (c.id === one.id && c.img === one.img ? { ...c, at } : c))); }
  async function big(n, changed) {
    const one = list()[n];
    if (!one) return;
    const b = box(`<h2>${esc(t(T.name))}</h2><img class="pt-img" src="${one.img}" alt="${esc(t(T.name))}"><div class="pt-row">${button('send', '💌', T.send, 'trip')}${button('back', '🧲', T.back)}</div><button type="button" class="pt-off" data-pt="off">${esc(t(T.off))}</button>`), img = b.querySelector('img');
    M.sounds.flip();
    let sure = false;
    const blob = await (await fetch(one.img)).blob();
    await img.decode().catch(() => {});
    const ready = card(blob, img.naturalWidth, img.naturalHeight);
    b.addEventListener('click', (e) => {
      const what = (e.target.closest('[data-pt]') || { dataset: {} }).dataset.pt;
      if (what === 'send') send(ready);
      if (what === 'back') shut();
      if (what === 'off') {                                         // two taps: nothing she made goes by accident
        if (!sure) { sure = true; e.target.textContent = t(T.sure); M.sounds.pop(); return; }
        save(list().filter((c) => c.id !== one.id || c.img !== one.img)); M.sounds.whoosh(); shut(); changed();
      }
    });
  }
  return { snap, list, big, place, compose, stampOf, KEY, TWELVE };
})();
