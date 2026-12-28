# Development

How Laboratorio Mellis is built, released and tested. Back to the [README](../README.md). The project rules for every change (the Mellis rule, small phones, changelogs) are in [`CLAUDE.md`](../CLAUDE.md).

## Structure

Plain HTML/CSS/JS, with no build step.

```
index.html          hub
app.json            what the app is (name, colours, languages, prefix, costume anchors): the source of the head tags, manifest and README header
kit/                the RV Labs kit, vendored from rvlabs-skeleton (never edit; see below)
games.js            game catalogue: the houses of the island (+ guide texts for families/)
families/           guide for families
world/              L'illa de les Mellis, the rewards world: the land she travels, corners, the parcel's arrival; corners/<id>.js and <id>-scene.js, two per joined game (WORLD.md); house/ the twins' house, postcard.js the 📷
shared/world.js     its rules, what it saves and M.world, for the hub, the games and the island
trophies/           only an old address: it opens the island
data/news.json      kid-friendly news (hub 🎁 button; rvlabs.app reads it too)
speech/            the twins' recorded voices: config.json (the voices), phrases.mjs (what is recorded), cards.mjs → cards.json (which clips belong to one page), manifest.json, ca/, es/ and en/ (the clips)
speech/catalan/     the Catalan recorder, on the family's Mac only (npm run speech:ca), and takes.json, its notes on each clip
speech/lively/      the Spanish and English one, also there only (npm run speech:es, speech:en)
speech/puppets/     the voices of the puppets of the English theatre: lines.mjs (who says what) → parts.json (which clips belong to a play or a unit), cast.json (how each voice sounds), manifest.json, their recorder (npm run speech:puppets) and a folder of clips for each voice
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

The behaviours every RV Labs app shares live in `kit/` (global `Kit`), vendored from the `rvlabs-skeleton` repo and checked by `kit/tools/check.mjs` against `kit/MANIFEST.json`: never edit it here. To take a new kit version, run `node scripts/sync.mjs <path to this repo>` from the skeleton, add any new file to `PRECACHE`, and run `npm test`. Every page that loads `shared/app.js` first loads `kit/kit.css` and `kit/core.js`, `turn.js`, `update.js`, `install.js`, `i18n.js`, `footer.js`, `backup.js`, `season.js`, `secrets.js`, `speech.js` and `sound.js` (all but Ràdio Mellis, whose page stays as it was); the families page also loads `share.js`; the hub also loads `kit/intro.js` in its `<head>`.

`shared/app.js` sets the kit up (`Kit.config` with the `mellis` prefix) and keeps `window.Mellis` as the games' one entry point: `M.t`, `M.setLang` and the language switch run on `Kit.i18n` (the language is still saved as the plain string `mellis.lang`; `M.mountControls` puts the kit's switch, `L.switcher`, in its own empty `.langs` element with the mute button beside it, and the flags are only CSS on the kit's buttons, through the `--kit-langs-*` tokens; every speech bubble is the kit's `.kit-bubble` with a `data-tail` aimed at its speaker), `M.busy`, `M.install`, `M.installHelp` and `M.standalone` on `Kit.update` and `Kit.install`. The kids' What's new stays the lab's own (its items in `data/news.json`, read aloud, with play buttons and NEW! stickers), and so does the families page.

`app.json` describes the app. `node kit/tools/app-json.mjs --write` rewrites the marked parts of `index.html`'s head, `manifest.webmanifest` and the README header from it; `npm test` fails if they disagree.

- **A phone on its side** (`kit/turn.js`, on every page): the twins ask to turn it, with the colours and the size of `.kit-turn` in `shared/styles.css`. Under it time stands still, in one place, `shared/app.js`: `setTimeout`, `setInterval`, `performance.now()`, the frames, the animations, the sounds, the music and a line of the phone's voice stop at the same moment and go on from there, so a game has nothing to do (only on a phone: a tablet or a computer keeps the browser's own). Two things are a game's own: a **recording** stops on `kit-turn` (`e.detail.up`) and says what becomes of what she had said; and a time that must not run is measured with `performance.now()`, never `Date.now()`, which goes on. Què tenc al cap? puts `data-sideways` on `<html>` while its rounds last.
- **Costumes** (`Kit.season`): from 1 December to 6 January the twins wear Santa hats, and other dates have their own: the lab's birthday (12 October, the first release; `birthday` in `app.json`), New Year, Sant Jordi, Halloween and summer (see the top of `kit/season.js`). Each twin is one anchor in `app.json` → `costume` (`.kid:not(.kid-b)` and `.kid-b`, with per-season tweaks), and every `svg.mascots` on any page is dressed, including ones drawn later. `?season=halloween` (or `none`) in the URL forces one. `npm run costumes` writes `costumes.png`, every season on every pose: look at it, light and dark, after any change to the twins.
- **Backup** (`Kit.backup`): on the families page only, out of the girls' way. The file holds every `mellis.` key (settings, games played, news seen, every game's progress and collection, the craft board's photos); the import shows what the file holds (games played, prizes of the island: `M.world.held()`, with the ones an older file would bring over) and asks before replacing. The Ràdio Mellis shows (IndexedDB) go in too, through the kit's `collect` / `restore` hooks (`shared/app.js`): the newest ones up to 20 MB of audio and cover photos, put back in one transaction.
- **Sound** (`Kit.sound`, kit 1.3): the twins' jingle is in `app.json` → `sound` (two voices in thirds on a xylophone: `wood`, two semitones up). `shared/app.js` starts it with the lab's mute, the lab's own AudioContext and the music's duck, and plays it through `M.moment(name, { hush })`: the jingle when the twins are tapped on the hub (`M.playfulMascots(el, onReact, { jingle: true })`), `win` from `M.sounds.win()` (the end of every game and lesson; it ends on the jingle, and the win screen's stars drop without notes), `notice` when What's new opens or the sound comes back on. Moments only: ordinary taps (flags, 🔇, 🎵, cards, menus) are silent; the games keep their own effects (`M.sounds.match`, `ohoh`, each game's noises). `M.speak` waits for a kit sound still ringing (`Kit.sound.left()`), so the twins never talk over their jingle. Android vibrates with these moments (never muted, never with reduce motion).
- **Share a prize** (`Kit.share`, kit 1.3): on the families page (the grown-ups' place). The card shows the twins cheering in today's costume with a prize of the island beside them, its stars, its name and its game, and a name only when a grown-up types one for the card (never saved). `Mellis.trophyCard('<game>/<prize>', name)` (families.js) builds what goes on it.
- **Secrets** (`Kit.secrets`, hub only): five quick taps on the twins say a secret line (CA/ES/EN, in the twins' voice); the Konami code, or a long press on the version line, rains cheering twins in this season's costume. Every tap still makes a face, and the twins' own many-taps party stays. Never on a game or lesson page (busy).

## The twins' voice

`M.speak(text, lang, opts)` (in `shared/app.js`) says every line. With `kit/speech.js` loaded (every page loads it before `shared/app.js`), a line whose every sentence has a recording, in Catalan, Spanish or English, plays the clips through `Kit.speech.say`; any other line (one with a sentence not recorded yet, a line built at run time such as a name or a time, a character's voice with its own rate or pitch, anything on Ràdio Mellis) is read whole by the phone's voice: rate 0.85, pitch 1.1, a Spanish voice for Catalan when the phone has no working Catalan one. The phone's voice is the one picked on the families page (`Kit.speech.section`), else the kit's best (natural and enhanced voices first, Apple's robotic ones last). Mute (`M.setMuted(true)`) and `M.hush()` stop a clip mid-line.

- **What is recorded:** `speech/phrases.mjs` reads every fixed text in the three languages (`ca: '…'`, `es: '…'`, `en: '…'` and `L(ca, es, en)`, without `{n}` or `${…}`) of the hub, the Mellis rule, the island and the scripts of every game and lesson in the catalogue (`games.js`: a new game or lesson is recorded with no change anywhere; only the ones in `NOT_RECORDED` at the top of `speech/phrases.mjs` are left out, each with its reason: Ràdio Mellis; Contes en veu alta, which says nothing of its own; and the puppets, who have voices of their own, below), plus every What's new item read as one line. Each is keyed in the form `M.spoken()` gives (emoji, ¡ ! ¿ « » “ ” " … and **bold** dropped, but a ! or … between two sentences becomes a full stop, so «¡Oh, oh! ¡No quedan corazones!» is two sentences and never one run-on), the same function for the recording and for the app. A page passes its line through `M.spoken()` when it wants it plain; never strip ! by hand (`scripts/validate.mjs` fails on it, as it does on a game missing from the recordings). **The cards** (the facts, questions and answers of the lessons, La baralla de la Pica and La impremta boja, from their `*-data.js` files) are recorded in the languages listed in `"cards"` in `speech/config.json`, all three today. Most are built at run time from a card's words («La vaca» + «és herbívora: menja plantes»), so each of those pages lists its finished lines in `window.MELLIS_LINES()`, next to the code that says them, and `speech/phrases.mjs` runs it with no browser. **A new way to say a card goes in that list too**, or the phone reads it. The Catalan also has the words the Cheetah asks her to listen to (`M.recorded(text, lang)` tells a game that a text would play clips).
- **English words on a Catalan or Spanish screen:** the words of El bosc de la Nou's English deck and of the Pica's words deck are recorded (each page's `MELLIS_LINES()` gives them in English), and that one clip is fetched when the word is said, on any screen. L'escola dels monstres keeps the phone's voice for all its English, because its orders are put together at run time (thousands of them) and one voice must say the whole game: it passes a `rate`, which means the phone's voice.
- **The voices** are in `speech/config.json`, all `"provider": "external"` (kit 1.7), so `kit/tools/speech.mjs` never records nor removes a clip: Catalan, F5-CaTTS (below); Spanish, Chatterbox Multilingual es-es; English, Ming-3.0-tts with one of its own voices. The family chose them by ear: changing a voice or its settings records everything again.
- **Recording** is done by hand on the family's Mac: `npm run speech:ca`, `npm run speech:es`, `npm run speech:en`; then commit `speech/`. GitHub cannot run these voices, and nothing else needs them. After changing a line, its sentences have no clip until they are recorded: the phone reads that line, and `npm test` warns with the count, never fails (`kit/tools/speech.mjs --check`; it does fail on a clip missing from the disk, an empty one or a stray file). `npm run speech` needs no voice: it only writes `speech/cards.json` and `speech/puppets/parts.json` again, after a line is added, changed or moved (`scripts/validate.mjs` fails while one is out of date); the recorders do it too.
- **What a phone downloads:** about 9 s after a page opens, the clips of the language in use, and only those, come down in the background into their own cache, `laboratorio-mellis-speech`, kept across releases, so each comes once: the hub's and the shared lines (under 3 MB a language: keep them under about 4) from any page, and what each game, lesson or the island says, cards included (up to about 2.5 MB a page, 5 the island), only when that page is opened, that page's first. So a new game never makes the first download bigger. `speech/cards.json` says which are which, for the three languages together (`shared/app.js` gives `Kit.speech.preload` the list). With the phone's data saver on (Android) nothing comes down by itself: each clip arrives when it is said. `sw.js` leaves that cache and the clip requests alone.

### The Catalan voice

The voice the family chose by ear: **F5-CaTTS Small** (BSC-LT, the Barcelona Supercomputing Center) speaking like the public sample voice of its own model card, `caf_07803` from OpenSLR 69. It needs Python and a big model, so it is recorded with its own tool, by hand, on an Apple Silicon Mac. Nothing else needs it.

```bash
npm run speech:ca -- --setup      # once: 13 minutes on a good connection, 4.5 GB in ~/.cache/rvlabs-speech/f5-cattts, nothing in the repo
npm run speech:ca                 # records the new and the changed lines, takes out the clips nothing says any more
npm run speech:ca -- --dry        # what it would record and what the voice would be given to say
npm run speech:ca -- --doubts     # the clips to listen to; then --keep <key>, or --redo <key> for another take
npm run speech:ca -- --odd        # records again the clips that are higher, louder or quicker than the rest (--dry only lists them)
npm run speech:ca -- --only f.txt # only the lines of a file
npm run speech:ca -- --last games/press  # that page after everything else
npm run speech:ca -- --clean      # only takes out the clips nothing says any more (needs no voice)
```

- **Setup** installs `uv` 0.9.18 from the system's `python3` (Xcode command line tools), Python 3.12.12, the exact packages of `speech/catalan/requirements.txt`, and fixed versions of the model, the vocoder, the reference clip and the recogniser, each checked by its SHA-256. To remove it all: `rm -rf ~/.cache/rvlabs-speech/f5-cattts` (`RVLABS_SPEECH_CACHE` moves it). Recording sends nothing anywhere.
- **The sound is settled:** `voices.ca.settings` in `speech/config.json` (speed 0.9, cfg 1.2, 32 steps, first seed 7, loudness 0.1 RMS with peaks at 0.89) is what the family listened to. Changing any of it records everything again.
- **What the voice is given** (`speech/catalan/words.mjs`): each sentence with the punctuation it is written with (the app looks it up without its ! and …), numbers in words with the gender of what they count and the forms of Mallorca (desset, devuit, denou), and no word in capitals. A 1 or a 2 before a noun it does not know stops the recorder: add the noun to its list. `voices.ca.respell` in the config respells a word for the voice only.
- **The check:** a Catalan recogniser (projecte-aina's conformer transducer, on this computer) listens to every take. It is compared by sound, not by spelling, together with how long it lasts and any silence inside. A doubtful take is tried again with up to five seeds and the best is kept; if it is still doubtful it is noted in `speech/catalan/takes.json` for a person to listen to. After a long session, `--odd` (`speech/odd.mjs`) compares every clip with the rest, so that none sounds like another person (pitch: never more than about half an octave from the middle).
- **The recorder itself** (`speech/recorder.mjs`: what is missing, the takes, the check, the clip, the lists) is the same for the three languages and the puppets.
- **Its clips** (`speech/ca/`) play through the kit like the other two languages'. Commit `speech/` after recording.

### The Spanish and English voices

Chosen by ear too, and livelier: an exclamation is said with more life than a fact. **Spanish** is Chatterbox Multilingual es-es speaking with the voice of the Catalan recordings; **English** is Ming 3.0 with one of its own British voices. The same commands and options as the Catalan one, with `speech:es` and `speech:en` (`speech/lively/`); `npm run speech:es -- --setup` sets both up, once, after the Catalan setup (about 8 GB in `~/.cache/rvlabs-speech/lively`).

- **What they are given** (`speech/lively/words.mjs`): numbers in words (112 digit by digit, a year as a year), the opening ¡ and ¿, and a list of words they misread, spelt as they sound («Drach» → «Drac»): add a word there, and only its lines are recorded again.
- **The check** adds two things to the Catalan one's: a wave cut flat at the top (it crackles) is never accepted, and a flat exclamation gets up to two more tries. The recogniser is Whisper large v3 turbo.
- About 3 seconds a take in English and 6 to 20 in Spanish: with everything to record, a day or so for the two. One voice at a time on a Mac with 8 GB.

### The puppets' voices

In the English theatre (`games/puppets/`, and its corner on the island) every character has a voice of its own, twelve in all, and a line two of them say is two clips.

- **Who has which:** `ROLE_VOICE` in `games/puppets/plays-data.js`, the one table the game and the recorder read (role → `voice`, and the pitch and rate the phone's voice gets for a line with no clip). Two that speak in the same play never share one. A new role needs its line there.
- **What is recorded:** `speech/puppets/lines.mjs` runs the game's own files with no browser: the cues, lines and decoys of the plays, every word she can tap (the narrator), and all the scenes of the units can say, trying every way their dice can fall. So a new play or unit needs nothing, but **a new thing a puppet says goes in the data** (`plays-data.js`, `units/`, `voices.js`), never in the code that says it. `node speech/puppets/lines.mjs` prints how much each voice says. A line with her puppet's name is always the phone's.
- **In the app:** the game says every line with `PuppetVoices.say(role, text, { mouth, start, then })` (`games/puppets/voices.js`), which is `M.speak(text, 'en', { voice, rate, pitch })`. For the kit each voice is one more language (`puppet-wolf`…), so mute, `M.hush()`, the music and the cache are the same as for the twins. The mouth follows how loud the clip is, worked out once when the line starts. `recRate` bends only what she records, never a clip.
- **What a phone downloads:** `M.cast('pigs')` brings the clips of a play or a unit when she opens it (under 3 MB each), never the whole theatre; the rest, and the island's, arrive when they are said. The surprise mix brings only what all puppets say.
- **Recording:** `npm run speech:puppets`, after the setup of the English voice (the same model). The options of the others, and `--voice wolf,fox` for only those voices (`--keep` and `--redo` need one). How each sounds is in `speech/puppets/cast.json`, explained at the top of `speech/puppets/record.mjs`: one of the model's two really British voices says the line, then the line takes the colour of an invented voice (`speech/puppets/cast/`, clips made from a description, nobody's real voice) with Chatterbox's sound model, so the accent stays British; then the speed (`speech/lively/shape.py`). Voices invented directly by a model came out American: check «can't», «hot» and «water» before changing one. Changing one voice there records only that one again.

### Licences, and what the site must say

- **Catalan:** the model is under the AI Pubs Open RAIL-M licence: it claims no rights on what it says, but asks that machine-made content be clearly labelled as such.
- **Spanish:** the model ([Chatterbox Multilingual es-es](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es), by Resemble AI) is under the MIT licence.
- **The reference voice of both** is a public one from OpenSLR 69, under CC BY-SA 4.0 (© 2018, 2019 Google): it asks for the credit, the licence and that the change is said, and the Catalan and Spanish clips are shared under the same licence.
- **English:** the model ([Ming-3.0-tts](https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B), by inclusionAI) is under the MIT licence, and the voice is one of its own.

All of it is in the credit under the voice picker on the families page (`VOICE_CREDIT` in `families/families.js`, tested): **do not remove any part of it.** `speech/catalan/LICENSE.md` and `speech/lively/LICENSE.md` say the same beside the recorders. Never say or guess who a voice is, and never put the reference clip or its text in the repo.

## Installable app

It's a PWA: `manifest.webmanifest` + `sw.js` (offline cache) + `icons/`. On Android/Chrome the hub shows an "Install" button when the browser can prompt. The families page (`families/`, for the parents) has an *Install it as an app* section: its button opens the browser's prompt where there is one, and elsewhere shows the steps by hand, the iPhone ones on an iPhone or iPad (Share → *Add to Home Screen*) and the browser-menu ones everywhere else (`M.installHelp()`, on `Kit.install`). Its wording is the lab's own, set with `Kit.strings` in `shared/app.js`.

`sw.js` serves pages and code network-first (cache fallback offline or after 3 s), so a deploy shows on the next page open. The new worker calls `skipWaiting()` when its cache is full, and again 1, 3, 8 and 20 s later if it is still waiting: Chrome sometimes loses the first call when the old worker is just answering a page, and then both caches stayed and the old version went on. **It never downloads in front of her on the island**: on a first visit straight to the island the worker is registered only when she has let it be for eight seconds (never in the first twenty), or the page is hidden, or any other page is opened (`whenQuiet` in `shared/app.js`); and while the island is on the screen an install goes one file at a time with a rest in between, twelve at a time otherwise. An install cut in the middle goes on from where it was. Until it ends there is no offline, and nothing else changes. The app checks for a new version whenever it comes back to the screen; when a new version takes over, the page reloads once, but never while it is busy: a game or lesson page counts as busy the whole time it is open (it never reloads mid-play and gets the new code on the next page open), the island counts as busy while she is touching it, and `M.busy(true)` … `M.busy(false)` lets any page say so itself. Only the very first install (a page that loaded with no worker) is not a reason to reload: a release during that first session still reloads the hub. The hub footer shows the running version (`VERSION` in `shared/app.js`). The cache is named after it, `laboratorio-mellis-<VERSION>`, so every release changes `sw.js`; the new worker deletes every older cache when it takes over.

## Adding a game

1. Create `games/<id>/index.html`. Copy an existing game for the top bar and the shared scripts.
2. Add an entry to `games.js` and follow the Mellis rule (`Mellis.round()`).
3. Give the game a host: put `data-host` on the element that holds the character and group its eyes in `<g class="eyes">`. It then breathes, blinks, watches the finger and reacts to right and wrong answers with no extra code. No character of its own? Use the twins (`<div class="mini-twins" data-host>` + `Mellis.mascotsSVG('wave')`).
4. Add its files to `PRECACHE` in `sw.js` so it works offline from the start.
5. Use only relative paths. The lab is served from the root of its own address, `https://mellis.rvlabs.app/`, and locally from a folder too.

