# Development

How Laboratorio Mellis is built, released and tested. Back to the [README](../README.md). The project rules for every change (the Mellis rule, small phones, changelogs) are in [`CLAUDE.md`](../CLAUDE.md).

## Structure

Plain HTML/CSS/JS, with no build step.

```
index.html          hub
app.json            what the app is (name, colours, languages, prefix, costume anchors): the source of the head tags, manifest and README header
kit/                the RV Labs kit, vendored from rvlabs-skeleton (never edit; see below)
games.js            game catalogue shown on the hub (+ guide texts for families/)
families/           guide for families
trophies/           trophy room: every game's rewards on shelves
shared/rewards.js   reads each game's saved rewards (hub rings + trophy room)
data/news.json      kid-friendly news (hub 🎁 button; rvlabs.app reads it too)
speech/            the twins' recorded voice: config.json (the Piper voice), phrases.mjs (what is recorded), manifest.json and es/ (the clips)
CHANGELOG.md        technical changelog (SemVer)
shared/app.js       the kit set up for the lab, language, sounds, mascots, confetti, Mellis rule, hosts (data-host), fly, store / pick / shuffle helpers (window.Mellis)
shared/styles.css   colours (light and dark tokens), the flags on the kit's language switch, mascots
shared/game.css     top bar, level picker, win screen for game pages
games/<id>/         one folder per game
learn/<unit>/       one folder per Aprenem unit (catalogue: MELLIS_LEARN in games.js)
icons/              app icons: icon.svg and the PNGs (both twins on one flat violet, drawn by the kit), og.png (link preview)
docs/               these pages, PHONE-CHECK.md (what only a real phone can confirm), plus mascot.svg and phones.png for the README
shared/fonts/       Fredoka and Andika (Latin letters only) with their licences
scripts/            dev tooling (Node + Chrome): validate, tests, icons, the README phones (shots.mjs, frame.mjs), a static server
SPEC.md             the plan, decisions and data formats
```

## The RV Labs kit

The behaviours every RV Labs app shares live in `kit/` (global `Kit`), vendored from the `rvlabs-skeleton` repo and checked by `kit/tools/check.mjs` against `kit/MANIFEST.json`: never edit it here. To take a new kit version, run `node scripts/sync.mjs <path to this repo>` from the skeleton, add any new file to `PRECACHE`, and run `npm test`. Every page that loads `shared/app.js` first loads `kit/kit.css` and `kit/core.js`, `update.js`, `install.js`, `i18n.js`, `footer.js`, `backup.js`, `season.js`, `secrets.js`, `speech.js` and `sound.js` (all but Ràdio Mellis, whose page stays as it was); the families page also loads `share.js`; the hub also loads `kit/intro.js` in its `<head>`.

`shared/app.js` sets the kit up (`Kit.config` with the `mellis` prefix) and keeps `window.Mellis` as the games' one entry point: `M.t`, `M.setLang` and the language switch run on `Kit.i18n` (the language is still saved as the plain string `mellis.lang`; `M.mountControls` puts the kit's switch, `L.switcher`, in its own empty `.langs` element with the mute button beside it, and the flags are only CSS on the kit's buttons, through the `--kit-langs-*` tokens; every speech bubble is the kit's `.kit-bubble` with a `data-tail` aimed at its speaker), `M.busy`, `M.install`, `M.installHelp` and `M.standalone` on `Kit.update` and `Kit.install`. The kids' What's new stays the lab's own (its items in `data/news.json`, read aloud, with play buttons and NEW! stickers), and so does the families page.

`app.json` describes the app. `node kit/tools/app-json.mjs --write` rewrites the marked parts of `index.html`'s head, `manifest.webmanifest` and the README header from it; `npm test` fails if they disagree.

