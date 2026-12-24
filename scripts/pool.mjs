// Runs a script's tests a few at a time in one browser: const { test, run } = pool(name, body); test(name, options, …); await run().
// ONLY=<words> runs the tests whose name has those words. JOBS=<n> how many at a time (1 = one after the other). SLOW=1 lists
// what each test took, the slowest first.
import { totalmem } from 'node:os';

export const SMALL = totalmem() < 12e9; // an 8 GB Mac: fewer at a time

export function pool(script, body) {
  const all = [];
  const test = (name, ...rest) => { if (!process.env.ONLY || name.includes(process.env.ONLY)) all.push([name, ...rest]); };
  const run = async () => {
    // Tests with a real service worker share the server's "a new release is out" switch and download the whole app: at the end, one by one.
    // The painted island is the heaviest page: never two at once, so on a computer with no graphics card (GitHub's) each has its share.
    const alone = all.filter((a) => a.some((x) => x?.sw)), land = all.filter((a) => !alone.includes(a) && /^island:/.test(a[0])), rest = all.filter((a) => !alone.includes(a) && !land.includes(a)), took = [];
    let failed = 0, again = 0;
    const lane = async (list) => {
      for (let a; (a = list.shift());) {
        const t = Date.now();
        // GitHub's computer has no graphics card and is sometimes several times slower: there, and only there, a test must fail twice to count.
        // The first miss is always written down, so one that often needs its second try can be seen and mended.
        const lost = (e, mark) => console.error(`${mark} ${a[0]}\n  ${String(e.message).split('\n').slice(0, 10).join('\n  ')}`);
        try { await body(...a); } catch (e) {
          if (process.env.CI && again++ < 4) { lost(e, '↻ second try:'); try { await body(...a); } catch (e2) { failed++; lost(e2, '✗'); } } else { failed++; lost(e, '✗'); }
        }
        took.push([(Date.now() - t) / 1000, a[0]]);
      }
    };
    await Promise.all(Array.from({ length: Number(process.env.JOBS) || (SMALL ? 3 : 5) }, (_, i) => (i ? lane(rest) : lane(land).then(() => lane(rest)))));
    await lane(alone);
    if (process.env.SLOW) for (const [s, n] of took.sort((a, b) => b[0] - a[0])) console.log(`${s.toFixed(1).padStart(6)} s  ${n}`);
    console.log(`${script}: ${took.length - failed} passed${failed ? `, ${failed} FAILED` : ''}`);
    if (failed) process.exitCode = 1;
  };
  return { test, run };
}
