// What the Catalan voice is given to say. Pure, no Python: scripts/test-speech.mjs tests it.
// The app looks a sentence up in its spoken form, with no ! and no … (Mellis.spoken); the voice needs them, and needs every number
// in words. Nothing here changes what is on the screen, nor the key a sentence is looked up by.

// ---------- numbers, with the forms of Mallorca (desset, devuit, denou) ----------
const ONES = ['zero', 'un', 'dos', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze', 'tretze', 'catorze', 'quinze', 'setze', 'desset', 'devuit', 'denou'];
const TENS = ['', '', 'vint', 'trenta', 'quaranta', 'cinquanta', 'seixanta', 'setanta', 'vuitanta', 'noranta'];
// kind: 'm' (dos llibres), 'f' (dues cartes) or 'n', a number that names or counts with no noun (estrella u, el dos).
export function number(n, kind = 'm') {
  const one = { m: 'un', f: 'una', n: 'u' }[kind], two = kind === 'f' ? 'dues' : 'dos';
  const small = (k) => (k === 1 ? one : k === 2 ? two : ONES[k]);
  if (n < 20) return small(n);
  if (n < 100) { const t = Math.floor(n / 10), u = n % 10; return u ? `${TENS[t]}${t === 2 ? '-i-' : '-'}${small(u)}` : TENS[t]; }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return `${h === 1 ? 'cent' : `${h === 2 ? two : ONES[h]}-${kind === 'f' ? 'centes' : 'cents'}`}${r ? ` ${number(r, kind)}` : ''}`; }
  if (n < 1e6) { const k = Math.floor(n / 1000), r = n % 1000; return `${k === 1 ? 'mil' : `${number(k, kind)} mil`}${r ? ` ${number(r, kind)}` : ''}`; }
  return String(n);
}
// The nouns that come after a number in the lab. A number whose form depends on the gender (1, 2, 21, 200…) before a noun that is
// in neither list is an error the recorder names: add the noun here.
const FEMININE = 'hores lletres lliçons estrelles parelles cartes vegades monedes baralles jugadores paraules pàgines setmanes fitxes granotes pistes ampolles gotes cares potes criatures entrades síl·labes'.split(' ');
const MASCULINE = 'cors dies llibres punts mesos anys nivells euros cèntims minuts segons jocs trofeus adhesius animals espectacles vestits dibuixos jugadors deures ulls braços amics doblers números passos'.split(' ');
const LETTERS = { D: 'de' }; // a letter glued to a number: 3D
export function numbers(text) {
  return text
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1') // 5.000 is one number
    .replace(/\b(\d{1,2}):00\b/g, (_, h) => number(+h, 'f'))
    .replace(/(\d+)([A-Z])\b/g, (_, n, l) => `${number(+n, 'n')} ${LETTERS[l] || l.toLowerCase()}`)
    .replace(/\d+/g, (d, at, all) => {
      const n = +d, before = (all.slice(0, at).match(/([\p{L}·'’-]+)\s*$/u) || [])[1]?.toLowerCase(), after = (all.slice(at + d.length).match(/^\s+([\p{L}·'’-]+)/u) || [])[1]?.toLowerCase();
      const depends = /(^|[^1])[12]$/.test(d) || n >= 200;
      if (!depends) return number(n);
      if (['les', 'la', 'unes', 'aquestes', 'totes'].includes(before) || FEMININE.includes(after)) return number(n, 'f');
      if (MASCULINE.includes(after)) return number(n, 'm');
      if (!after || ['el', 'els', 'en', 'de', 'i', 'o', 'at'].includes(after) || ['de', 'en', 'el', 'del', 'al'].includes(before)) return number(n, 'n');
      throw new Error(`dos or dues? «${all}»: add the noun «${after}» to speech/catalan/words.mjs`);
    });
}

