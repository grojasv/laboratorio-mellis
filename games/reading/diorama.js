// The paper scenes of the reading itself, with the scenery and the actors of "El conte desendreçat" (repair-art.js):
//   picture(story, node, path)  what each part is about, over its text. The actors stretch with her voice (--loud)
//   last(el, story, path)       the reward: the page her story ends on stands up out of a book, everybody jumps and bows → { stop }
window.MellisDiorama = (function () {
  const M = window.Mellis, R = window.MELLIS_REPAIR, ART = window.MELLIS_REPAIR_ART;
  const FIN = { ca: 'Fi!', es: '¡Fin!', en: 'The end!' };

  // Who is there: the part's own picture, or those of its strips, each once
  function cast(id, node, path) {
    const b = R.BOOKS[id][node], pics = b.pic ? [b.pic] : [...b.A, ...b.B].map((s) => s.pic), seen = new Set(), out = [];
    pics.join(' ').split(' ').forEach((t) => {
      const a = ART.actors(R.guest(id, path, t))[0];
      if (!a || seen.has(a.id)) return;
      seen.add(a.id);
      out.push(a);
    });
    return out.slice(0, 3);
  }
  const act = (a, i) => `<span class="act" style="--i:${i}"><span class="mv mv-${a.move || 'none'}"><span class="ld">${ART.actorHTML(a)}</span></span></span>`;
  function picture(story, node, path) {
    const l = ART.layers(R.BOOKS[story.id][node].place), who = cast(story.id, node, path);
    return `<div class="dio-back">${l.tall}</div><div class="dio-mid">${l.mid}</div><div class="dio-cast c${who.length}">${who.map(act).join('')}</div><div class="dio-front">${l.front}</div>`;
  }

  const move = (el, frames, ms, delay = 0) => (M.calm || !el ? null : el.animate(frames, { duration: ms, delay, easing: 'ease-in-out' }));
  const jump = (el, delay) => move(el, [{ transform: 'none' }, { transform: 'scale(1.12, .82)', offset: 0.15 }, { transform: 'translateY(-52%) scale(.95, 1.08) rotate(7deg)', offset: 0.5 }, { transform: 'scale(1.1, .86)', offset: 0.85 }, { transform: 'none' }], 660, delay);
  const bow = (el, delay) => move(el, [{ transform: 'none' }, { transform: 'translateY(-14%)', offset: 0.15 }, { transform: 'perspective(300px) rotateX(-48deg) scale(1.08, .86)', offset: 0.42 }, { transform: 'perspective(300px) rotateX(-48deg) scale(1.08, .86)', offset: 0.66 }, { transform: 'none' }], 1050, delay);
  function last(el, story, path) {
    const node = path[path.length - 1], place = R.BOOKS[story.id][node].place, l = ART.layers(place), who = cast(story.id, node, path), timers = [];
    el.innerHTML = `<div class="tilt"><div class="board"></div><div class="sc p-${place} first"><div class="floor" style="--ground:${ART.GROUND[place]}"></div><div class="leaf"><div class="leaf-in">${l.tall}</div><div class="leaf-rev"></div></div>
      <div class="lay top"><div class="sign"><b>${M.t(FIN)}</b></div></div><div class="lay mid">${l.mid}</div><div class="lay cast c${who.length}">${who.map(act).join('')}</div><div class="lay front">${l.front}</div></div></div>`;
    const size = () => {
      const w = Math.max(130, Math.min(el.clientWidth / 1.13, el.clientHeight / 1.02, 460)), ph = Math.max(0.56, Math.min(1, el.clientHeight / w - 0.4));
      el.style.setProperty('--w', `${w.toFixed(1)}px`); el.style.setProperty('--ph', ph.toFixed(3)); el.style.setProperty('--up', `${(0.35 * w).toFixed(1)}px`);
    };
    size();
    window.addEventListener('resize', size);
    const later = (f, ms) => timers.push(setTimeout(f, ms)), all = () => [...el.querySelectorAll('.act')], dance = () => all().forEach((a, i) => jump(a, i * 150));
    later(dance, 1100); later(() => all().forEach((a, i) => bow(a, i * 160)), 2700);
    const every = setInterval(() => { if (!document.hidden) { if (Math.random() < 0.5) dance(); else all().forEach((a, i) => bow(a, i * 160)); } }, 5200);
    el.onclick = (e) => { const a = e.target.closest('.act'); M.sounds[a ? 'giggle' : 'pop'](); if (a) jump(a, 0); else dance(); };
    return { stop() { timers.forEach(clearTimeout); clearInterval(every); window.removeEventListener('resize', size); el.onclick = null; }, render() { const b = el.querySelector('.sign b'); if (b) b.textContent = M.t(FIN); } };
  }
  return { picture, last };
})();