### Adding a mystery to Agència de detectives

A mystery is a line in `stories` (`games/detective/cases.js`: id, item, title, ending) **and** a scene with the same id in `games/detective/plays.js`, which says who moves where and when (`stage.js` explains the verbs; `props.js` has the things), and its goodbye in `DBeats` (same file). The scene is written on a 0–100 square and `stage.js` keeps everyone inside a safe area; a thing that goes with another (a crown, a wheel) says so with `on`. The six mysteries of a place are its six folders in the casebook (`book.js`), which counts them: a seventh changes the grid and the prizes (`PRIZES`). A kind of clue lives in four places: `clues.js` (what it says and its task), `traces.js` (how it looks), `puzzles.js` (its screen and example) and, if it writes something on the suspects' cards, `dress()` in `cases.js`. `node scripts/test-detective.mjs` fails if a mystery has no scene, or a case has more than one possible culprit or a clue it does not need.

## The intro

The hub (`index.html`) opens with a short intro: the twins drop into the lab, bubbles fizz and the name pops in, about 2 seconds in all. A tap anywhere skips it.

- It plays once per app open: `kit/intro.js` in the `<head>` checks the `sessionStorage` key `laboratorio-mellis.intro` before the first paint and adds `kit-intro` to `<html>`; `kit/kit.css` then hides the hub until the intro layer is on screen, and the kit swallows the tap that skips it. A 3-second safety timer removes that class whatever happens. `Kit.intro.play` shows the lab's own intro layer.
- It never plays with *reduce motion* on (the app has no other calm setting), not even with `?intro` in the URL, which otherwise forces it for testing and screenshots.
- After it ends, the layer fades out with `pointer-events: none` and is removed, so it never blocks the hub. The tap that skips it is swallowed, so it never opens the door underneath.
- Games never show it: it lives only in `index.html`.

