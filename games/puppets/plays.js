// Folk-tale Play Engine: Casting («Qui fa de qui?») -> Rehearsal (Mellis rule + option 🔊 + word help)
// -> Perform & Record (marionettes + motion in ALL modes + twin turn callouts)
// -> Opening Night (lights down, 3 knocks, curtain, continuous no-cut film, role voices, below-stage Lab Audience, flowers, poster).
(function () {
  const M = window.Mellis;
  const PM = window.PuppetMarionette;
  const PA = window.PuppetPlayArt;
  const PD = window.PuppetPlaysData;
  const PLAYS_STORE = 'mellis.puppets.plays';
  const DB_NAME = 'mellis-puppets-recordings';
  const DB_STORE = 'shows';
  const MS_PER_WORD = 270;

  const L = (ca, es, en) => ({ ca, es, en });
  const PTEXT = {
    castTitle: L('Qui fa de qui?', '¿Quién hace de quién?', 'Who plays who?'),
    castSub: L('Toca un personatge i tria qui el fa!', '¡Toca un personaje y elige quién lo hace!', 'Tap a character and pick who plays it!'),
    castFolk: L('Del conte', 'Del cuento', 'Story'),
    castGo: L('🎬 Comença!', '🎬 ¡Empieza!', '🎬 Start!'),
    rehearseTag: L('🎬 Assaig', '🎬 Ensayo', '🎬 Rehearsal'),
    performTag: L('🎙️ Grava la funció!', '🎙️ ¡Graba la función!', '🎙️ Perform & record!'),
    openingTag: L('✨ NIT D’ESTRENA ✨', '✨ NOCHE DE ESTRENO ✨', '✨ OPENING NIGHT ✨'),
    chorus: L('🎵 Tornada! Digues-la ben fort!', '🎵 ¡Estribillo! ¡Dilo muy fuerte!', '🎵 Join in together!'),
    moveHint: L('Mou els titelles mentre parles!', '¡Mueve los títeres mientras hablas!', 'Move the puppets while you speak!'),
    recBtn: L('Grava i mou!', '¡Graba y mueve!', 'Record & move!'),
    recStop: L('Toca quan acabis', 'Toca al terminar', 'Tap when done'),
    recMore: L('Digues tota la frase!', '¡Di toda la frase!', 'Say the whole line!'),
    noMicBtn: L('Ja l’he dita! ➡️', '¡Ya la he dicho! ➡️', 'I\'ve said it! ➡️'),
    noMicNote: L('Sense micròfon: mou el titella i digues la frase en veu alta!', 'Sin micrófono: ¡mueve el títere y di la frase en voz alta!', 'No microphone: move the puppet and say the line aloud!'),
    usePuppetVoice: L('🔊 Que la digui el titella', '🔊 Que la diga el títere', '🔊 Let the puppet say it'),
    startOpening: L('🎬 A l’estrena!', '🎬 ¡Al estreno!', '🎬 Opening night!'),
    tapWord: L('Toca una paraula si no l’entens', 'Toca una palabra si no la entiendes', 'Tap a word if you need help'),
    helpOnNote: L('💡 Ajuda activa: toca qualsevol paraula!', '💡 Ayuda activa: ¡toca cualquier palabra!', '💡 Word help on: tap any word!'),
    knocks: L('Silenci… comença la funció!', '¡Silencio… empieza la función!', 'Hush… the show begins!'),
    bravo: L('Bravo! Quina estrena! 👏', '¡Bravo! ¡Qué estreno! 👏', 'Bravo! What an opening night! 👏'),
    posterSaved: L('Cartell penjat a la porta del teatre!', '¡Cartel colgado en la puerta del teatro!', 'Poster hung on the theatre door!'),
    rewatch: L('Torna a veure', 'Volver a ver', 'Watch again'),
    skip: L('Salta', 'Saltar', 'Skip'),
    turnOf: (name) => ({
      ca: `🎙️ Ara parla ${name}!`,
      es: `🎙️ ¡Ahora habla ${name}!`,
      en: `🎙️ ${name}'s turn!`,
    }),
  };

  const REACTIONS = {
    ooh:   { cls: 'gasp',   text: 'Oooh! 👀' },
    gasp:  { cls: 'gasp',   text: 'Ohhh! 😮' },
    laugh: { cls: 'giggle', text: 'Ha ha! 😂' },
    jump:  { cls: 'jump',   text: 'Whoa! 😲' },
    cheer: { cls: 'cheer',  text: 'Bravo! 🎉' },
    aww:   { cls: 'giggle', text: 'Aww! 💛' },
  };

  // ---------- Local IndexedDB storage for recorded shows (never leaves the phone) ----------
  function openDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  async function saveShowRecord(key, record) {
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(record, key);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); resolve(); };
      } catch (e) { db.close(); resolve(); }
    });
  }
  async function loadShowRecord(key) {
    const db = await openDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); resolve(null); };
      } catch (e) { db.close(); resolve(null); }
    });
  }
  async function deleteShowRecord(key) {
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(key);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); resolve(); };
      } catch (e) { db.close(); resolve(); }
    });
  }

  // ---------- Synthesized wooden knocks & warm applause ----------
  function playKnock() {
    if (M.isMuted && M.isMuted()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(68, ac.currentTime + 0.14);
      g.gain.setValueAtTime(0.45, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
      osc.connect(g).connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.18);
      setTimeout(() => ac.close(), 300);
    } catch (e) { /* ignore */ }
  }

  function playApplause() {
    if (M.isMuted && M.isMuted()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const len = Math.floor(ac.sampleRate * 1.6);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        const clap = Math.sin(i / 480) > 0.3 ? 1 : 0.45;
        data[i] = (Math.random() * 2 - 1) * env * clap * 0.22;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filt = ac.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1200;
      src.connect(filt).connect(ac.destination);
      src.start();
      setTimeout(() => ac.close(), 1800);
    } catch (e) { /* ignore */ }
  }

  // ---------- Whole-phrase & Word-tap gloss HTML + tooltip (D15 + E18) ----------
  function tappableHTML(text) {
    let s = String(text || '');
    const tokens = [];
    // 1. Match whole phrases first (e.g. "I'll huff and I'll puff")
    for (const [phrase, key] of (PD.PHRASE_GLOSS || [])) {
      const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      s = s.replace(re, (m) => {
        const idx = tokens.length;
        tokens.push(`<span class="en-w en-phrase" data-w="${key}" role="button" tabindex="0">${m}</span>`);
        return `@@PHRASE${idx}@@`;
      });
    }
    // 2. Match remaining individual vocabulary words
    s = s.replace(/@@PHRASE\d+@@|([A-Za-z][A-Za-z']*)/g, (full, word) => {
      if (!word) return full;
      const hit = PD.lookupWord(word);
      return hit ? `<span class="en-w" data-w="${hit.word}" role="button" tabindex="0">${word}</span>` : word;
    });
    // 3. Restore phrase tokens
    return s.replace(/@@PHRASE(\d+)@@/g, (_, i) => tokens[+i]);
  }

  let glossTimer = 0;
  function showWordGloss(targetEl) {
    const word = targetEl && targetEl.dataset && targetEl.dataset.w;
    if (!word) return false;
    const hit = PD.lookupWord(word);
    if (!hit) return false;
    let tip = document.getElementById('word-gloss');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'word-gloss';
      tip.className = 'word-gloss';
      document.body.appendChild(tip);
    }
    const lang = M.lang || 'ca';
    const meaning = lang === 'en' ? `${hit.icon} ${hit.word}` : `${hit.icon} ${hit.word} = <b>${hit[lang] || hit.ca}</b>`;
    tip.innerHTML = meaning;
    tip.hidden = false;
    const r = targetEl.getBoundingClientRect();
    const tipW = Math.min(window.innerWidth - 24, 240);
    const left = Math.max(12, Math.min(window.innerWidth - tipW - 12, r.left + r.width / 2 - tipW / 2));
    const top = r.top > 56 ? r.top - 44 : r.bottom + 8;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
    clearTimeout(glossTimer);
    glossTimer = setTimeout(() => { tip.hidden = true; }, 2400);
    M.speak(hit.word, 'en', { rate: 0.85 });   // the phone's voice, like the rest of the play
    return true;
  }

  document.addEventListener('click', (e) => {
    const w = e.target.closest('.en-w');
    if (w) {
      const inOpts = w.closest('#options, #play-options');
      if (inOpts) {
        // Inside Rehearsal options, only intercept when word-help mode is ON!
        const reh = document.getElementById('play-rehearse');
        if (!reh || !reh.classList.contains('help-on')) return;
      }
      e.stopPropagation();
      showWordGloss(w);
      return;
    }
    const tip = document.getElementById('word-gloss');
    if (tip) tip.hidden = true;
  });

  // ---------- Storage helpers (per-play AND per-puppet + backward-compatible legacy reads) ----------
  const playKey = (playId, profileId) => `${playId}::${profileId}`;

  function getSavedPlays() {
    return M.store.get(PLAYS_STORE, {});
  }

  function getPlayInfo(playId, profileId) {
    const all = getSavedPlays();
    if (profileId !== undefined && profileId !== null) {
      const exact = all[playKey(playId, profileId)];
      if (exact) return exact;
    }
    return all[playId] || null;
  }

  function getPlayEntries(playId, profilesList) {
    const all = getSavedPlays();
    const out = [];
    const seenIds = new Set();
    const prefix = playId + '::';
    for (const [k, v] of Object.entries(all)) {
      if (!v || typeof v !== 'object') continue;
      if (k.startsWith(prefix)) {
        const pid = k.slice(prefix.length);
        seenIds.add(pid);
        const prof = (profilesList || []).find((pr) => String(pr.id) === pid) || null;
        out.push({ key: k, profileId: pid, profile: prof, info: v });
      }
    }
    // Backward compatibility: include legacy plays[playId] if not already matched
    if (all[playId] && typeof all[playId] === 'object') {
      const leg = all[playId];
      const matchProf = (profilesList || []).find((pr) => pr.me && pr.me.name === leg.starName) || (profilesList || [])[0] || null;
      const pid = matchProf ? String(matchProf.id) : 'legacy';
      if (!seenIds.has(pid)) {
        out.push({ key: playId, profileId: pid, profile: matchProf, info: leg });
      }
    }
    return out;
  }

  // ---------- Play Controller ----------
  function createController(api) {
    // api: { showScreen, getProfile, getProfiles, onExitToLobby, onSaveProfile }
    const $ = (id) => document.getElementById(id);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const plain = (s) => String(s || '').replace(/<[^>]+>/g, '');

    let play = null;
    let lineIdx = 0;
    let busy = false;
    let rehStage = null;
    let perfStage = null;
    let openStage = null;
    let currentOpts = [];
    let playRound = null;
    let playStars = 3;
    let helpMode = false;

    // Casting map: roleId -> 'folk' | profileId (string)
    let castMap = {};

    // Performance recording state (A1: bound strictly to takesKey = playId::profileId)
    let perfIdx = 0;
    let takes = []; // [{ blob, url, motion }]
    let takesKey = '';
    let micMode = 'unknown';
    let stream = null, actx = null, analyser = null, recorder = null, live = false, raf = 0, meterProgress = () => 0;
    let openingAbort = false;
    let flapTimer = 0;

    function allProfiles() {
      return (api.getProfiles && api.getProfiles()) || [api.getProfile()].filter(Boolean);
    }

    function profileForRole(roleId) {
      const assigned = castMap[roleId];
      if (assigned === 'folk') return null;
      if (assigned) {
        const found = allProfiles().find((pr) => String(pr.id) === String(assigned));
        if (found) return found;
      }
      // Item 3: Never put the same twin on stage twice! If 'player' is an uncast free role,
      // pick a saved puppet NOT already assigned in castMap, or fall back to the friendly folk helper!
      if (roleId === 'player') {
        const usedIds = new Set(Object.values(castMap).filter((v) => v && v !== 'folk').map(String));
        const freeTwin = allProfiles().find((pr) => !usedIds.has(String(pr.id)));
        return freeTwin || null;
      }
      return null;
    }

    function clearTakes() {
      takes.forEach((t) => t && t.url && URL.revokeObjectURL(t.url));
      takes = [];
      takesKey = '';
    }

    function savePlayProgress(playId, profile, stars, hasRecording) {
      const all = getSavedPlays();
      const pid = String(profile && profile.id !== undefined ? profile.id : 'default');
      const k = playKey(playId, pid);
      const prev = all[k] || all[playId] || {};
      all[k] = {
        playId,
        profileId: pid,
        stars: Math.max(prev.stars || 0, stars),
        played: (prev.played || 0) + 1,
        starName: (profile && profile.me && profile.me.name) || prev.starName || '',
        hasRec: hasRecording || !!prev.hasRec,
        castMap: { ...castMap },
      };
      M.store.set(PLAYS_STORE, all);
      return all[k];
    }

    function stopTalk() {
      clearInterval(flapTimer);
      M.hush();
    }

    // A5: Narrator speaks without moving any puppet's jaw!
    function speakNarrator(text, then) {
      stopTalk();
      M.speak(plain(text), 'en', {
        rate: 0.90,
        pitch: 1.06,
        onend: () => { if (then) then(); },
      });
    }

    // C11: Character speaks with their own role voice (pitch & rate) AND jaw movement!
    function speakOnStage(stage, actorId, text, then) {
      stopTalk();
      const voice = (PD.ROLE_VOICE && PD.ROLE_VOICE[actorId]) || { pitch: 1.12, rate: 0.90 };
      M.speak(plain(text), 'en', {
        pitch: voice.pitch,
        rate: voice.rate,
        onstart: () => {
          flapTimer = setInterval(() => {
            if (stage) stage.setJaw(actorId, Math.random() < 0.25 ? 0 : 0.4 + Math.random() * 0.6);
          }, 115);
        },
        onend: () => {
          clearInterval(flapTimer);
          if (stage) stage.setJaw(actorId, 0);
          if (then) then();
        },
      });
    }

    function actorScale(id, castLen) {
      const crowd = castLen >= 5 ? 0.86 : castLen === 4 ? 0.92 : 1;
      const base = id === 'mouse' ? 0.74 : id === 'babyBear' ? 0.82 : id === 'papaBear' ? 1.08 : 1;
      return +(base * crowd).toFixed(2);
    }

    function setStageProp(stage, propState) {
      if (!stage) return;
      const layers = PA.propLayers(propState || '');
      stage.setProps(layers.back, layers.front);
    }

    // B8 & Item 2 & Item 3: Continuous stage casting, sliding journey backdrops, and zero duplicate twins!
    function syncCast(stage, sceneData, propState, { reset = false } = {}) {
      if (!stage || !sceneData) return;
      const wantBg = sceneData.backdrop || play.backdrop;
      if (reset) {
        stage.clearActors();
        stage.setBackdrop(PA.backdropSVG(wantBg), { slide: false });
        stage._bg = wantBg;
      } else if (stage._bg !== wantBg) {
        stage.setBackdrop(PA.backdropSVG(wantBg), { slide: true });
        stage._bg = wantBg;
      }
      setStageProp(stage, propState !== undefined ? propState : sceneData.prop);

      const wanted = new Set(sceneData.cast.map((c) => c.id));
      for (const [id, a] of stage.actors.entries()) {
        if (!wanted.has(id) && !a.exiting) {
          stage.exitActor(id, a.x < 0.5 ? 'left' : 'right');
        }
      }
      const usedProfilesInScene = new Set();
      for (const c of sceneData.cast) {
        const sc = actorScale(c.id, sceneData.cast.length);
        const existing = stage.actors.get(c.id);
        let prof = profileForRole(c.id);
        if (prof) {
          const pid = String(prof.id);
          if (usedProfilesInScene.has(pid)) prof = null;
          else usedProfilesInScene.add(pid);
        }
        if (existing && !existing.exiting) {
          stage.setChoreo(c.id, null);
          stage.walkTo(c.id, c.x, { y: c.y || 0.88, scale: sc });
        } else {
          const enterFrom = reset ? c.x : (c.x < 0.5 ? -0.12 : 1.12);
          stage.addActor({
            id: c.id,
            svg: PA.castSVG(c.id, prof),
            x: enterFrom,
            tx: c.x,
            y: c.y || 0.88,
            scale: sc,
            label: prof && prof.me && prof.me.name ? prof.me.name : '',
          });
        }
      }
      if (sceneData.poseMap) {
        for (const [id, pose] of Object.entries(sceneData.poseMap)) {
          stage.setChoreo(id, pose);
        }
      }
    }

    function applyLineChoreo(stage, sc, phase) {
      if (!stage || !sc) return;
      if (phase === 'start') {
        if (sc.choreoAll) {
          for (const c of sc.cast) stage.setChoreo(c.id, sc.choreoAll);
        } else if (sc.choreo) {
          stage.setChoreo(sc.speaker, sc.choreo);
        }
        if (sc.poseMap) {
          for (const [id, pose] of Object.entries(sc.poseMap)) stage.setChoreo(id, pose);
        }
      } else if (phase === 'after') {
        if (sc.afterChoreoAll) {
          for (const c of sc.cast) stage.setChoreo(c.id, sc.afterChoreoAll);
        } else if (sc.afterChoreo) {
          const targetId = sc.afterChoreo === 'leap' && sc.cast.some((c) => c.id === 'gingerbread') ? 'gingerbread' : sc.speaker;
          stage.setChoreo(targetId, sc.afterChoreo);
        }
      }
    }

    // ========== 0. CASTING SCREEN: «Qui fa de qui?» (C10) ==========
    function initDefaultCast() {
      castMap = {};
      const me = api.getProfile();
      const profs = allProfiles();
      const sister = profs.find((pr) => me && String(pr.id) !== String(me.id)) || null;
      const roles = (play && play.castableRoles) || ['player'];
      roles.forEach((roleId, i) => {
        if (i === 0 && me) castMap[roleId] = String(me.id);
        else if (i === 1 && sister) castMap[roleId] = String(sister.id);
        else castMap[roleId] = 'folk';
      });
    }

    function startPlay(playId, { skipCast = false } = {}) {
      play = PD.PLAYS.find((p) => p.id === playId) || PD.PLAYS[0];
      initDefaultCast();
      if (skipCast) { beginRehearsal(); return; }
      api.showScreen('play-cast');
      renderCastScreen();
    }

    function renderCastScreen(twirlRole) {
      if (!play) return;
      $('play-cast-title').textContent = `${play.icon} ${M.t(PTEXT.castTitle)}`;
      $('play-cast-sub').textContent = M.t(PTEXT.castSub);
      $('play-cast-go').textContent = M.t(PTEXT.castGo);
      const roles = play.castableRoles || ['player'];
      $('play-cast-grid').innerHTML = roles.map((roleId) => {
        const assigned = castMap[roleId] || 'folk';
        const prof = assigned === 'folk' ? null : allProfiles().find((pr) => String(pr.id) === String(assigned));
        const roleLabel = (PD.ROLE_LABELS && PD.ROLE_LABELS[roleId]) ? M.t(PD.ROLE_LABELS[roleId]) : roleId;
        const who = prof ? `⭐ ${prof.me.name || '?'}` : `🎭 ${M.t(PTEXT.castFolk)}`;
        const twirl = twirlRole === roleId ? ' cast-twirl' : '';
        return `<button class="cast-card${prof ? ' is-star' : ''}" data-role="${roleId}">
          <span class="cast-role">${roleLabel}</span>
          <div class="cast-puppet${twirl}">${PA.castSVG(roleId, prof)}</div>
          <span class="cast-who">${who}</span>
        </button>`;
      }).join('');
    }

    $('play-cast-grid').addEventListener('click', (e) => {
      const card = e.target.closest('.cast-card');
      if (!card || !play) return;
      M.sounds.pop();
      const roleId = card.dataset.role;
      const profs = allProfiles();
      const choices = [...profs.map((pr) => String(pr.id)), 'folk'];
      const cur = castMap[roleId] || 'folk';
      const next = choices[(choices.indexOf(cur) + 1) % choices.length];
      castMap[roleId] = next;
      renderCastScreen(roleId);
    });

    $('play-cast-go').addEventListener('click', () => {
      M.sounds.pop();
      beginRehearsal();
    });

    // ========== 1. REHEARSAL (Mellis rule + 🔊 listen + 💡 word help + hard decoys) ==========
    function beginRehearsal() {
      lineIdx = 0;
      busy = false;
      helpMode = false;
      clearTakes();
      api.showScreen('play-rehearse');
      $('play-rehearse').classList.remove('help-on');
      $('play-help-toggle').classList.remove('on');
      $('play-reh-tag').textContent = `${M.t(PTEXT.rehearseTag)} · ${play.icon} ${M.t(play.title)}`;

      if (!playRound) {
        playRound = M.round({ heartsEl: $('play-hearts'), onOut: () => beginRehearsal() });
      }
      playRound.start();

      if (rehStage) rehStage.destroy();
      rehStage = PM.createStage($('play-reh-stage'), { interactive: true });
      renderRehearseScene(true);
    }

    function renderRehearseScene(isFirst) {
      const sc = play.lines[lineIdx];
      busy = false;
      $('play-dots').innerHTML = play.lines.map((_, i) => `<span class="${i < lineIdx ? 'done' : i === lineIdx ? 'now' : ''}"></span>`).join('');
      syncCast(rehStage, sc, sc.prop, { reset: !!isFirst });
      $('play-prompt').innerHTML = tappableHTML(sc.prompt);
      $('play-help-hint').textContent = helpMode ? M.t(PTEXT.helpOnNote) : M.t(PTEXT.tapWord);

      // D14: Absurd decoys on 1st performance of this play; story-coherent hard decoys from 2nd on!
      const p = api.getProfile();
      const prev = getPlayInfo(play.id, p && p.id);
      const useHard = !!(prev && (prev.played || 0) >= 1 && sc.decoysHard && sc.decoysHard.length >= 2);
      const decoys = useHard ? sc.decoysHard : sc.decoys;
      currentOpts = M.shuffle([sc.line, ...decoys]);

      // D15: Every option gets a small 🔊 read-aloud button + tappable gloss words!
      $('play-options').innerHTML = currentOpts.map((txt, idx) =>
        `<div class="play-opt-row">
          <button class="opt play-opt" data-idx="${idx}">${tappableHTML(txt)}</button>
          <button class="opt-say" data-say-idx="${idx}" aria-label="listen">🔊</button>
        </div>`
      ).join('');
      // A5: Narrator reads the prompt — NO puppet mouth movement!
      setTimeout(() => speakNarrator(sc.prompt), 220);
    }

    $('play-say').addEventListener('click', () => {
      if (!play || !rehStage) return;
      M.sounds.pop();
      const sc = play.lines[lineIdx];
      speakNarrator(sc.prompt);
    });

    $('play-help-toggle').addEventListener('click', () => {
      M.sounds.pop();
      helpMode = !helpMode;
      $('play-rehearse').classList.toggle('help-on', helpMode);
      $('play-help-toggle').classList.toggle('on', helpMode);
      $('play-help-hint').textContent = helpMode ? M.t(PTEXT.helpOnNote) : M.t(PTEXT.tapWord);
    });

    $('play-options').addEventListener('click', (e) => {
      // D15: Small 🔊 button reads only that option without submitting!
      const sayBtn = e.target.closest('.opt-say');
      if (sayBtn) {
        e.stopPropagation();
        M.sounds.pop();
        const txt = currentOpts[+sayBtn.dataset.sayIdx];
        if (txt) M.speak(plain(txt), 'en', { rate: 0.88, pitch: 1.08 });
        return;
      }
      // D15: In word-help mode, tapping any underlined word inside an option shows its gloss without submitting!
      const glossWord = helpMode && e.target.closest('.en-w');
      if (glossWord) {
        e.stopPropagation();
        showWordGloss(glossWord);
        return;
      }
      const btn = e.target.closest('.play-opt');
      if (!btn || busy || (playRound && playRound.busy) || btn.classList.contains('used')) return;
      const sc = play.lines[lineIdx];
      const chosen = currentOpts[+btn.dataset.idx];
      if (chosen !== sc.line) {
        btn.classList.add('used');
        busy = true;
        playRound.wrong('play-' + lineIdx).then(({ reveal }) => {
          if (!reveal) { busy = false; return; }
          rehearseRight(true);
        });
        return;
      }
      busy = true;
      rehearseRight(false);
    });

    function rehearseRight(revealed) {
      const sc = play.lines[lineIdx];
      const rightIdx = currentOpts.indexOf(sc.line);
      const btn = $('play-options').querySelector(`[data-idx="${rightIdx}"]`);
      if (btn) btn.classList.add('reveal');
      if (!revealed) M.sounds.match();
      setStageProp(rehStage, sc.afterProp);
      applyLineChoreo(rehStage, sc, 'start');
      setTimeout(() => applyLineChoreo(rehStage, sc, 'after'), 360);
      if (sc.afterProp === 'turnip-pop' || (sc.afterProp && sc.afterProp.includes('blown'))) {
        rehStage.spawnBurst('💥', 56, 40);
      } else {
        rehStage.spawnBurst('✨', 50, 35);
      }
      speakOnStage(rehStage, sc.speaker, sc.line, () => {
        setTimeout(() => {
          lineIdx++;
          if (lineIdx < play.lines.length) renderRehearseScene(false);
          else {
            playStars = playRound.stars();
            startPerform();
          }
        }, 420);
      });
    }

    // ========== 2. PERFORM & RECORD (motion captured in ALL 3 modes!) ==========
    function startPerform() {
      stopTalk();
      if (rehStage) { rehStage.destroy(); rehStage = null; }
      const p = api.getProfile();
      perfIdx = 0;
      clearTakes();
      takes = play.lines.map(() => null);
      takesKey = playKey(play.id, p && p.id !== undefined ? p.id : 'default');
      api.showScreen('play-perform');
      $('play-perf-tag').textContent = `${M.t(PTEXT.performTag)} · ${play.icon}`;
      if (perfStage) perfStage.destroy();
      perfStage = PM.createStage($('play-perf-stage'), { interactive: true });
      renderPerformLine(true);
    }

    function countCastTwins() {
      const ids = new Set(Object.values(castMap).filter((v) => v && v !== 'folk'));
      return ids.size;
    }

    function renderPerformLine(isFirst) {
      const done = perfIdx >= play.lines.length;
      $('play-perf-dots').innerHTML = play.lines.map((_, i) => `<span class="${i < perfIdx ? 'done' : i === perfIdx ? 'now' : ''}"></span>`).join('');
      if (done) {
        if (perfStage) perfStage.stopRecording();
        $('play-perf-turn').hidden = true;
        $('play-perf-chorus').hidden = true;
        $('play-perf-line').textContent = '🎬 ✨ 🎭';
        $('play-perf-sub').textContent = '';
        $('play-mic-panel').hidden = true;
        $('play-start-opening').hidden = false;
        $('play-start-opening').textContent = M.t(PTEXT.startOpening);
        return;
      }
      const sc = play.lines[perfIdx];
      syncCast(perfStage, sc, sc.prop, { reset: !!isFirst });
      // A3: Always start motion recording immediately when the line appears so finger moves are kept in ALL modes!
      perfStage.startRecording();

      // C10: When two saved puppets share the cast, tell them whose turn it is!
      const speakerProf = profileForRole(sc.speaker);
      const showTurn = countCastTwins() >= 2 && speakerProf && speakerProf.me && speakerProf.me.name;
      $('play-perf-turn').hidden = !showTurn;
      if (showTurn) $('play-perf-turn').textContent = M.t(PTEXT.turnOf(speakerProf.me.name));

      $('play-perf-chorus').hidden = !sc.chorus;
      $('play-perf-chorus').textContent = M.t(PTEXT.chorus);
      $('play-perf-line').innerHTML = tappableHTML(sc.line);
      $('play-perf-sub').textContent = `${perfIdx + 1} / ${play.lines.length} · ${M.t(PTEXT.moveHint)}`;
      $('play-mic-panel').hidden = false;
      $('play-start-opening').hidden = true;
      $('play-use-puppet').textContent = M.t(PTEXT.usePuppetVoice);
      if (!live) {
        $('play-mic-label').textContent = M.t(micMode === 'none' ? PTEXT.noMicBtn : PTEXT.recBtn);
        $('play-meter').hidden = true;
        $('play-meter-fill').style.width = '0%';
      }
      $('play-mic-note').textContent = M.t(PTEXT.noMicNote);
      $('play-mic-note').hidden = micMode !== 'none';
      $('play-use-puppet').hidden = micMode === 'none';
    }

    function captureMotion() {
      if (!perfStage) return [];
      const rec = perfStage.stopRecording();
      return (rec && rec.touched && rec.frames && rec.frames.length > 2) ? rec.frames : [];
    }

    $('play-perf-say').addEventListener('click', () => {
      if (!play || live || perfIdx >= play.lines.length) return;
      M.sounds.pop();
      const sc = play.lines[perfIdx];
      speakOnStage(perfStage, sc.speaker, sc.line);
    });

    $('play-use-puppet').addEventListener('click', () => {
      if (!play || perfIdx >= play.lines.length) return;
      if (live) stopListening(false);
      M.sounds.pop();
      // A3: Save her finger movement even when using the puppet's voice!
      const motion = captureMotion();
      takes[perfIdx] = { blob: null, url: null, motion };
      perfIdx++;
      renderPerformLine(false);
    });

    async function ensureMic() {
      if (stream) return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
        const AC = window.AudioContext || window.webkitAudioContext;
        actx = new AC();
        if (actx.state === 'suspended') await actx.resume();
        analyser = actx.createAnalyser();
        analyser.fftSize = 1024;
        actx.createMediaStreamSource(stream).connect(analyser);
        return true;
      } catch (e) { return false; }
    }
    function releaseMic() {
      stopListening(false);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (actx) { try { actx.close(); } catch (e) { /* ignore */ } }
      stream = actx = analyser = null;
    }
    const countWords = (s) => plain(s).split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

    async function startListening() {
      if (!(await ensureMic())) { micMode = 'none'; renderPerformLine(false); return; }
      micMode = 'ok';
      live = true;
      const at = perfIdx;
      const sc = play.lines[at];
      const needed = Math.max(1500, countWords(sc.line) * MS_PER_WORD);
      if (perfStage && !perfStage.userTouched) perfStage.startRecording();
      let parts = [];
      let recObj = null;
      if (window.MediaRecorder) {
        try {
          recObj = recorder = new MediaRecorder(stream);
          recObj.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
          recObj.onstop = () => {
            if (!parts.length) return;
            const blob = new Blob(parts, { type: recObj.mimeType || parts[0].type || 'audio/webm' });
            const prev = takes[at] || { motion: [] };
            takes[at] = { blob, url: URL.createObjectURL(blob), motion: prev.motion || [] };
          };
          recObj.start();
        } catch (e) { recorder = null; }
      }
      $('play-mic').classList.add('live');
      $('play-mic-label').textContent = M.t(PTEXT.recStop);
      $('play-meter').hidden = false;
      $('play-mic-note').hidden = true;

      const buf = new Float32Array(analyser.fftSize);
      const t0 = performance.now();
      let last = t0, floor = Infinity, threshold = 0.018, voiced = 0, lastVoice = 0, fullAt = 0;
      (function tick(now) {
        if (!live) return;
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        const dt = now - last; last = now;
        if (rms < floor) { floor = rms; threshold = Math.min(0.055, Math.max(0.01, floor * 2.8 + 0.007)); }
        if (rms > threshold) lastVoice = now;
        if (now - lastVoice < 220) voiced += dt;
        const talkNow = now - lastVoice < 120 ? Math.min(1, rms * 8) : 0;
        if (perfStage) perfStage.setJaw(sc.speaker, talkNow);
        const progress = Math.min(1, voiced / needed);
        $('play-meter-fill').style.width = (progress * 100).toFixed(1) + '%';
        if (progress >= 1 && !fullAt) fullAt = now;
        if (fullAt && (now - lastVoice > 850 || now - fullAt > 4500)) { stopListening(true); return; }
        if (now - t0 > 90000) { stopListening(false); return; }
        raf = requestAnimationFrame(tick);
      })(t0);
      meterProgress = () => voiced / needed;
    }

    function stopListening(done) {
      if (!live) return;
      live = false;
      cancelAnimationFrame(raf);
      const at = perfIdx;
      const motion = done ? captureMotion() : [];
      if (perfStage && play && play.lines[at]) perfStage.setJaw(play.lines[at].speaker, 0);
      if (done) {
        const prev = takes[at] || {};
        takes[at] = { blob: prev.blob || null, url: prev.url || null, motion };
      }
      if (recorder && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (e) { /* ignore */ }
      }
      recorder = null;
      $('play-mic').classList.remove('live');
      if (done) {
        M.sounds.match();
        perfIdx++;
        setTimeout(() => renderPerformLine(false), 260);
      } else {
        renderPerformLine(false);
      }
    }

    $('play-mic').addEventListener('click', () => {
      if (!play || perfIdx >= play.lines.length) return;
      if (micMode === 'none') {
        M.sounds.match();
        // A3: Save her finger movement in no-mic mode too!
        const motion = captureMotion();
        takes[perfIdx] = { blob: null, url: null, motion };
        perfIdx++;
        renderPerformLine(false);
        return;
      }
      if (!live) { M.sounds.pop(); startListening(); return; }
      if (meterProgress() >= 0.6) { stopListening(true); return; }
      stopListening(false);
      M.sounds.miss();
      $('play-mic-note').textContent = M.t(PTEXT.recMore);
      $('play-mic-note').hidden = false;
    });

    $('play-start-opening').addEventListener('click', () => {
      M.sounds.pop();
      startOpeningNight({ isReplay: false });
    });

    // ========== 3. OPENING NIGHT FILM (Continuous stage, role voices, below-stage Lab Audience!) ==========
    function playBlobWithLips(ctx, url, stage, actorId) {
      return new Promise((resolve) => {
        const audio = new Audio(url);
        audio.preservesPitch = false;
        audio.webkitPreservesPitch = false;
        audio.mozPreservesPitch = false;
        // C11: Role voice pitch/speed!
        const voice = (PD.ROLE_VOICE && PD.ROLE_VOICE[actorId]) || { recRate: 1.12 };
        audio.playbackRate = voice.recRate;
        let raf2 = 0;
        let done = false;
        const finishPlay = () => {
          if (done) return;
          done = true;
          cancelAnimationFrame(raf2);
          if (stage) stage.setJaw(actorId, 0);
          resolve();
        };
        try {
          const src = ctx.createMediaElementSource(audio);
          const an = ctx.createAnalyser();
          an.fftSize = 512;
          src.connect(an);
          an.connect(ctx.destination);
          const buf = new Float32Array(an.fftSize);
          const loop = () => {
            if (done || openingAbort) { audio.pause(); finishPlay(); return; }
            an.getFloatTimeDomainData(buf);
            let s = 0;
            for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
            const v = Math.min(1, Math.sqrt(s / buf.length) * 9.5);
            if (stage) stage.setJaw(actorId, v);
            raf2 = requestAnimationFrame(loop);
          };
          audio.onended = finishPlay;
          audio.onerror = finishPlay;
          audio.play().then(loop).catch(finishPlay);
        } catch (e) { finishPlay(); }
      });
    }

    function triggerAudience(audEl, pitEl, reactionKey) {
      const r = REACTIONS[reactionKey];
      if (!r || !audEl) return;
      audEl.classList.remove('giggle', 'gasp', 'jump', 'cheer');
      void audEl.offsetWidth;
      audEl.classList.add(r.cls);
      spawnLaugh(pitEl, r.text);
      if (r.cls !== 'cheer') setTimeout(() => audEl.classList.remove(r.cls), 850);
    }

    async function startOpeningNight({ isReplay = false, playId = null, profileId = null } = {}) {
      releaseMic();
      if (perfStage) { perfStage.destroy(); perfStage = null; }
      if (playId) {
        play = PD.PLAYS.find((p) => p.id === playId) || play;
      }
      if (!play) return;

      const curProf = api.getProfile();
      const targetPid = profileId !== null && profileId !== undefined
        ? String(profileId)
        : String(curProf && curProf.id !== undefined ? curProf.id : 'default');
      const wantKey = playKey(play.id, targetPid);

      // A1 & A2: Always match takes to the exact (playId, profileId)! Never bleed play A's recording into play B!
      if (isReplay) {
        if (takesKey !== wantKey || !takes.length) {
          clearTakes();
          let saved = await loadShowRecord(wantKey);
          if (!saved) {
            const legacy = await loadShowRecord(play.id);
            if (legacy && (!legacy.profileId || String(legacy.profileId) === targetPid)) saved = legacy;
          }
          if (saved && Array.isArray(saved.lines)) {
            takes = saved.lines.map((item) => ({
              blob: item && item.blob ? item.blob : null,
              url: item && item.blob ? URL.createObjectURL(item.blob) : null,
              motion: (item && item.motion) || [],
            }));
            if (saved.castMap) castMap = { ...saved.castMap };
            else initDefaultCast();
          } else {
            takes = play.lines.map(() => null);
            const info = getPlayInfo(play.id, targetPid);
            if (info && info.castMap) castMap = { ...info.castMap };
            else initDefaultCast();
          }
          takesKey = wantKey;
        }
      } else {
        takesKey = wantKey;
        const hasAudio = takes.some((t) => t && t.blob);
        const hasMotion = takes.some((t) => t && t.motion && t.motion.length > 2);
        if (hasAudio || hasMotion) {
          saveShowRecord(wantKey, {
            playId: play.id,
            profileId: targetPid,
            castMap: { ...castMap },
            savedAt: Date.now(),
            lines: takes.map((t) => ({ blob: (t && t.blob) || null, motion: (t && t.motion) || [] })),
          });
        }
      }

      openingAbort = false;
      api.showScreen('opening-night');
      const wrap = $('opening-curtains');
      const pitEl = $('opening-pit');
      const audEl = $('opening-audience');
      const knocksEl = $('opening-knocks');
      const lineEl = $('opening-line');
      $('opening-tag').textContent = M.t(PTEXT.openingTag);
      $('opening-skip').textContent = '⏩ ' + M.t(PTEXT.skip);
      audEl.innerHTML = PA.audienceSVG();
      audEl.classList.remove('cheer', 'giggle', 'gasp', 'jump');
      wrap.classList.add('lights-down', 'closed');
      lineEl.textContent = M.t(PTEXT.knocks);

      if (openStage) openStage.destroy();
      openStage = PM.createStage($('opening-stage'), { interactive: false });
      syncCast(openStage, play.lines[0], play.lines[0].prop, { reset: true });

      // 1. Lights down + Three theatrical knocks (Toc! Toc! Toc!)
      knocksEl.hidden = false;
      for (let k = 1; k <= 3; k++) {
        if (openingAbort) break;
        knocksEl.innerHTML = `<span class="knock-ring">${'✊ '.repeat(k).trim()}</span>`;
        playKnock();
        await wait(M.calm ? 220 : 520);
      }
      knocksEl.hidden = true;
      if (openingAbort) { finishOpening(isReplay, targetPid); return; }

      // 2. Curtain opens & spotlights come up!
      wrap.classList.remove('closed');
      await wait(M.calm ? 180 : 620);
      wrap.classList.remove('lights-down');

      // 3. Play every line as ONE continuous play (no hard cuts!)
      const AC = window.AudioContext || window.webkitAudioContext;
      let audioCtx = null;
      try {
        audioCtx = new AC();
        if (audioCtx.state === 'suspended') await audioCtx.resume();
      } catch (e) { audioCtx = null; }

      for (let i = 0; i < play.lines.length; i++) {
        if (openingAbort) break;
        const sc = play.lines[i];
        const take = takes[i];
        if (i > 0) syncCast(openStage, sc, sc.prop, { reset: false });
        lineEl.textContent = sc.line;

        const hasMotion = take && take.motion && take.motion.length > 2;
        if (hasMotion) openStage.startPlayback(take.motion);
        else applyLineChoreo(openStage, sc, 'start');

        // Trigger the dramatic prop change & after-choreography halfway through the line!
        const propTimer = setTimeout(() => {
          if (!openingAbort && openStage) {
            setStageProp(openStage, sc.afterProp);
            if (!hasMotion) applyLineChoreo(openStage, sc, 'after');
            if (sc.afterProp === 'turnip-pop' || (sc.afterProp && sc.afterProp.includes('blown'))) {
              openStage.spawnBurst('💥', 56, 40);
            }
          }
        }, 620);

        if (take && take.url && audioCtx) {
          await playBlobWithLips(audioCtx, take.url, openStage, sc.speaker);
        } else {
          await new Promise((r) => speakOnStage(openStage, sc.speaker, sc.line, r));
        }
        clearTimeout(propTimer);
        if (openStage) {
          openStage.stopPlayback();
          setStageProp(openStage, sc.afterProp);
          if (!hasMotion) applyLineChoreo(openStage, sc, 'after');
        }
        if (openingAbort) break;

        // B9: Contextual audience reactions (never by counting lines!)
        if (sc.reaction) triggerAudience(audEl, pitEl, sc.reaction);
        await wait(M.calm ? 160 : 420);
      }

      if (audioCtx) { try { audioCtx.close(); } catch (e) { /* ignore */ } }
      if (openingAbort) { finishOpening(isReplay, targetPid); return; }

      // 4. Curtain call: Bows + Audience cheers + Flowers rain!
      lineEl.textContent = '👏👏👏';
      for (const id of openStage.actors.keys()) {
        openStage.setChoreo(id, null);
        openStage.triggerBow(id, true);
      }
      triggerAudience(audEl, pitEl, 'cheer');
      throwOpeningFlowers(wrap);
      playApplause();
      M.sounds.win();
      M.confetti();
      await wait(M.calm ? 600 : 2200);
      finishOpening(isReplay, targetPid);
    }

    function spawnLaugh(container, text) {
      if (!container) return;
      const b = document.createElement('span');
      b.className = 'aud-laugh';
      b.textContent = text;
      b.style.left = (22 + Math.random() * 56).toFixed(0) + '%';
      container.appendChild(b);
      setTimeout(() => b.remove(), 1200);
    }

    function throwOpeningFlowers(stageEl) {
      const flowers = ['🌹', '💐', '🌸', '🌼', '🌷', '⭐'];
      for (let i = 0; i < 12; i++) {
        const f = document.createElement('span');
        f.className = 'flower';
        f.textContent = M.pick(flowers);
        f.style.left = (8 + Math.random() * 84).toFixed(1) + '%';
        f.style.animationDelay = (Math.random() * 0.7).toFixed(2) + 's';
        stageEl.appendChild(f);
        setTimeout(() => f.remove(), 3000);
      }
    }

    function finishOpening(isReplay, targetPid) {
      stopTalk();
      if (openStage) { openStage.destroy(); openStage = null; }
      const p = allProfiles().find((pr) => String(pr.id) === String(targetPid)) || api.getProfile();
      const hasRec = takes.some((t) => t && t.blob);
      let info = getPlayInfo(play.id, p && p.id) || { stars: playStars, starName: p && p.me && p.me.name };
      if (!isReplay) {
        info = savePlayProgress(play.id, p, playStars, hasRec);
        M.world.win('puppets', playStars);         // the prize of the island is saved before anything moves
        if (playStars === 3 && p) {
          p.stickers = (p.stickers || 0) + 1;
          api.onSaveProfile(p);
        }
      }
      const leadProf = profileForRole(play.posterCast[0]);
      const coProf = profileForRole(play.posterCast[1]);
      $('poster-win-title').textContent = M.t(PTEXT.bravo);
      $('poster-win-stars').innerHTML = M.starsHTML(isReplay ? (info.stars || 3) : playStars);
      $('poster-win-frame').innerHTML = PA.posterHTML(play, info, leadProf, coProf);
      $('poster-win-note').textContent = '🚪 ' + M.t(PTEXT.posterSaved);
      $('poster-gift').hidden = isReplay;          // watching the film again brings nothing new
      if (!isReplay) M.world.gift($('poster-gift'), 'puppets');
      $('poster-win').hidden = false;
    }

    $('opening-skip').addEventListener('click', () => {
      openingAbort = true;
      stopTalk();
    });

    $('poster-rewatch').addEventListener('click', () => {
      M.sounds.pop();
      $('poster-win').hidden = true;
      startOpeningNight({ isReplay: true });
    });
    $('poster-again').addEventListener('click', () => {
      M.sounds.pop();
      $('poster-win').hidden = true;
      startPlay(play.id);
    });
    $('poster-lobby').addEventListener('click', () => {
      M.sounds.pop();
      $('poster-win').hidden = true;
      api.onExitToLobby();
    });

    function cleanup() {
      openingAbort = true;
      stopTalk();
      releaseMic();
      if (rehStage) { rehStage.destroy(); rehStage = null; }
      if (perfStage) { perfStage.destroy(); perfStage = null; }
      if (openStage) { openStage.destroy(); openStage = null; }
      $('poster-win').hidden = true;
    }

    // Test hooks for Playwright automation
    window.__playState = () => ({
      playId: play && play.id,
      lineIdx,
      perfIdx,
      busy,
      currentLine: play && play.lines[lineIdx] ? play.lines[lineIdx].line : null,
      opts: currentOpts,
      micMode,
      takesKey,
      takesSummary: takes.map((t) => ({ hasBlob: !!(t && t.blob), motionLen: t && t.motion ? t.motion.length : 0 })),
      castMap: { ...castMap },
    });
    window.__jumpToPerform = () => { if (play) { playStars = 3; startPerform(); } };
    window.__jumpToOpening = () => { if (play) { playStars = 3; startOpeningNight({ isReplay: false }); } };

    return {
      startPlay,
      rewatchPlay: (playId, profileId) => startOpeningNight({ isReplay: true, playId, profileId }),
      getSavedPlays,
      getPlayEntries,
      getPlayInfo,
      tappableHTML,
      cleanup,
      refreshLang() {
        if (!play) return;
        if (!$('play-cast').hidden) renderCastScreen();
        if (!$('play-rehearse').hidden) {
          $('play-reh-tag').textContent = `${M.t(PTEXT.rehearseTag)} · ${play.icon} ${M.t(play.title)}`;
          $('play-help-hint').textContent = helpMode ? M.t(PTEXT.helpOnNote) : M.t(PTEXT.tapWord);
        }
        if (!$('play-perform').hidden) {
          $('play-perf-tag').textContent = `${M.t(PTEXT.performTag)} · ${play.icon}`;
          renderPerformLine(false);
        }
        if (!$('opening-night').hidden) {
          $('opening-tag').textContent = M.t(PTEXT.openingTag);
          $('opening-skip').textContent = '⏩ ' + M.t(PTEXT.skip);
        }
        if (!$('poster-win').hidden) {
          $('poster-win-title').textContent = M.t(PTEXT.bravo);
          $('poster-win-note').textContent = '🚪 ' + M.t(PTEXT.posterSaved);
        }
      },
    };
  }

  window.PuppetPlays = {
    createController,
    tappableHTML,
    saveShowRecord,
    loadShowRecord,
    deleteShowRecord,
    playKnock,
    playApplause,
  };
})();
