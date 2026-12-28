// Runs a script's tests a few at a time in one browser: const { test, run } = pool(name, body); test(name, options, …); await run().
// ONLY=<words> runs the tests whose name has those words (ONLY='a|b': these or those). JOBS=<n> how many at a time (1 = one after the other). SLOW=1 lists
// what each test took, the slowest first.
import { totalmem } from 'node:os';

export const SMALL = totalmem() < 12e9; // an 8 GB Mac: fewer at a time

// pace: the page's time so many times as quick: its timers, its clocks, its pictures and its animations. The game is the same and
// so is all she sees, only shorter. page.waitForTimeout is told in the page's time too. Not for what records or waits
// for a voice to end (radio, the words of a region: pace 1): audio keeps its own time, and a slow machine shows it.
let calm = false; // a second try: in real time
export async function faster(ctx, page, pace) {
  if (calm) return;
  const cdp = await ctx.newCDPSession(page), wait = page.waitForTimeout.bind(page);
  await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: pace });
  page.waitForTimeout = (ms) => wait(ms / pace);
  await page.addInitScript((n) => {
    const { setTimeout: later, setInterval: every, requestAnimationFrame: next, Date: D } = window, now = performance.now.bind(performance), born = D.now();
    window.setTimeout = (f, ms, ...a) => later(f, ms / n, ...a); window.setInterval = (f, ms, ...a) => every(f, ms / n, ...a);
    performance.now = () => now() * n;
    window.requestAnimationFrame = (f) => next(() => f(now() * n));   // the time Chrome gives a frame follows the animations' pace by itself: twice as quick
    window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [window.Date.now()])); } static now() { return Math.round(born + (D.now() - born) * n); } };
    const at = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp').get;
    Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get() { return at.call(this) * n; } });
  }, pace);
}

export function pool(script, body) {
  const all = [];
  const test = (name, ...rest) => { if (!process.env.ONLY || process.env.ONLY.split('|').some((w) => name.includes(w))) all.push([name, ...rest]); };
  const run = async () => {
    // Tests with a real service worker share the server's "a new release is out" switch and download the whole app: at the end, one by one.
    // The painted island is the heaviest page: never two at once, so on a computer with no graphics card (GitHub's) each has its share.
    const alone = all.filter((a) => a.some((x) => x?.sw)), land = all.filter((a) => !alone.includes(a) && /^island:/.test(a[0])), rest = all.filter((a) => !alone.includes(a) && !land.includes(a)), took = [];
    const again = []; let failed = 0;
    const lane = async (list) => {
      for (let a; (a = list.shift());) {
        const t = Date.now();
        // GitHub's computer has no graphics card and is sometimes several times slower: there, and only there, a test must fail twice to count.
        // The second try comes at the end, with nothing else running and in real time: what passes there was only the machine being late.
        // The first miss is always written down, so one that often needs its second try can be seen and mended.
        const lost = (e, mark) => console.error(`${mark} ${a[0]}\n  ${String(e.message).split('\n').slice(0, 10).join('\n  ')}`);
        try { await body(...a); } catch (e) {
          if (process.env.CI && !calm && again.length < 4) { lost(e, '↻ second try:'); again.push(a); continue; } failed++; lost(e, '✗');
        }
        took.push([(Date.now() - t) / 1000, a[0]]);
      }
    };
    await Promise.all(Array.from({ length: Number(process.env.JOBS) || (SMALL ? 3 : 5) }, (_, i) => (i ? lane(rest) : lane(land).then(() => lane(rest)))));
    await lane(alone);
    calm = true; await lane(again);
    if (process.env.SLOW) for (const [s, n] of took.sort((a, b) => b[0] - a[0])) console.log(`${s.toFixed(1).padStart(6)} s  ${n}`);
    console.log(`${script}: ${took.length - failed} passed${failed ? `, ${failed} FAILED` : ''}`);
    if (failed) process.exitCode = 1;
  };
  return { test, run };
}