## The door of the hub and the way home

- The hub has one door, `#world-door`. Its picture is drawn in `index.html` and loads nothing of the land: the coast is `COAST` of `world/land/regions.js` and `PLOTS` are its plots, both with z × 0.74 and rounded to the unit (`scripts/test.mjs` fails when they stop being the same, and prints the line to paste). A new game appears on its plot by itself. In the browser tests, the hub is ready when `#wd-houses .wd-pin` is there.
- The sea never breaks on the way in: `world/index.html` stands on the colour of the door's sea at that hour (`--door`, the same three as `--sea` in `.world-door`) until the land is painted. Change one, change the other.
- «Novetats» in the footer hides while the news banner is up: one way to them at a time.
- On a first visit the hub brings the files `world/index.html` names once it has loaded, so the island opens at once; not on a phone that saves data, nor when the service worker already has them.
- **🏠 in a game or lesson is a plain link to its house**, `../../world/index.html#<id>` (`scripts/validate.mjs` checks every page). `shared/app.js` only takes care of the history: if she came from that house it goes back to it, otherwise the house takes the game's place, so the phone's back button never brings her into a game she has left. A page that uses 🏠 as its own ⬅️ calls `preventDefault()` and is left alone. The 🏠 of the island and of the families page go to the hub.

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

