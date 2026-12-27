// What the Spanish and the English voice are given to say, and how what a recogniser hears is compared with it. Pure, no Python:
// scripts/test-speech.mjs tests it. Nothing here changes what is on the screen, nor the key a sentence is looked up by.
import { respell } from '../../kit/tools/speech.mjs';

// ---------- numbers in words ----------
const ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const ES10 = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], ES100 = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const number = {
  es(n) {
    if (n < 30) return ES[n];
    if (n < 100) return ES10[Math.floor(n / 10)] + (n % 10 ? ` y ${ES[n % 10]}` : '');
    if (n === 100) return 'cien';
    if (n < 1000) return ES100[Math.floor(n / 100)] + (n % 100 ? ` ${number.es(n % 100)}` : '');
    return n < 1e6 ? `${n < 2000 ? '' : `${number.es(Math.floor(n / 1000))} `}mil${n % 1000 ? ` ${number.es(n % 1000)}` : ''}` : String(n);
  },
  en(n) {
    if (n < 20) return EN[n];
    if (n < 100) return EN10[Math.floor(n / 10)] + (n % 10 ? `-${EN[n % 10]}` : '');
    if (n > 1099 && n < 2000) return `${number.en(Math.floor(n / 100))} ${n % 100 ? `${n % 100 < 10 ? 'oh ' : ''}${number.en(n % 100)}` : 'hundred'}`; // a year
    if (n < 1000) return `${EN[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${number.en(n % 100)}` : ''}`;
    return n < 1e6 ? `${number.en(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${n % 1000 < 100 ? 'and ' : ''}${number.en(n % 1000)}` : ''}` : String(n);
  },
};
const digits = (text, lang) => text.replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1').replace(/\b112\b/g, { es: 'uno, uno, dos', en: 'one, one, two' }[lang])
  .replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => `${number[lang](+h)}${+m ? ` ${number[lang](+m)}` : ''}`)
  .replace(/(\d)(?=\p{L})/gu, '$1 ').replace(/\d+/g, (d) => number[lang](+d));

// ---------- words the voices do not know how to read: said as if they were spelt like this ----------
const SAY = {
  es: {
    'Unit 2 At the school': 'Iúnit tú, at de escúl', '3D': 'tres de', LED: 'led', Drach: 'Drac', xeremies: 'xeremíes', Xeremies: 'Xeremíes', siurell: 'siurél', siurells: 'siuréls', Siurell: 'Siurél',
    dimoni: 'dimóni', dimonis: 'dimónis', Dimoni: 'Dimóni', Dimonis: 'Dimónis', Dimoniet: 'Dimoniét', dimoniet: 'dimoniét', Antoni: 'Antóni', Guiem: 'Guiém', Tomeu: 'Toméu', talaiot: 'talayót', talaiots: 'talayóts', Talaiot: 'Talayót',
    Bzzz: 'Bisss', bzzz: 'bisss', Bzz: 'Biss', zzz: 'fuuu', // or they say the names of the letters
    Pteranodon: 'Teranodón', Parasaurolophus: 'Parasaurólofus', Picchu: 'Pichu', 'Taj Mahal': 'Tash Majal', 'Rock and roll': 'Rocanról', "s'Albufera": 'Salbufera', "S'Albufera": 'Salbufera',
  },
  en: {
    '3D': 'three D', mins: 'minutes', '&': 'and', Xiruca: 'Shee-rooka', Chita: 'Cheeta', Mixa: 'Meesha', Lluc: 'Lyook', 'Sant Joan': 'Sant Zhoo-ahn', 'Sant Jordi': 'Sant Zhordy', ensaimada: 'en-sye-mahda', ensaimadas: 'en-sye-mahdas',
    Bzzz: 'Buzz', bzzz: 'buzz', zzz: 'zizz', Xylo: 'Zylo', 'Surprise case': 'A surprise case', // letters said by their names; a last word swallowed
    bunyols: 'boon-yolls', dimoni: 'dee-mohny', dimonis: 'dee-mohnees', Dimoni: 'Dee-mohny', Dimonis: 'Dee-mohnees', talaiot: 'talla-yot', 'La Seu': 'La Seh-oo', Sóller: 'Soh-yer', Atishoo: 'Ah-tishoo', ATISHOO: 'Ah-tishoo',
  },
};