// ---------- the text of one sentence ----------
const plain = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\p{Extended_Pictographic}|\u{FE0F}|\u{200D}/gu, '');
// The sentences of a written text as [spoken, written]: spoken is what the app looks up, written the same words with their own ! ? …
// Both have the same letters and digits in the same order, so each sentence takes its stretch of the written text.
export function pairs(raw, spoken, sentences) {
  const text = plain(raw).normalize('NFC'), out = [];
  const mark = (c) => /[\p{L}\p{N}]/u.test(c);
  let at = 0;
  for (const s of sentences(spoken(raw))) {
    let left = [...s].filter(mark).length, from = -1;
    for (; at < text.length && left; at++) if (mark(text[at])) { if (from < 0) from = at; left--; }
    while (at < text.length && !/[\s\p{L}\p{N}]/u.test(text[at])) at++; // its closing punctuation
    out.push([s, text.slice(Math.max(0, from), at)]);
  }
  return out;
}
// The written sentence as the voice is given it: numbers in words, no capitals in a row (it would spell them), only the punctuation
// the voice knows, and a mark at the end. respell (speech/config.json, voices.ca.respell): whole words, for the voice only.
export function voiceText(written, respell = (t) => t) {
  let t = written.replace(/\b\p{Lu}[\p{Lu}·-]+(?![\p{L}])/gu, (w) => (/\d/.test(w) ? w : w[0] + w.slice(1).toLowerCase()));
  t = respell(numbers(t));
  t = t.replace(/[’‘]/g, "'").replace(/\s*\(/g, ', ').replace(/[^\p{L}\p{N}\s',.!?…:;·–—-]/gu, ' ').replace(/\s*[:;·]\s+/g, ', ').replace(/\s[–—]\s/g, ', ').replace(/(?<=\p{L})[:;]/gu, '').replace(/\.{3}/g, '…')
    .replace(/\s+([,.!?…])/g, '$1').replace(/\s+/g, ' ').trim();
  t = t[0].toUpperCase() + t.slice(1);
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

// ---------- does the recording say it? ----------
// Letters that sound alike become the same one, so the recogniser's spelling does not count: only what is heard does.
export function sound(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, (m) => (m === '̧' ? m : '')).normalize('NFC')
    .replace(/l·l/g, 'l').replace(/[^\p{L}]/gu, '')
    .replace(/ç/g, 's').replace(/tx|tg(?=[ei])|tj|ig$/g, 'j').replace(/c(?=[ei])/g, 's').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j')
    .replace(/[cq]/g, 'k').replace(/G/g, 'g').replace(/ll|y/g, 'i').replace(/i?x/g, 'x').replace(/ph/g, 'f').replace(/z|ss/g, 's').replace(/v|w/g, 'b').replace(/h/g, '')
    .replace(/a|e/g, 'a').replace(/o|u/g, 'u')      // the neutral vowels
    .replace(/(.)\1+/g, '$1');
}
// What was said against what was heard: miss, the share of sounds that differ; lost, the words of the text that are not there at all
// (one missing word is a small share of a long sentence, and changes it); extra, sounds nobody wrote: any before the first word (the
// voice sometimes starts with a stray vowel), or three in a row further on.
export function compare(say, heard) {
  const want = [], b = [...heard.split(/[\s'’-]+/u).map(sound).join('').replace(/(.)\1+/g, '$1')], names = say.split(/[\s'’,.!?…-]+/u).filter((w) => sound(w));
  names.forEach((w, n) => { for (const c of sound(w)) if (!want.length || want[want.length - 1].c !== c) want.push({ c, n }); });
  const D = Array.from({ length: want.length + 1 }, (_, y) => Array.from({ length: b.length + 1 }, (_, x) => (y ? (x ? 0 : y) : x)));
  for (let y = 1; y <= want.length; y++) for (let x = 1; x <= b.length; x++) D[y][x] = Math.min(D[y - 1][x] + 1, D[y][x - 1] + 1, D[y - 1][x - 1] + (want[y - 1].c === b[x - 1] ? 0 : 1));
  const gone = names.map(() => 0), all = names.map((_, n) => want.filter((l) => l.n === n).length);
  let y = want.length, x = b.length, run = 0, extra = 0;
  while (y || x) {
    if (y && x && D[y][x] === D[y - 1][x - 1] + (want[y - 1].c === b[x - 1] ? 0 : 1)) { y--; x--; run = 0; }
    else if (y && D[y][x] === D[y - 1][x] + 1) { gone[want[--y].n]++; run = 0; }
    else { x--; run++; if (!y || run >= 3) extra = Math.max(extra, run); }
  }
  return { miss: D[want.length][b.length] / Math.max(want.length, 1), lost: names.filter((_, n) => all[n] > 1 && gone[n] / all[n] > 0.6), extra };
}
