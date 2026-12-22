// npm test: runs the scripts it is given in that order, two at a time (one on a computer with little memory, where two Chromes
// at once can stall), and shows what each one said when it ends.
// One run at a time on a computer: a second one (another agent's) waits for its turn, so they do not slow each other into failing.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { SMALL } from './pool.mjs';

const turn = () => new Promise((ok, no) => { const s = createServer(); s.once('error', no); s.listen(47811, '127.0.0.1', () => { s.unref(); ok(); }); });
for (let said = false; ; said = true) {
  try { await turn(); break; } catch (e) { if (e.code !== 'EADDRINUSE') break; }
  if (!said) console.log('Another npm test is running on this computer: waiting for it to end.');
  await new Promise((r) => setTimeout(r, 1000));
}

const t0 = Date.now(), secs = (t = t0) => `${Math.round((Date.now() - t) / 1000)} s`;
const todo = process.argv.slice(2), failed = [];
const lane = async () => {
  for (let line; (line = todo.shift());) {
    const t = Date.now();
    const code = await new Promise((done) => {
      const child = spawn(process.execPath, line.split(' '));
      let out = '';
      for (const s of [child.stdout, child.stderr]) s.on('data', (d) => { out += d; });
      child.on('close', (c) => { console.log(`— ${line} (${c === 0 ? 'ok' : 'FAILED'}, ${secs(t)})\n${out.trim()}`); done(c); });
    });
    if (code !== 0) failed.push(line);
  }
};
await Promise.all(SMALL ? [lane()] : [lane(), lane()]);
if (failed.length) { console.error(`\nFAILED in ${secs()}: ${failed.join(', ')}`); process.exit(1); }
console.log(`\nAll passed in ${secs()}`);