// The written sentence as the voice is given it: numbers in words, no capitals in a row, only the punctuation it knows, a mark at the end.
export function voiceText(written, lang) {
  let t = respell(written.replace(/&/g, ' and ').replace(/[’‘]/g, "'"), SAY[lang]);
  t = digits(t, lang);
  if (lang === 'es') t = t.replace(/(?<!\p{L})\p{Lu}[\p{Lu}·-]+(?!\p{L})/gu, (w) => w[0] + w.slice(1).toLowerCase());
  else t = t.replace(/(?<!\p{L})\p{Lu}[\p{Lu}-]+(?!\p{L})/gu, (w) => (/^(TV|LED|OK)$/.test(w) ? w : w[0] + w.slice(1).toLowerCase()));
  t = t.replace(/\s*\(/g, ', ').replace(/\)(?=\s*[\p{L}])/gu, ', ').replace(/[^\p{L}\p{N}\s',.!?¡¿…:;·–—-]/gu, ' ').replace(/\s*[;·]\s+/g, ', ').replace(/\s[–—-]\s/g, ', ').replace(/\.{3}/g, '…')
    .replace(/\s+([,.:!?…])/g, '$1').replace(/([¡¿])\s+/g, '$1').replace(/,+(?=[.!?…:,])/g, '').replace(/^[\s,:]+/, '').replace(/\s+/g, ' ').trim();
  t = t.replace(/\p{L}/u, (c) => c.toUpperCase());
  if (lang === 'es') { // the app's form has lost the opening marks: the first one comes back, when it is not further on
    if (/![^¡]*$/.test(t) && !t.includes('¡')) t = `¡${t}`;
    if (/\?[^¿]*$/.test(t) && !t.includes('¿')) t = `¿${t}`;
  }
  return /[.!?…]$/.test(t) ? t : `${t.replace(/[,:]$/, '')}.`;
}

// ---------- does the recording say it? ----------
// Letters that sound alike become the same one, so the recogniser's spelling does not count: only what is heard does.
export function sound(text, lang) {
  let t = text.toLowerCase().normalize('NFD').replace(/ñ/g, 'ñ').replace(/\p{M}/gu, '').normalize('NFC').replace(/[^\p{L}]/gu, '');
  if (lang === 'es') {
    t = t.replace(/sh/g, 's').replace(/ch/g, 'X').replace(/h(?=u[aeio])/g, 'g').replace(/h/g, '').replace(/v/g, 'b').replace(/w/g, 'gu').replace(/c(?=[ei])|z/g, 's').replace(/qu(?=[ei])|[ckq]/g, 'k')
      .replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/G/g, 'g').replace(/gu(?=[ao])/g, 'u').replace(/ll|y/g, 'i').replace(/x/g, 's').replace(/^ps|^pt/g, (x) => x[1]).replace(/m(?=[bp])/g, 'n');
  } else {
    t = t.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^p(?=[st])/, '').replace(/tion|sion/g, 'san').replace(/tch/g, 'X').replace(/[sc]h(?=[^r]|$)/g, 'X').replace(/dge?|j/g, 'J').replace(/g(?=[ei])/g, 'J').replace(/gh/g, '').replace(/ph/g, 'f').replace(/wh/g, 'w').replace(/ck|qu/g, 'k')
      .replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/x/g, 'ks').replace(/z/g, 's').replace(/th|v/g, (x) => (x === 'v' ? 'f' : 'T')).replace(/(?<=[^aeiouy])e(?=s?$)/, '').replace(/h/g, '').replace(/[aeiouyw]+/g, 'a').replace(/(?<=a)r(?=[^a]|$)/g, '');
  }
  return t.replace(/(.)\1+/g, '$1');
}
// What was said against what was heard: miss, the share of sounds that differ; lost, the words of the text that are not there at all;
// extra, sounds nobody wrote: any two before the first word, or three in a row further on.
export function compare(say, heard, lang) {
  const list = (t) => digits(t.replace(/&/g, lang === 'en' ? ' and ' : ' y '), lang).split(/[\s,.!?¡¿…:;·–—"“”«»-]+/u).filter((w) => sound(w, lang));
  const want = [], b = [...list(heard).map((w) => sound(w, lang)).join('').replace(/(.)\1+/g, '$1')], names = list(say);
  names.forEach((w, n) => { for (const c of sound(w, lang)) if (!want.length || want[want.length - 1].c !== c) want.push({ c, n }); });
  const D = Array.from({ length: want.length + 1 }, (_, y) => Array.from({ length: b.length + 1 }, (_, x) => (y ? (x ? 0 : y) : x)));
  for (let y = 1; y <= want.length; y++) for (let x = 1; x <= b.length; x++) D[y][x] = Math.min(D[y - 1][x] + 1, D[y][x - 1] + 1, D[y - 1][x - 1] + (want[y - 1].c === b[x - 1] ? 0 : 1));
  const gone = names.map(() => 0), all = names.map((_, n) => want.filter((l) => l.n === n).length);
  let y = want.length, x = b.length, run = 0, extra = 0;
  while (y || x) {
    if (y && x && D[y][x] === D[y - 1][x - 1] + (want[y - 1].c === b[x - 1] ? 0 : 1)) { y--; x--; run = 0; }
    else if (y && D[y][x] === D[y - 1][x] + 1) { gone[want[--y].n]++; run = 0; }
    else { x--; run++; if ((!y && run >= 2) || run >= 3) extra = Math.max(extra, run); }
  }
  return { miss: D[want.length][b.length] / Math.max(want.length, 1), lost: names.filter((_, n) => all[n] > 2 && gone[n] / all[n] > 0.6), extra };
}
// How long each voice usually takes to say a text, in seconds.
export const usual = (say, lang) => 0.35 + { es: 0.062, en: 0.062 }[lang] * (say.match(/\p{L}/gu) || []).length + 0.18 * (say.match(/[,…:](?=\s)/g) || []).length;
