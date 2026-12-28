# Laboratorio Mellis: spec

What the app is today, written from the code (v1.43.0). The project rules for every change are in `CLAUDE.md`; how it is
built, released and tested is in `docs/DEVELOPMENT.md`; every game and lesson is described in `docs/GAMES.md`.
The shared RV Labs rules are in the `rvlabs-skeleton` repo (`docs/CONVENTIONS.md`); where this app differs, this page says so.

## Goal
1. **Learning games for two 7-year-old twin girls**, played on a phone or tablet: numbers, words and stories, English and
   the world around them, one region of the island for each school subject. Most of the value is here.
2. **Guessing never pays** (the Mellis rule): every game teaches, and a wrong tap costs something.
3. **Families can follow along**: a guide that explains each game, and an island where her prizes live.

## Decisions

| Topic | Decision |
|---|---|
| Audience | Two girls of 7, and their family. Public on GitHub Pages; no accounts; everything stays on the device. |
| Repo | `grojasv/laboratorio-mellis` → `https://mellis.rvlabs.app/`. Pages from `main`, no build step, relative paths only. |
| Layout | A hub (`index.html`) with one folder per game (`games/<id>/`) and per lesson unit (`learn/<unit>/`), plus `world/` (the rewards) and `families/`. Shared code in `shared/`. |
| Languages | CA / ES / EN everywhere (`Mellis.t({ ca, es, en })`). The first open follows the phone (kit 1.5, the RV Labs rule): the first of CA, ES and EN in the phone's languages, else **English** (accepted by the owner on 2026-12-07; before 1.46.2 it was Catalan). Catalan stays the source language of the content (`<html lang="ca">` before the script runs). Catalan forms are feminine where they refer to the girls. *Differs from the skeleton, where ES is the source.* |
| Mascots | Two twin scientists in lab coats and goggles (pink and purple), with no names of their own, so the `<title>` is the app's name alone. Drawn in `shared/app.js` (`Mellis.mascotsSVG(mood)`); each game also has its own host character. *The skeleton keeps the mascot in `mascot.js`; here it stays in the core.* |
| The Mellis rule | 3 hearts per round; a wrong answer breaks one, sounds like a stumble and pauses 2 s, with no hint; the 2nd miss on the same question shows the answer; hearts left = stars, ⭐⭐⭐ = a golden reward; 0 hearts = the round restarts with new questions. Shared as `Mellis.round()`. Exceptions: Memory-style games, social-emotional stories, creative and family activities, and games the family judges (Què tenc al cap?: 3 hearts per timed turn, a pass costs one, stars from the family's total) (see `CLAUDE.md`). |
| Small phones | Upright only, from 360×640 (also at 130 % text, and 160 % at 390×844): the main action is on screen without scrolling, and nothing scrolls sideways. On its side a phone shows the twins asking to turn it; only the rounds of Què tenc al cap? are played sideways. Tablets and computers work both ways. |
| Sound | Effects and music made in the browser. Every line is read aloud: in the three languages, the fixed lines (the hub, What's new, the games' and lessons' instructions and praise) and the cards of the lessons, La baralla de la Pica and La impremta boja play recordings in the twins' own voice (Catalan: F5-CaTTS; Spanish: Chatterbox Multilingual; English: Ming-3.0-tts; recorded on the family's Mac with `npm run speech:ca`, `speech:es` and `speech:en`; about 30 MB a language, of which a phone gets under 3 MB by itself, only in the language in use, and the rest when a page is opened); everything else (lines not recorded yet, lines with a name or a changing number) is read by the phone's voice (Catalan falls back to a Spanish voice where needed), chosen on the families page. One mute for all (it stops a clip mid-line, a jingle too), plus a music switch. The twins have their own jingle (kit 1.3 `Kit.sound`, `app.json` `sound`): a tap on them on the hub, and at the end of every game and lesson inside the kit's `win`; ordinary taps are silent, the games keep their own effects, and a line always waits for the jingle. Ràdio Mellis uses the phone's voice only. |
| Look | Pastel lab, light and dark (follows the device), Fredoka (served by the app, `shared/fonts/`), ink outlines. The twins wear seasonal costumes (`Kit.season`: Santa hats from 1 December to 6 January, and more). Motion is skipped with *reduce motion*. |
| Offline | A service worker caches every file of every game (`PRECACHE`), so the whole lab works offline after the first visit. |
| Releases | One version in `shared/app.js`, `CHANGELOG.md` and the cache name `laboratorio-mellis-<version>`; kid news in `data/news.json` only when the girls would notice. |
| Shared kit | The RV Labs kit (`kit/`, vendored from `rvlabs-skeleton`, never edited here) runs languages, updates, install, the intro decision, the hub's version line, costumes, backup and secrets. `app.json` describes the app and is the source of the head tags, manifest and README header. The kids' What's new stays the lab's own. |

## Screens
- **Hub** (`index.html`): the intro (the twins drop into the lab, about 2 s, once per app open), the twins with a speech
  bubble (tap for jokes and facts; tap the twins for faces, five quick taps tell a secret, many taps start a party; the Konami code or a long press on the version rains twins), the 🎁 news banner when there is news,
  and **the door to L'illa de les Mellis, the one way in to every game**: Mallorca seen from the sky, at the real time of day, with a sign on the house of each game,
  the last prize she won waving, 🎁 under the balloon when a parcel waits and NEW! when a new game has come. It is always whole on the first screen. A tap: the twins fly in
  with their balloon while the island fills the screen (about 0.6 s; with reduced motion it just opens). Under it, the footer: What's new, Install, For families, the version and RV Labs.
- **Games** (`games/<id>/index.html`): Numbers: El bosc de la Nou, El calendari d'en Full, Laboratori de pocions,
  El mercat de la Guardiola, Rellotgeria Tic-Tac, El circuit de na Chita. Words and stories: La impremta boja, Agència de detectives,
  Contes en veu alta, Passaport lector. English: L'escola dels monstres, Teatre de titelles. Family time: Taller Mellis,
  Ràdio Mellis, Pop, pam, pum!, Què tenc al cap?. Each has a top bar (🏠, which goes to the game's own house on the island, title, languages, mute), usually a level picker, the game, and a win screen.
- **Aprenem lessons** (`learn/<unit>/index.html`): Els animals, El cos humà, El meu poble, Bons amics. Each unit:
  explore (tap and listen) → do → check (Mellis rule) → reward (cards for the unit album; El cos humà: a prize of its corner on the island).
- **Per a famílies** (`families/`): what the lab is, install it as an app, the phone's voice to use (`Kit.speech.section`), a backup of everything saved on this device (save a
  copy to a file, restore it here or on another phone), share a prize as an image card (the twins, the prize, its game; a name only if one is typed for it, never saved), every game with its guide text, tips, share the lab's link.
- **L'illa de les Mellis** (`world/`): the one rewards world. One land she travels with a finger, with five regions (one per school subject) and one corner per game; a finished round
  brings a prize to the door of its corner by balloon, and one tap opens it (⭐ it arrives, ⭐⭐ its trick, ⭐⭐⭐ golden, and a golden one can visit other corners). Games join one by one
  (`corner` in `games.js`); each has its plot from the start, and the ones that have not joined still sleep there. Rules, the land, contract and test addresses: `docs/WORLD.md`.
- **What's new**: a pop-up on the hub with the kid news, read aloud.

## Data
All content is in plain scripts that set a global; there are no JSON files. `scripts/validate.mjs` checks the formats below.

### `games.js`: the catalogue
```js
window.MELLIS_GAMES = [{                    // the games (MELLIS_LEARN: the Aprenem units, same shape)
  id: 'potions', shelf: 'maths', path: 'games/potions/index.html', icon: '🧪', color: '#2ec4b6',
  name: { ca, es, en }, tagline: { ca, es, en },
  guide: { ca, es, en },                    // one or two sentences for families: what she does + what it practises
  plot: 2,                                  // its place on the island: a number of its shelf's region, never changed
  go: true,                                 // every game: its first round, that begins by itself with ?go=1, an easy one with no menu (CLAUDE.md)
  corner: 12,                               // only when it has joined L'illa de les Mellis: how many prizes world/corners/<id>.js has
}];
window.MELLIS_SHELVES = [{ id: 'maths', icon: '🔢', color: '…', name: { ca, es, en } }];   // the school subjects: the regions of the island and the groups of families/, in this order
```

### `data/news.json`: What's new, for the girls
The RV Labs file (the skeleton's conventions): the hub fetches it (offline from the service worker's cache), and rvlabs.app
reads it to show the newest lines in the lab's pane. A JSON array, **newest first**; `id` keeps increasing, never reused.
```js
[{
  "id": 40, "version": "1.39.0",            // version: the release it ships in (left out on 1–10, written after the fact)
  "date": "2026-12-04", "emoji": "🥽",
  "title": { "ca", "es", "en" }, "text": { "ca", "es", "en" },
  "say": { "ca", "es", "en" },              // optional: read aloud instead of text, when text has what a voice reads badly
                                            // (an address: the voice pauses at every dot); validate.mjs asks for it then
  "type": "game" | "change",
  "game": "calendar",                       // optional: a game id; type "game" puts NEW! on its card until played
  "path": "learn/…/index.html"              // optional: where its play button goes when it is not games/<game>/
}]
```

### Game content
- `learn/<unit>/<unit>-data.js`: each unit's lessons, items and drawings (`window.ANIMALS`, `BODY_UNIT`, `TOWN`, `FRIENDS`). El meu poble keeps only its texts and answers there; its deals are in `town-core.js`, its drawings in `town-art.js`, `town-ground.js`, `town-houses.js`, `town-inside.js` and in each mission's file.
- `games/reading/repair-data.js` (`MELLIS_REPAIR`): the strips and linking words of El conte desendreçat, two sheets (A, B) for every branch of every
  story, and in Catalan two more with other missing words (A2, B2); the format and the writing rules are at the top of the file and `scripts/test.mjs` checks every path. A new story needs its entry here.
- `games/reading/stories.js` (`MELLIS_STORIES`; three `questions` per story, the right option first), `games/radio/radio-stories.js` (`RADIO_STORIES`), `games/hat/hat-data.js` (`HAT_CARDS`: the cards
  of Què tenc al cap? that are not in an Aprenem unit file; written with `W(ca, es, en)`, never recorded: a card is never read aloud).
- `games/press/press-data.js` (`PRESS_BOOKS`: the 15 books of La impremta boja, pages of four lines per language (two per book in Catalan), each with its gaps, tiles and accepted
  orders; the format is at the top of the file; `node scripts/press-check.mjs` lists every order and filling to review).
- `games/memory/memory-data.js` (`NouData`): the 13 decks of pairs, the noises, the hampers of Què falta? and the songs of El camí que canta; opposites and rhymes are written
  for each language on its own (`OPPOSITES`, `RHYMES`), and each pair's `keys` name what no other pair on a board may repeat, so every card has one partner.
- `games/puppets/units/*.js`: one file per English school unit or extra topic pack (`extra: true`, negative `order`), registered with `PuppetUnits.add({ id, order, icon, name,
  poster, backdrop, costume, scenes })`; the format is at the top of `units/units.js`. `id` keys saved stamps: never rename. Folk-tale plays and the tap-a-word glossary live in `games/puppets/plays-data.js`.
- Every text is `{ ca, es, en }`, usually built with `L(ca, es, en)`.

### On the device (`localStorage`, prefix `mellis.`; the intro key in `sessionStorage`)
The prefix predates the RV Labs standard (`<repo>.`); moving it would need a migration of the girls' progress, so it stays (`prefix` in `app.json`).
A backup (families page) holds every `mellis.` key except `mellis.backupAt`, and in `extra.radio` the Ràdio Mellis shows (IndexedDB `mellis-radio`), newest first, up to 20 MB of audio and cover photos (base64). Family plays keep their five slots. Each paper story adds a `premiere` object (three reel indices and the passport authors at the time), three recorded takes or an empty array for live cues, and an optional `cover` JPEG Blob. On restore the open collection counts only the premieres that made it into the file.

| Key | What |
|---|---|
| `mellis.lang` | `ca`, `es` or `en` (plain string) |
| `mellis.muted`, `mellis.music` | `'1'` / `'0'` |
| `mellis.played`, `mellis.recent` | game ids ever played; the last 6, newest first (JSON; written, and read by nothing since the hub has no cards) |
| `mellis.news.seen`, `mellis.news.base` | the newest news id seen; the newest id when this device started (NEW! stickers) |
| `mellis.cards.album` | Pica’s 48 illustrated facts, by Wonder Card id (1 collected, 2 golden foil). The flying nest keeps four friend ids in `mellis.world.c.cards.s.crew` and the last place she flew to in `mellis.world.c.cards.s.stop` (`{ id }`, a card id). |
| `mellis.radio.draft` | One unfinished paper story (authors, reels, step, checks, recording position). Its optional takes and cover stay on this device in a single IndexedDB slot in `mellis-radio-draft`, outside the backup. If absent, resume at the first missing take. Cleared on a successful premiere or replaced when starting another story. The same database holds, under the id `play`, the one family play left half way (play, readers, parts, the lines already recorded): it goes when that play is saved, or when she starts another. |
| `mellis.radio.opened` | Ids of the family plays opened on this device (a new play wears NOU! until then) |
| `mellis.radio.premieres` | Number of saved paper stories (the shows themselves live in IndexedDB) |
| `mellis.radio.old` | How many premieres there were the first time the game opened with the lighthouse on the island, so that `before` in `games.js` counts only those. The lighthouse's own things (who is on the balconies, the plays done) are in `mellis.world` |
| `mellis.pop-pam-pum.records`, `mellis.pop-pam-pum.old` | Newest first, each song has a cover index (0–11), bpm (72 or 90) and three four-bit patterns in clap, knees, bass order (low bit = beat one); read-only by the island corner. `.old` snapshots cover indices from before joining L'illa de les Mellis so `before` in `games.js` migrates them once. |
| `mellis.reading.books` | Contes en veu alta, by story id: `{ path, q, sheet, fixed }`. `path` = the node ids of her last reading (missing in books from before it was saved: the game asks her what happened), `q` = the index of the question asked last, `sheet` = the repair sheet given last (`A`, `B`, and in Catalan `A2`, `B2`: the same strips with other missing words), `fixed` = the restored book, `{ path, sheet, stars }` (its stars never go down). `mellis.reading.done` and `.gold` stay as they were. The village on the island only reads them; its own things (`mix`: the pairs of stories she has mixed, `page`: where the book is open) are in `mellis.world` |
| `mellis.press.books`, `mellis.press.setup` | the printed books, `{ <book>: { ca, es, en: times printed, v: gatecrashers (0–3), g: 1 golden, c: 1 she caught a mistake herself } }`; the last level and page |
| `mellis.press.page` | the page in progress of La impremta boja (book, language, each line's answer, order, misses and jam, the step, whether the lever is down), or `null`: a reload comes back to it exactly and never saves a heart; emptied when the page is printed or the hearts run out |
| `mellis.press.old` | the printed books as they were before the first page printed with the workshop on the island, so that `before` in `games.js` counts only those. The workshop's own things (`shop`: who is at work, who is out and how, the ink, its colour, the prints already made) are in `mellis.world` |
| `mellis.world` | L'illa de les Mellis, every joined game in one key: the format's number (`f`), prizes and levels, the prize she chose, parcels still closed, each corner's own things, who visits whom, the last prize opened, the things she puts on the land and where they stand, what came over from the clock's old album, the cork board and the market's basket, and how much of the island has come out of the clouds (`u`: `n` steps won, `s` seen; none = all of it, as for who played before there were clouds) (`docs/WORLD.md`) |
| `mellis.postcards` | the postcards on the fridge of the twins' house, newest first, `{ id, date, img, at? }` (`img` = a small JPEG; `at` = where she left it on the door, `[x, y]` in %). Twelve at most; one goes only when she says so |
| `mellis.house` | the twins' house: `{ hats: [a, b], mag }`: the hat of en Capell each twin wears (0–11 or `null`; an older `{ hat }` is read as the same one for both) and where the fridge's ten magnets are (`[x, y]` in %, or `null`). Everything else in the house is read from the games |
| `mellis.crafts.board` | Taller Mellis: what is pinned, newest first, `{ id, craft, date, photo, cut, lv, prize }` (`photo` = a small JPEG, or `null` for the drawing; `cut` = where the photo lies under the window, `[x, y, size, quarter turns]`, missing until she cuts it out; `lv` = 1 made, 2 tried, 3 changed and tried again; `prize` = the prize of the island this craft brought, so another day goes on with the same one). No limit and never trimmed: a photo that does not fit waits for her choice, and about 60 KB always stay free for the other games |
| `mellis.cheetah.weak` | Up to ten missed maths or language-specific spelling skills, oldest first, with the last missed example. Up to two come back with new examples in a later race. |
| `mellis.potions.creatures`, `mellis.potions.gold` | Garden creatures and golden creatures, both still arrays of emoji. Garden friends can try inventions. |
| `mellis.potions.stars`, `mellis.potions.last` | The best stars of each recipe, `{ 1: 3, 2: 2, … }`; the level she played last. With `weak` they choose the level of the big button (`suggest` in `games/potions/recipes.js`). |
| `mellis.potions.effects` | Trick ids of the orders finished with ⭐⭐⭐: the shelf plays those stories again with their golden ending. |
| `mellis.potions.lab` | Ids of the materials she has already tried in the glass of the mixtures. |
| `mellis.potions.discovered` | Unique trick ids from completed customer orders. The invention bench offers the first ten spells from the start and the other six once discovered. The wood on the island keeps its own three things in `mellis.world.c.potions.s`: `smoke`, the spells of the last cloud (up to two), `did`, 1 once she has moved the cloud (the finger that shows how no longer appears), and `seen`, the big things of the wood she has seen, in order (the lamps of the garland). |
| `mellis.potions.bottles` | Invented potions, newest first. Each keeps `{name, color, trick, trick2, sound}` with three syllable indices, a hex colour, a trick id, a second one if she mixed two (missing in older bottles and in simple ones) and a sound index (0–5). Identical saves count once. |
| `mellis.potions.weak` | Up to 18 missed doses or shelf skills, oldest first. They come back until solved on the first attempt. Shelves use fresh numbers for the same trap or step and direction. |
| `mellis.shop.weak` | Up to 24 missed market calculations, oldest first. Up to two return in a later round of their level until solved on the first try. `mellis.shop.items` keeps the basket by emoji (1 bought, 2 golden): it is the 🧺 of her stall on the island (its price, Guardiola's money and the photos of the customers are in `mellis.world`). `mellis.shop.old`: the basket as it was before the first round won with the stall on the island, so what she had then can still come over (`before` in `games.js`). |
| `mellis.detective.solved`, `mellis.detective.gold`, `mellis.detective.outfit`, `mellis.detective.hidden`, `mellis.detective.nextStarter` | Agència de detectives: cases solved, solved with ⭐⭐⭐, the owl's suit, the decorations put away (0–5 in the study, a prize's id in the great hall), which detective starts the next shared case |
| `mellis.detective.cases` | the casebook: `{ <mystery>: { who, look, g } }`, one entry for each of the 36 mysteries solved (`g` 1 = with ⭐⭐⭐ once; a later case only replaces it when it earns ⭐⭐⭐). It decides which mysteries are dealt first, the count of each place and the office's great hall. Without it, it is read from `caught` (`DBook.read`) |
| `mellis.detective.caught` | the last cases, newest first (up to 60), `{ id: mystery, who: animal 0–19, look: 0–31 (bits: glasses, cap, bow tie, star, coat), g: 1 golden, trail }`; stickers from before the 36 mysteries have `{ s, item, g }` and are shown as they were, under the folders |
| `mellis.detective.friend` | the secret friends: `{ story: how many she has met (0–3), traces: of the next one (0–6), stars: [per friend met] }` |
| `mellis.detective.made` | the cases one twin made for the other, newest first (up to 40): `{ story, who, look, kinds: the traces, at: [[x, y] in percent of the painting], level, by: 1 or 2, done }`. The other suspects and the tasks are dealt again each time (`DCases.from`) |
| `mellis.detective.weak`, `mellis.detective.recent` | the kinds of clue she missed (come back until read right); what the last cases used, so they do not repeat |
| `mellis.town.learned`, `mellis.town.lessons` | El meu poble: the places she has been into and the workers she knows, `{ places: { id: 1 }, jobs: { id: 1 } }` (24 in all, as before the renewal); the best stars by mission (1–7) |
| `mellis.town.old` | `mellis.town.learned` as it was before the first mission finished with her village on the island, so what she had then can still come over (`before` in `games.js`) |
| `mellis.town.weak`, `mellis.town.plans`, `mellis.town.wish` | the places she missed (up to 6, back on another day until right); her plans, `{ room, square: [[piece, x, y, quarter turns]] }`; what she chose for the square (`trees`, `swings`, `bikes`, `books`) |
| `mellis.friends.stickers` | Bons amics: `{ "lesson-story": 1 }` (lesson 1–6, story 0–2), a friend helped, who sits on the tree of the yard; the nine of the old unit keep their places, and all of them came over to the island (`before` in `games.js`) |
| `mellis.friends.lessons` | `{ lesson: best stars 1–3 }` |
| `mellis.friends.me` | which twin she plays: `rosa` or `lila` |
| `mellis.friends.now` | lessons not finished yet: `{ lesson: { list: stories of this round, at: the one she is on, misses, won: prizes it has brought } }`; gone when the mission ends |
| `mellis.clock.weak` | Rellotgeria Tic-Tac weak quarts, minutes and durations (`{ m15: 0, d45: 1, … }`): added on a miss, comes back in later rounds until answered right cleanly twice |
| `mellis.animals.reserve` | Els animals: `{ stars: { safari: 3, … }, seen: { <question>: times }, won: { <species>: 1 or 2 (golden) } }`. `mellis.animals.cards` and `mellis.animals.lessons` (the unit's first version) are only read. `mellis.animals.old`: `{ won }` as it was before the first mission won with the refuge on the island, so what she had then can still come over (`before` in `games.js`). Her land (sixty-one heights) is in `mellis.world` |
| `mellis.memory.pantry`, `mellis.memory.opts` | El bosc de la Nou: the foods of Nou's pantry, `{ 'classic-0': 1, … }` (2 = golden; the same 8 shelves of 5 as the old Memory), which roll down the tree house on the island. `mellis.memory.old`: the pantry as it was before the first round won with the tree house on the island, so what she had then can still come over (`before` in `games.js`); `{ size: 6, 8 or 10 pairs, players: 1 or 2 }` |
| `mellis.memory.best`, `mellis.memory.grow` | the best stars by deck or place (`blanket`, `path`, `sounds`); how hard its next round is, `{ blanket: 0–2, path: 0–1, sounds: 0–2 }`, up after ⭐⭐⭐ and down after ⭐ |
| `mellis.calendar.torn` | La roda de l'any: ISO date (`YYYY-MM-DD`) of the last daily tear-off completed, so yesterday's page tears off once per day |
| `mellis.calendar.weak` | La roda de l'any weak calendar skills (`{ 'jump-weeks': 0, 'order-feasts': 1, … }`): added on a miss, returns in later rounds until answered right cleanly twice |
| `mellis.monsters.album`, `mellis.monsters.waiting` | her monsters, newest first, `{ id, s, g: 1 golden }` with `s` = color, eyes, arms, size, pattern, pcolor, top, mouth, back, feel, wear (a list), can, cant, likes, nolikes (monsters from before the school have neither an `id` nor the last six); up to 300, never cut: the ones that do not fit wait in `waiting` until she says goodbye to another. The school's corner on the island (`world/corners/monsters.js`) only reads them |
| `mellis.monsters.words`, `mellis.monsters.weak`, `mellis.monsters.best` | by word (`color:green`, `can:hop`…): times built right by herself (3 = known, a colour then loses its colour), and how many more times a missed or translated word comes back; the best stars by level |
| `mellis.cheetah` | Best times by game mode, the outfit Chita wears and the garment ids kept from earlier versions. New clothes unlock from the island prize count. The island saves the circuit in `mellis.world.c.cheetah.s.track`, twelve clockwise sockets holding a prize id or `null`. |
| `mellis.puppets.plays` | Teatre de titelles: finished folk-tale play posters keyed by `playId::profileId` (reading legacy `playId` too): `{ 'turnip::1700000001': { playId, profileId, stars, played, starName, hasRec, castMap }, … }`. Recorded audio & marionette motion tracks stay on the device in IndexedDB `mellis-puppets-recordings`, never leaving the phone |
| `mellis.puppets.shows`, `mellis.puppets.demoSeen` | Teatre de titelles: metadata for her last 6 *El meu espectacle* Free Stage recordings (motion + optional audio in IndexedDB `mellis-puppets-recordings`), and whether the first-visit finger demo has played |
| `mellis.puppets.old` | Teatre de titelles: the stars of the plays and the stamps of the units as they were the first time the game opened with the theatre on the island, so that `before` in `games.js` counts only those. Her theatre's own things (who acts, the set, the evenings: who, which set, which jobs) are in `mellis.world` |
| `mellis.<game>.*`, `mellis.puppets` | each game's progress and collection (JSON), named at the top of its script |
| `mellis.backupAt` | when the last backup file was saved (the kit's note; never in a backup itself) |
| `mellis.voice.<lang>` | the phone's voice picked on the families page (JSON string, its voiceURI; none = the best one) |
| `laboratorio-mellis.intro` (sessionStorage) | the intro has played in this app open |

## Shell
Shared with every RV Labs app (`docs/CONVENTIONS.md` in `rvlabs-skeleton`), with these differences, reported and kept on purpose (and accepted in `app.json` → `accept`, so the audit reports them as accepted):
no toast on the children's screens (the families page shows the backup's messages in its own panel), no in-app changelog (the kids' What's new instead), the `mellis.` storage prefix, the install help on the families page (for the parents) rather than in the hub's footer,
and the service worker keeps its 3-second network timeout and cache-first images (for slow school and home networks).
Dark theme: follows `prefers-color-scheme`, as in the skeleton; paper-like elements keep light paper and dark ink, and right/wrong feedback keeps its green and red.
Updates: the app checks for a new version whenever it comes back to the screen; the hub reloads once to show it (also during the first session after the install), games and lessons never reload mid-play (`M.busy()`).

## Later
Ideas are collected in `docs/DEVELOPMENT.md` → "Ideas & references".