- **Costumes** (`Kit.season`): from 1 December to 6 January the twins wear Santa hats, and other dates have their own: the lab's birthday (12 October, the first release; `birthday` in `app.json`), New Year, Sant Jordi, Halloween and summer (see the top of `kit/season.js`). Each twin is one anchor in `app.json` → `costume` (`.kid:not(.kid-b)` and `.kid-b`, with per-season tweaks), and every `svg.mascots` on any page is dressed, including ones drawn later. `?season=halloween` (or `none`) in the URL forces one. `npm run costumes` writes `costumes.png`, every season on every pose: look at it, light and dark, after any change to the twins.
- **Backup** (`Kit.backup`): on the families page only, out of the girls' way. The file holds every `mellis.` key (settings, games played, news seen, every game's progress and collection, the craft board's photos); the import shows what the file holds (games played, trophy-room prizes) and asks before replacing. The Ràdio Mellis shows (IndexedDB) go in too, through the kit's `collect` / `restore` hooks (`shared/app.js`): the newest ones up to 20 MB of audio and cover photos, put back in one transaction.
- **Sound** (`Kit.sound`, kit 1.3): the twins' jingle is in `app.json` → `sound` (two voices in thirds on a xylophone: `wood`, two semitones up). `shared/app.js` starts it with the lab's mute, the lab's own AudioContext and the music's duck, and plays it through `M.moment(name, { hush })`: the jingle when the twins are tapped on the hub (`M.playfulMascots(el, onReact, { jingle: true })`), `win` from `M.sounds.win()` (the end of every game and lesson; it ends on the jingle, and the win screen's stars drop without notes), `notice` when What's new opens or the sound comes back on. Moments only: ordinary taps (flags, 🔇, 🎵, cards, menus) are silent; the games keep their own effects (`M.sounds.match`, `ohoh`, each game's noises). `M.speak` waits for a kit sound still ringing (`Kit.sound.left()`), so the twins never talk over their jingle. Android vibrates with these moments (never muted, never with reduce motion).
- **Share a trophy** (`Kit.share`, kit 1.3): on the families page (the grown-ups' place; the trophy room links to it once something is won). The card shows the twins cheering in today's costume, the trophy's count and name, its game and its gold prizes, and a name only when a grown-up types one for the card (never saved). `Mellis.trophyCard(id, name)` (families.js) builds what goes on it.
- **Secrets** (`Kit.secrets`, hub only): five quick taps on the twins say a secret line (CA/ES/EN, in the twins' voice); the Konami code, or a long press on the version line, rains cheering twins in this season's costume. Every tap still makes a face, and the twins' own many-taps party stays. Never on a game or lesson page (busy).

## The twins' voice

`M.speak(text, lang, opts)` (in `shared/app.js`) says every line. With `kit/speech.js` loaded (every page loads it before `shared/app.js`), a Spanish line whose every sentence has a recording plays the clips through `Kit.speech.say`; any other line (Catalan, English, a line built at run time such as a name or a time, a character's voice with its own pitch, anything on Ràdio Mellis) is read by the phone's voice exactly as before: rate 0.85, pitch 1.1, a Spanish voice for Catalan when the phone has no working Catalan one. The phone's voice is the one picked on the families page (`Kit.speech.section`), else the kit's best (natural and enhanced voices first, Apple's robotic ones last). Mute (`M.setMuted(true)`) and `M.hush()` stop a clip mid-line.

- **What is recorded:** `speech/phrases.mjs` reads every fixed Spanish text (`es: '…'` and `L(ca, es, en)`, without `{n}` or `${…}`) of the hub, the Mellis rule, the trophy room and the scripts of every game and lesson in the catalogue (`games.js`: a new game or lesson is recorded with no change anywhere; only the ones in `NOT_RECORDED` at the top of `speech/phrases.mjs` are left out, each with its reason: Ràdio Mellis, Contes en veu alta and the puppets, which never speak Spanish), plus every What's new item read as one line. Each is keyed in the form `M.spoken()` gives (emoji, ¡ ! ¿ « » “ ” " … and **bold** dropped, but a ! or … between two sentences becomes a full stop, so «¡Oh, oh! ¡No quedan corazones!» is two sentences and never one run-on), the same function for the recording and for the app. A page passes its line through `M.spoken()` when it wants it plain; never strip ! by hand (`scripts/validate.mjs` fails on it, as it does on a game missing from the recordings). Left to the phone's voice: the lesson cards (`learn/<unit>/<unit>-data.js`) and the stories, to keep the clips under about 10 MB.
- **The voice:** Piper `es_ES-sharvard-medium`, speaker 1 (female), at speed 1: two young twin girls, so a warm female voice from Spain, clear and unhurried for 7-year-olds (Sello in bitacora uses the same speaker slower, 0.92, as a calm old journal).
- **Recording:** `npm run speech` (`kit/tools/speech.mjs`, the dev dependency `sherpa-onnx-node` 1.13.8, `afconvert` on a Mac) records what is missing and removes what is stale; on GitHub, `.github/workflows/speech.yml` does it when one of those files changes and commits the clips. `npm test` fails while a recorded sentence has no clip.
- **Offline:** clips come down in the background when the lab is in Spanish (`Kit.speech.preload('es')`) into their own cache, `laboratorio-mellis-speech`, kept across releases; `sw.js` leaves that cache and the clip requests alone.

## Installable app

It's a PWA: `manifest.webmanifest` + `sw.js` (offline cache) + `icons/`. On Android/Chrome the hub shows an "Install" button when the browser can prompt. The families page (`families/`, for the parents) has an *Install it as an app* section: its button opens the browser's prompt where there is one, and elsewhere shows the steps by hand, the iPhone ones on an iPhone or iPad (Share → *Add to Home Screen*) and the browser-menu ones everywhere else (`M.installHelp()`, on `Kit.install`). Its wording is the lab's own, set with `Kit.strings` in `shared/app.js`.

`sw.js` serves pages and code network-first (cache fallback offline or after 3 s), so a deploy shows on the next page open. The app checks for a new version whenever it comes back to the screen; when a new version takes over, the page reloads once, but never while it is busy: a game or lesson page counts as busy the whole time it is open (it never reloads mid-play and gets the new code on the next page open), and `M.busy(true)` … `M.busy(false)` lets any page say so itself. Only the very first install (a page that loaded with no worker) is not a reason to reload: a release during that first session still reloads the hub. The hub footer shows the running version (`VERSION` in `shared/app.js`). The cache is named after it, `laboratorio-mellis-<VERSION>`, so every release changes `sw.js`; the new worker deletes every older cache when it takes over.

## Adding a game

1. Create `games/<id>/index.html`. Copy an existing game for the top bar and the shared scripts.
2. Add an entry to `games.js` and follow the Mellis rule (`Mellis.round()`).
3. Give the game a host: put `data-host` on the element that holds the character and group its eyes in `<g class="eyes">`. It then breathes, blinks, watches the finger and reacts to right and wrong answers with no extra code. No character of its own? Use the twins (`<div class="mini-twins" data-host>` + `Mellis.mascotsSVG('wave')`).
4. Add its files to `PRECACHE` in `sw.js` so it works offline from the start.
5. Use only relative paths. The lab is served from the root of its own address, `https://mellis.rvlabs.app/`, and locally from a folder too.

## The intro

The hub (`index.html`) opens with a short intro: the twins drop into the lab, bubbles fizz and the name pops in, about 2 seconds in all. A tap anywhere skips it, and the hub's cards drop in as it fades.

- It plays once per app open: `kit/intro.js` in the `<head>` checks the `sessionStorage` key `laboratorio-mellis.intro` before the first paint and adds `kit-intro` to `<html>`; `kit/kit.css` then hides the hub until the intro layer is on screen, and the kit swallows the tap that skips it. A 3-second safety timer removes that class whatever happens. `Kit.intro.play` shows the lab's own intro layer.
- It never plays with *reduce motion* on (the app has no other calm setting), not even with `?intro` in the URL, which otherwise forces it for testing and screenshots.
- After it ends, the layer fades out with `pointer-events: none` and is removed, so it never blocks the hub. The tap that skips it is swallowed, so it never opens the card underneath.
- Games never show it: it lives only in `index.html`.

## Releasing

Every release, in the same commit (see `CLAUDE.md`):

1. Bump `VERSION` in `shared/app.js` (shown in the hub footer) and set `CACHE` in `sw.js` to `laboratorio-mellis-<VERSION>`.
2. Add a version section at the top of `CHANGELOG.md` (new game or feature = minor, fix = patch).
3. Add an entry at the top of `data/news.json` when the girls would notice the change (`id` always increasing, `version` the new one).
4. Add new files to `PRECACHE` in `sw.js`.
5. `npm test` passes.

The app is served by GitHub Pages from `main`. `docs/phones.png` (the README's phones) is made by `node scripts/shots.mjs`: the hub, the Potion Lab and the pizza clock in English, light, with no seasonal costume, framed by `scripts/frame.mjs` (the skeleton's); redo it when the hub or the twins change. The link preview (`icons/og.png`, 1200×630) is made with the shared RV Labs tools, outside this repo.

## Icons

`npm run icons` (`scripts/make-icons.mjs`) draws the twins with the app's own code in Google Chrome and hands them to the kit's shared recipe (`kit/tools/icons.mjs`), which writes the icons (both twins cheering, big, on the flat violet `app.json` `colors.icon`, with a thicker outline; the maskable ones fitted inside the safe circle), the manifest's icon list and `docs/mascot.svg` (the twins waving, in the 238 × 220 frame all the RV Labs apps share). `--out <dir>` writes them somewhere else first, to compare; run it (and look at the result) when the twins change.

## Tests

Dev tooling only: Node and Google Chrome, with `playwright-core` and `sherpa-onnx-node` (the voice recorder) as dev dependencies (`npm install` once). The app itself has no dependencies.

**When:** `npm test` once before every commit. After a release, only the `--live` smoke check below. Nothing else is routine.

- `npm test` (`scripts/run.mjs`) runs two scripts at a time (one, with fewer tests in parallel, on a computer with less than 12 GB) and prints the seconds of each. Two runs on one computer wait for each other, so agents do not slow each other into failing. GitHub runs the same command, with a limit of 10 minutes for the whole job.
  - Without a browser, about two seconds: `scripts/validate.mjs` (version, cache, `PRECACHE`, fonts, catalogue, news, CA/ES/EN texts), the kit's own checks (`check.mjs`, `app-json.mjs`, `speech.mjs --check`), and the unit tests `scripts/test.mjs` and `scripts/test-detective.mjs` (questions, deals, stories, clues).
  - In real Chrome: `scripts/test-browser.mjs` (full rounds, the Mellis rule, screen sizes, backup, offline and updates), `scripts/test-phone.mjs` (an iPhone and an Android phone, touch only: every page opens and fits), `scripts/test-detective-browser.mjs`, `scripts/test-pum.mjs`, `scripts/test-speech.mjs`.
- **What a new game brings:** a unit test of its questions (every question has a right answer, and a wrong one is possible); one full round at 360×640 with a wrong answer in it; its screens in one check at 360×640, 640×360 and 130 % text. Anything more needs a reason: a bug that really happened, or something of hers that could be lost.
- **What has no test, on purpose** (look at it when you change it): costumes (`npm run costumes`), the hub's secrets, the speech bubbles, the look of the trophy share card, the jingle's timing, reduced motion in the intro.
- Wait for something to appear, never for a fixed time; a test that needs a real clock (a timer game) leaves seconds of slack, because GitHub's machine is slower.
- `ONLY=<words> node scripts/test-browser.mjs` (or `test-phone.mjs`) runs only the tests whose name has those words; `SLOW=1` lists what each one took; `JOBS=1` runs them one by one.
- `node scripts/test-phone.mjs --live https://mellis.rvlabs.app/` is the smoke check after a release: loads on both phones with no errors, the service worker serves the new version's cache, the kit is there.

## Run locally

```bash
npm start
```

Then open http://localhost:8769/ (`scripts/serve.mjs`, no other tools). `python3 -m http.server 8000 --directory ..` and http://localhost:8000/laboratorio-mellis/ still work too.

## Ideas & references

Sources to check when we brainstorm new games or more interactive lessons:

- [Marble curriculum](https://withmarble.com/curriculum/): a well-structured kids' learning curriculum. Use it to pick topics and skills for new games and lessons.
