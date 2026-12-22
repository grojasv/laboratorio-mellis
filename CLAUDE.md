# Laboratorio Mellis — project rules

Learning games for 7-year-old twin girls ("les Mellis"). Plain HTML/CSS/JS, no build step, GitHub Pages at the root of its own subdomain, `https://mellis.rvlabs.app/` (relative paths only). See `SPEC.md` for the plan, decisions and data formats, `docs/DEVELOPMENT.md` for structure and `docs/GAMES.md` for every game and lesson.

## The Mellis rule (every interactive game, current and future)

Guessing must never pay. Use the shared `Mellis.round()` from `shared/app.js`; don't re-implement it per game.

1. **3 hearts per round** (`round.start()`, hearts shown via `heartsEl`).
2. **Wrong answer** → `round.wrong(key)`: a heart breaks 💔, funny "oh oh!" (sound + voice), everything pauses 2 s. **No hints.**
3. **2nd miss on the same question** (same `key`) → `{ reveal: true }`: the game shows the right answer (or, for build-type games, *which part* is wrong) and moves on. Never reveal on the 1st miss.
4. **Hearts left = stars** (`round.stars()`, render with `Mellis.starsHTML(n)`). **⭐⭐⭐ = golden reward** (golden creature / 🥇 badge / golden book / crowned monsters…).
5. **0 hearts** → silly-sad twins + "Oh, oh! No queden cors!" → the **whole round restarts with new questions** (`onOut`), never the same ones.
6. Exception — **Memory-style games** (exploring is the mechanic): no hearts, stars from the number of mismatches (in Memory de la Nou, only mismatches with a card she had already seen count).
7. Exception — **social-emotional stories** (e.g. Aprenem *Bons amics*): no hearts; a wrong choice shows its consequence (the friend's feeling + why) and she picks again; stars from first-try choices.
8. Exception — **creative / family activities** with no right answer (Ràdio Mellis, including La meva estrena, Passaport lector, Taller Mellis): no hearts at all.
9. Exception — **games the family judges** (Què tenc al cap?: the answer is spoken between people, so the phone can't check it): each wearer's timed turn has 3 hearts through `Mellis.round({ quick: true })` (no 2 s pause, no voice, no reveal: the clock is running). A pass (⏭️) breaks a heart; 0 hearts ends that turn early, with no restart (the next person takes the hat). Stars come from the family's total of guessed cards (3 per turn = ⭐⭐, 5 per turn = ⭐⭐⭐), ⭐⭐⭐ = a golden hat. The host is silent while a card is up.
10. **Checking before handing in**: a game may collect several unmarked answers (La impremta boja's page). Before she submits it offers a review, but never says whether, or how many, are wrong; each answer is then marked under the normal rule.

## Small phones (every screen, current and future)

She must never need to know she has to scroll to continue.

1. **The floor is 360×640 upright and 640×360 sideways** (the RV Labs rule; smaller screens are not supported and get no layouts of their own). Test every flow at 360×640 and 390×844 (start → each step → win/overlays), not just the first screen; `npm test` checks the hub and the main screens at the floor both ways and with bigger text (130 % at 360×640, 160 % at 390×844).
2. **Main action always on screen**: the continue / ➡️ / ▶️ button, the 🎙️ and the answer options must be visible without scrolling. Prefer compact layouts on short screens (`@media (max-height: 700–760px)`) over relying on scroll.
3. If a screen can be taller than the phone (pickers, long lists), give its continue button `class="stick-bottom"` (shared, sticky to the bottom). Never let a floating button cover something she must tap (e.g. a keyboard) — put the button beside it instead (see the puppet name step).
4. Never lock page scroll (`overflow: hidden` on `body`); only `overflow-x`. Overlays/pop-ups (`position: fixed`) must scroll inside when taller than the screen (`display: flex; overflow-y: auto` + `margin: auto` on the box).
5. No horizontal overflow at 360 px, also with bigger text (grids use `minmax(min(100%, Npx), 1fr)` with N small enough for 2 columns; sizes in `rem`, so the phone's text size reaches them).

## The RV Labs kit (`kit/`, shared with every RV Labs app)
- **Never edit `kit/`**: it is vendored from the `rvlabs-skeleton` repo and `kit/tools/check.mjs` (in `npm test`) fails on any change. A kit bug or a missing option is fixed in the skeleton, then synced here: `node scripts/sync.mjs <path to laboratorio-mellis>` run from the skeleton. Add any new kit file to `PRECACHE` in `sw.js` and to the kit tags of every page.
- **`app.json` is the source** of what the app is (name, description, colours, languages, storage prefix, birthday, the twins' costume anchors). The head tags of `index.html`, `manifest.webmanifest` and the README header follow it: change `app.json`, then `node kit/tools/app-json.mjs --write` (`npm test` checks they agree). Never edit those generated parts by hand.
- On the kit: languages (`Kit.i18n`, behind `Mellis.t`/`setLang`), updates (`Kit.update`; `M.busy()` and game pages count as busy), install (`Kit.install`, behind `M.install`/`M.installHelp`), the intro decision and layer (`kit/intro.js`), the hub's version line (`Kit.footer`), seasonal costumes (`Kit.season`), backup and restore on the families page (`Kit.backup`), the hub's secrets (`Kit.secrets`), the twins' jingle and the shared moments (`Kit.sound`, through `M.moment`; moments only, ordinary taps silent, a line waits for the jingle) and the trophy share card on the families page (`Kit.share`). `.github/workflows/kit-update.yml` (the skeleton's, unchanged) updates the kit by itself when `npm test` passes: keep the version only in `shared/app.js`, `sw.js` and `CHANGELOG.md` so `kit/tools/release.mjs` can bump it. The kids' What's new stays the lab's own: the kit's news has no read-aloud, play buttons or NEW! stickers. Only its items are in the family's file, `data/news.json` (rvlabs.app reads it too); the hub fetches it and keeps its own rendering.
- Every page that loads `shared/app.js` loads `kit/kit.css` and the kit scripts first (copy the tags from an existing page at the same folder depth).
- Costumes must sit right on both twins (`npm run costumes` draws every season on every pose: look at it, light and dark). Secrets never fire on a game or lesson page.

## The twins' voice (`Mellis.speak`, through `Kit.speech`)
- Every spoken line goes through `M.speak(text, lang, opts)`; never call `speechSynthesis` directly (use `M.hush()` to stop). A Spanish line whose every sentence is recorded plays the clips (`speech/es/`); everything else (Catalan, English, texts built at run time, names) is read by the phone's voice as before. Mute (`M.setMuted`) stops a clip mid-line. Ràdio Mellis never plays clips.
- What is recorded: every fixed Spanish text (`es:` / `L(ca, es, en)`) of the files listed in `speech/phrases.mjs`, plus each What's new item, in the form `M.spoken()` gives (emoji, ¡ ! ¿ « » and bold dropped). **Change a Spanish line there → `npm run speech`** (or push: `.github/workflows/speech.yml` records it); `npm test` fails while a line has no clip. Every game and lesson in `games.js` is recorded by itself (a new one needs nothing); a game that must not be goes in `NOT_RECORDED` in `speech/phrases.mjs` with its reason. A spoken file outside `games/` and `learn/` goes in `speech/phrases.mjs` and the workflow's `paths`. To speak a line plain, pass it through `M.spoken()`; never strip ! or … by hand (that ran sentences together; `scripts/validate.mjs` fails on it). Keep the clips under about 10 MB (today about 8 MB).
- Build spoken text from whole sentences; a part that changes (a name, a number) makes the line the phone's.

## Changelogs (update on every change, in the same commit)
- **`CHANGELOG.md`** — technical, Keep a Changelog + SemVer (new game/feature = minor, fix = patch). Add a new version section at the top.
- **`data/news.json`** — kid-facing news for the hub's 🎁 (and the lab's pane on rvlabs.app): only changes the girls would notice, a few words, `emoji` + `title` and `text` in CA/ES/EN, `version` (the release it ships in), `id` always increasing, **newest first** (add at the top), `type: 'game'` + `game: '<id>'` for new games (adds the "NOU!" card sticker until played). A `text` with an address (the voice pauses at every dot) needs a `say` in CA/ES/EN: what the twins read instead, with no address (item 49). Pure technical changes don't go here. Its Spanish is recorded (`npm run speech`).
- Every release: bump `VERSION` in `shared/app.js` (shown in the hub footer, matches the CHANGELOG version) **and** set `CACHE` in `sw.js` to `laboratorio-mellis-<VERSION>` (e.g. `laboratorio-mellis-1.39.3`; never a counter). Add new files to `PRECACHE`.
- `npm test` must pass once before every commit (`npm install` once); after a release, only `node scripts/test-phone.mjs --live https://mellis.rvlabs.app/`. What it checks: `docs/DEVELOPMENT.md` → "Tests". What only a real phone can confirm: `docs/PHONE-CHECK.md`. Tooling is Node and Google Chrome only (`playwright-core`): no uv, no Python.
- **A new game brings three tests, no more without a reason**: a unit test of its questions, one full round at 360×640 with a wrong answer in it, and its screens in one size check (360×640, 640×360, 130 % text). Test in the browser only what a unit test cannot see; never repeat a flow per language, theme or size.

## New ideas
- When brainstorming new games or interactive lessons, check the references in `docs/DEVELOPMENT.md` → "Ideas & references" (e.g. the Marble curriculum) for topics and skills.
- **Aprenem lessons** (`learn/<unit>/`, catalogue `MELLIS_LEARN` in `games.js`) follow what the girls study at school (in Catalan) and always go explore (tap & listen) → do (interactive task) → check (Mellis rule) → reward (cards for the unit album). Keep unit data in one shared file so later lessons extend the same cards.

## Other conventions
- Languages CA / ES / EN everywhere (`Mellis.t({ca, es, en})`); Catalan forms are feminine where they refer to the girls.
- **Catalan comes first**, then Spanish, then English: write the Catalan line as its own text, never as a translation. It follows the Balearic written standard (jo cant, feim, jugau, horabaixa, moix, cercar; articles el/la, en/na for people and characters, tenc, varen + infinitive), general Catalan when in doubt, and it must read well aloud: words, not symbols or abbreviations.
- Touch-first: big targets, no keyboard, works at 375 px wide.
- **Light and dark**: the lab follows the device's dark setting. Use the colour tokens in `shared/styles.css` (`--text` for text, `--surface` for white boxes, `--on-light` for text on bright fills; `--ink` is the outline colour) instead of fixed colours, put a light and a dark `theme-color` tag in every page, and check new screens in both.
- New game: folder `games/<id>/`, entry in `games.js` **with a `shelf`** (hub shelf by school subject, see `MELLIS_SHELVES`) **and a `guide` text** (one or two short sentences for families, CA/ES/EN: what she does + what it practises; shown on `families/`, which lists every game automatically), files added to `PRECACHE` in `sw.js` (a new release renames `CACHE`).
- **Every game has a host**: put `data-host` on the element that holds its character and group the eyes in `<g class="eyes">`. The shared code (`shared/app.js`) makes it breathe, blink, watch the finger, hop on a tap, dance on a right answer and wobble on a wrong one. Don't re-implement these per game. Things that move from A to B use `Mellis.fly()`.
- **Puppet Show units**: each English school unit is one file in `games/puppets/units/` (see the header of `units/units.js`): `id` (never rename: it keys saved stamps), `order` (newest = highest), poster, backdrop, costume and scene makers built with the shared templates. Add its `<script>` in `games/puppets/index.html`, its PRECACHE line in `sw.js`, and its costume in the `puppets` reader of `shared/rewards.js`.
- **Collections**: a game with something to collect gets a reader in `shared/rewards.js` (name, total, items). The hub ring and the trophy room (`trophies/`) then show it with no other change. Update the reader when the game's collection grows.
- Commits use the GitHub noreply email (repo-local git config), never a work address.