Dev tooling only: Node and Google Chrome, with `playwright-core` as the one dev dependency (`npm install` once). The one exception is the recorders of the voices, in Python, on the family's Mac only, whose environment lives outside the repo (above). The app itself has no dependencies.

**When:** `npm test` once before every commit. After a release, only the `--live` smoke check below. Nothing else is routine.

- `npm test` (`scripts/run.mjs`) runs two scripts at a time (one, with fewer tests in parallel, on a computer with less than 12 GB) and prints the seconds of each. Two runs on one computer wait for each other, so agents do not slow each other into failing. GitHub runs the same command, with a limit of 10 minutes for the whole job. Its computer is slow and has no graphics card, so there, and only there, up to four browser tests per script get a second try, at the end, one by one and in real time (`scripts/pool.mjs`); the log says "second try" with the reason, and one that shows up often should be mended.
  - Without a browser, about two seconds: `scripts/validate.mjs` (version, cache, `PRECACHE`, fonts, catalogue, news, CA/ES/EN texts), the kit's own checks (`check.mjs`, `app-json.mjs`, `speech.mjs --check`: the clips are sound, and how many lines have none yet, as a warning), and the unit tests `scripts/test.mjs` and `scripts/test-detective.mjs` (questions, deals, stories, clues).
  - In real Chrome: `scripts/test-browser.mjs` (full rounds, the Mellis rule, screen sizes, backup, offline and updates), `scripts/test-phone.mjs` (an iPhone and an Android phone, touch only: every page opens and fits), `scripts/test-detective-browser.mjs`, `scripts/test-pum.mjs`, `scripts/test-speech.mjs`.
- **What a new game brings:** a unit test of its questions (every question has a right answer, and a wrong one is possible); one full round at 360×640 with a wrong answer in it; its screens in one check at 360×640, 1280×720 and 130 % text. Anything more needs a reason: a bug that really happened, or something of hers that could be lost.
- **What has no test, on purpose** (look at it when you change it): costumes (`npm run costumes`), the hub's secrets, the speech bubbles, the look of the share card, the jingle's timing, reduced motion in the intro.
- Wait for something to appear, never for a fixed time; a test that needs a real clock (a timer game) leaves seconds of slack, because GitHub's machine is slower.
- **Time goes three times as quick** in `scripts/test-browser.mjs` and `test-phone.mjs` (four in `test-detective-browser.mjs`): `faster()` in `scripts/pool.mjs` speeds up the page's timers, clocks, pictures and animations, so what she sees is the same, only shorter, and `page.waitForTimeout(ms)` counts in the page's time too. A test asks for another pace with `{ pace: 1 }`: a real finger that holds or drags something with a weight of its own, a layout that must settle, what is measured in real seconds. The tests called "first visit: …" go at 1 unless they say `pace: 3`. Sound and recordings always keep real time. Something that is on the screen for less than two seconds is waited for with `page.waitForFunction` (it looks at every picture), never with `locator.waitFor` (it looks every half a second and may miss it).
- `ONLY=<words> node scripts/test-browser.mjs` (or `test-phone.mjs`, `test-speech.mjs`) runs only the tests whose name has those words (`ONLY='a|b'`: these or those); `SLOW=1` lists what each one took; `JOBS=1` runs them one by one; `CPU=4` (only `test-browser.mjs`) makes the processor four times slower, to see that a new test waits for the right thing.
- `node scripts/test-phone.mjs --live https://mellis.rvlabs.app/` is the smoke check after a release: loads on both phones with no errors, the service worker serves the new version's cache, the kit is there.

## Run locally

```bash
npm start
```

Then open http://localhost:8769/ (`scripts/serve.mjs`, no other tools). `python3 -m http.server 8000 --directory ..` and http://localhost:8000/laboratorio-mellis/ still work too.

## Ideas & references

Sources to check when we brainstorm new games or more interactive lessons:

- [Marble curriculum](https://withmarble.com/curriculum/): a well-structured kids' learning curriculum. Use it to pick topics and skills for new games and lessons.
