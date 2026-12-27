# L'illa de les Mellis: how it works and how a game joins

The island is the one rewards world of the lab. Every game has a **corner** in one of five **regions** (the school subjects, `MELLIS_SHELVES`), with 12 or more **prizes** that wait as shadows. A finished round brings one of them, in a parcel, by balloon.

| File | What it is |
|---|---|
| `shared/world.js` | `M.world`: the rules, what is saved, the shared tricks, the two pieces a game shows. Loaded by the hub, the island, the families page and every joined game |
| `world/index.html`, `world.js`, `world.css` | The island: the land and the corner that fills the screen, the prizes, the visitors |
| `world/land/` | The land she travels (see "The land") |
| `world/land-double.js` | Its double, for the tests |
| `world/things.js` | The things she puts on the land with her own hand, one entry each (see "Her own hand") |
| `world/list.js` | 🗺️: every game of the lab, with ▶️. It needs nothing of the land (see "🗺️, the list of games") |
| `world/room.js` | The corner that is open: its bar, its bubble, what a parcel does there and where a tap goes. It comes behind the land |
| `world/world-art.js`, `world/arrival.js` | The drawings, and the balloon with its parcel |
| `world/light.js` | One hour for the whole island: the sky, the lamps, the season and the feast of the land inside every corner (see "The light") |
| `world/cool.js` | Fewer pictures a second in a corner nobody touches, the same for every one; and what a scene needs to be smooth: `hold`, `zoom`, `ring` |
| `world/life.js` | What every corner gets for free: the prizes' own life, the greeting, visits, the moments at 6, 12 and all |
| `world/corners/<id>.js`, `<id>-scene.js` | Two files per joined game: its prizes and its building, and its scene. Each comes when needed (see "Two files") |
| `world/houses.js` | The building and the name of every corner, for the land's first picture. Made by `npm run houses` (see "Weight") |
| `world/fixture.js` | Test corners (`?fixture=1`), never in the catalogue nor in `PRECACHE` |

## The rules

| Stars | The prize |
|---|---|
| ⭐ | arrives (level 1) |
| ⭐⭐ | learns its trick (level 2) |
| ⭐⭐⭐ | turns golden (level 3) and can go visiting other corners |

- A prize arrives **only at the end of a finished round**, never for tapping around. No luck, no streaks, no comparing the twins.
- **A level never goes down.**
- **What she plays for** (`target`): the prize she chose, while it can still improve; if she chose none, the next shadow in the corner's order; with no shadows left, the lowest prize; when all are golden, nothing.
- **What a round brings** (`win`): the prize she plays for, if these stars improve it. If not, the next shadow. With no shadows left, the lowest prize goes up: any round takes it from 1 to 2, and only three stars make it golden. If nothing can go up, a prize she already has comes to celebrate (`again: true`), so a finished round is never empty-handed.
- **And a thing for the land**, every finished round once the island is whole, also when all is golden: two peep out beside the prize and one tap takes one to her 🎒 (see "The things"). If she goes without choosing, the choice waits: with the next parcel, and in her bag.
- It is **saved before anything moves**. A parcel she has not opened waits: 🎁 on the hub's door and in 🗺️, and the twins' balloon brings it to meet her on the land (see "When she arrives"). Two parcels for the same prize become one, with a thing for each round in it (`n`).
- Creative activities have no stars: the game decides 1, 2 or 3 by what she did, and says so in `docs/GAMES.md`.
- Visitors: only golden prizes, each in one place at a time, three at most per corner (the oldest goes home).
- What she made herself (photos, monsters, books, recordings, songs, records) is not a prize: it stays where the game keeps it and nothing here ever deletes it.

## The land

One island she travels with a finger. Two halves that meet in one small interface:

- **The land** (`world/land/`) draws it and moves over it: regions, plots, painter, camera, fingers, signs, animals, weather, surprises, and her prizes out of doors. It saves nothing and knows no rules.
- **The island** (`world/world.js`, `shared/world.js`) knows what she has won, opens and closes the corners in the same page, brings the parcels and decides the wonders. It draws nothing on the land and knows nothing of its camera or its units.

```js
const land = IslandLand(root, island);   // root: an empty box the size of the free screen. It fills it, and whatever it needs goes inside
```

### A place

Both sides name a place in the same way: `{ corner: 'clock' }`, `{ region: 'pla' }`, `{ wonder: 'train' }`, or `{}`, the whole island. `{ corner: 'casa' }` is the twins' own house in the village: it is not in `corners()`, and `enter('casa')` opens it.

### What the land asks (`island`)

| | |
|---|---|
| `corners()` | Every game, joined or not, in the order of `games.js`: see below |
| `wonders()` | `[{ id, name, stage, of, open, seats, sat }]`: `stage` goes from 0 to `of` while it is being built; `open`: it is a toy now; `seats` and `sat`: the places of the sign of the next one, and how many are taken. The dragon's has `team: true` and `scales: [{ id, k, have }]`: one for each game, stone (`k: 0`), with its colour (1) or whole (2) |
| `lately()` | The ids of the games she has played, the last one first (`mellis.recent`, the last six): who calls her is one she has not played for a while |
| `next(id)` | The drawing of the prize she plays for in that corner: its shadow peeks out from behind the house. `''` while the corner's file has not come |
| `faces(n)` | The drawings of `n` of her prizes, for the places of the next wonder |
| `newest()` | The corner of the last prize she won, or `''`: the first look starts there |
| `guest()` | Who has come to visit today: `{ i, n, done }` (their number, the tiles on the wall, already helped), or `null` with fewer than three prizes |
| `things()` | What she has placed: `[{ key, id, at: [x, z], flip }]` (see "Her own hand") |
| `date()` | The moment to show (hours, season, surprise of the day). Never `new Date()`: the test address can change it |
| `house` | Optional, `true`: the twins' own house can be entered, and a tap on it flies there and calls `enter('casa')`. Without it the house only answers the finger |
| `hint()` | The corner a finger points at while she has no prize, or `''` |
| `open(id)` | Optional: is there something to see of that shelf? What is not open lies under the clouds (see "It opens little by little"). A corner of `corners()` with `shut` is still closed, and one with `go` (its first round, while there are clouds) starts its game with one tap from anywhere |
| `calling()` | The first look has come down to the first houses: the island says its line |

One of `corners()`:

```js
{ id: 'clock', shelf: 'maths', plot: 2,          // its place for ever: plot 1 is the first of the region with that shelf
  name: { ca, es, en }, icon: '🕰️', color: '#…',
  joined: true,                                  // false: nobody lives there yet
  have: 7, total: 24, gold: 2,
  svg: '<svg viewBox="…">…</svg>',               // its building as it is today; from houses.js until its file comes, and it is the same one
  gift: 2,                                       // a parcel waits at its door: its level (1…3), for its colours; false: none
  // empty until its file has come (near, below), and then the island calls change()
  out: [{ id: 'king', name, level: 1…3, gold: false, traits: ['walks'], newest: true, svg }] }  // who may be seen outside, the newest first and then the golden ones
```

- The drawings are plain SVG text with a `viewBox` and the feet on the bottom edge, and nothing of the corner's scene is loaded for them. Compare `svg` as text to know if it has to be painted again.
- `out` already leaves out who is visiting another corner and who is still in a closed parcel. `gold: true` asks the land for its gold (crown, glow); a drawing that is golden by itself says `false`.
- `traits`: `walks`, `flies`, `swims` say how it goes about. There may be more (`sings`, `rolls`…): ignore the ones you do not know.

### What the land tells (`island`)

| | |
|---|---|
| `going(id)` | A trip to that corner's door begins: the island brings its scene meanwhile |
| `enter(id)` | The camera is at the door: open it. The land does not change page nor cover the screen |
| `at(regionId)` | The camera rests (or a trip begins) over that region; `''` for the whole island |
| `prize(cornerId, prizeId)`, `wonder(id)` | She tapped it. The land has already answered by itself |
| `play(id)` | She tapped ▶️ on the name of that house: its game starts at once |
| `near([ids])` | She is near these corners, or is flying to them: their files are brought, and `change(ids)` when they are here. Asked once for each |
| `before()` | → a Promise. The land has just begun to be made ready, behind the clouds: the island brings what is there from the first picture (what she put with her own hand, the bag), so nothing of it is left to do once the clouds have parted |
| `gift(id)` | She tapped the parcel at that door: the corner opens and the parcel with it |

| `put(key, [x, z], flip)`, `home(key)`, `thing(key)`, `lift(key)` | Her own hand (below) |
| `calling(id)` | The first visit: the camera is in front of the only house that calls |
| `helped()` | Her prize has helped today's visitor. Saved at once, before anything moves |
| `says(what, id)` | The twins say a line of the visitors (`world/guests.js`), or one of the wonder `id` (`world/wonders.js`) |
| `marking(id)`, `mark(id)`, `marked(id)` | A real place of Mallorca: the camera is on its way there; she is there, and the twins say its name and its sentence; has she been there? ("The real places") |
| `playing(id)` | A wonder is in her hands (she steers it): 🗺️ 🎒 go, and ⬅️ and the phone's back call `stop()`. `''`: it is over |

### What the island asks of the land

| | |
|---|---|
| `ready` | A Promise: the first picture is painted. The land starts to paint at its first `show`, so call `show` first |
| `show(place)` | Awake and on the screen, at that place at once; with nothing, where it was. After a corner it is `show({ corner })`: at its door, and from there back to where she was before going in |
| `sleep()` | A corner covers it: no pictures, no timers, no sound, until `show` |
| `change(ids)` | Something is different (a prize, a level, a wonder, the language): ask again. With `ids`, only the files of those corners have come: only their prizes are looked at |
| `flyTo(place)` | → a Promise: `true` when it gets there, `false` when she takes the map in her hands on the way. It never tells `enter` |
| `step(1)`, `step(-1)` | The next region, the one before (no button asks for it since 1.74) |
| `mine()` | She has asked for something else (🗺️, 🎒, a row of the list): whatever the land was telling or doing by itself ends here, and does not go on later |
| `bring(id)` | → a Promise: the twins' balloon carries the parcel to that corner's door and the camera goes with it. If she takes the map in her hands it lets her, and a big 🎁 stays, at the edge of the screen when the door is out of sight |
| `tell(id, line)` | → a Promise: what the island is for, told at that house. `line` is `{ ca, es, en }` (so the bubble changes with the language), two sentences: the first from high up, the second with the balloon |
| `note(line)` | A line (`{ ca, es, en }`) under the bar for five seconds, for who cannot hear it |
| `part(shelf, line)` | → a Promise: the clouds go from that shelf's region, or from the rest of its houses, with that line. The island has already saved it, and `open()` says so. Her finger ends it |
| `mark(id, seek)` | → a Promise: it goes to that real place, which does its act. `seek`: if she has never touched it, only near it, and it calls |
| `unveil(id)` | → a Promise: it goes to that wonder and it opens before her eyes. The island has already saved it, and `wonders()` says `open: true` |
| `hold(thing)`, `drop(to)` | Her own hand (below) |
| `stop()` | She leaves the wonder she is driving. The land answers `playing('')` |
| `door(place)` | `[x, y]` on the page (CSS px): where it is seen now |
| `regions` | `[{ id, name, shelf }]`, in their order along the coast |
| `where` | `{ region, whole }`: where the camera is now. Where she is going is what `at` told |
| `picture()` | Optional: the land as it is seen now, for a postcard (see "The postcards") |

`root` is the whole screen, up to the top edge. The top bar, 🗺️ 🎒 📷 and ⬅️ are the island's and float over it: the land draws none, and leaves their room free (82 px at the bottom when upright, 66 px at each side when the phone lies down, and at the top what `.topbar` measures).

On a tablet lying down, with bigger text, with "reduce motion", with a keyboard, with the pictures lost in the background or with no WebGL, the land finds its own way: the interface is the same.

### Her own hand

Things she wins (a tree, a lamp, a swing…) and puts where she wants. **The land** knows where a thing can stand, the finger, the shadow, the drawing and what the thing does. **The island** knows which ones she has, where they stand and what is in her bag, saves it, and has the buttons.

A thing is `{ key, id, at, flip }`: `key` is its number for ever, `id` its entry in `world/things.js` (`WorldThings.get(id)`: `on` 'land', 'sea' or 'both', `piece` its drawing in the box), `at` its place `[x, z]` in the units of the land, `flip` turned round.

**The island asks:**

| | |
|---|---|
| `hold(thing)` | → a Promise: `true` when it is in her hand, `false` if it cannot be (the land sleeps, no free ground). With `at`, it is lifted where it stands. With no `at` it comes out of the bag: from high up the land first comes down to where a thing is seen well, and it stands on the free ground nearest to the middle of the screen, and the land tells `put` at once. `id` may be one this version does not know: `false` |
| `drop()` | It stays where its shadow is. → a Promise. `drop([x, y])`: it goes back to the bag, flying to that point of the page, and the land tells `home(key)` |

**The land tells:**

| | |
|---|---|
| `put(key, [x, z], flip)` | Her finger has let go, or a tap has turned it round: it is there now, always on free ground. The island saves it at once, so a call or a closed page in the middle loses nothing |
| `home(key)` | It is in the bag |
| `thing(key)` | She tapped one that stands. The land has already answered by itself; the island offers ✋ for a few seconds, which calls `hold` |
| `lift(key)` | Her finger stayed on one (about half a second): the island calls `hold` at once, and the same finger goes on dragging it |

**What holds while a thing is in her hand:**

- A finger on the thing drags it; a finger anywhere else travels the map as always, and two fingers come closer. Taken near an edge, the map moves under it. It is over her finger enough to be seen.
- A shadow shows where it would stand, always free ground: where there is none, the nearest. Free ground is no door, path, rail, plot (also of the games that have not joined: every plot of `REGIONS`), building, wonder or its site, nor another thing; and the sea only for the ones that float.
- A tap on it turns it round. Taps on anything else do nothing, no corner opens, and nothing else asks for her.
- The buttons are the island's, where 🗺️ 🎒 were: 🎒 (back to the bag) and ✅ (it stays). ⬅️ is the same as ✅.
- `sleep()` ends it where it was last put.

**What never happens to what she placed:**

- It is never hidden to save work, on any phone.
- It is never deleted. When the land has changed under one (a new region, a new wonder), the land takes it to the nearest free ground and tells `put`, or `home` if there is none near. It does it when it first paints, with no noise.
- `change()` is not called after `put` and `home`: the land knows already. It is, when something comes another way (a backup): then `things()` is asked again.

What a prize does when she drags it next to another one is the land's alone: it goes back to its life afterwards and nothing is saved.

### The first look, and who calls her

The first visit has three houses to choose from (`opening0` in `map.js`), and one line, said and written over «Jocs» for a few seconds («Tres cases, tres jocs…»): the whole island under its clouds for a moment, and down to the region of the three, seen whole at every size (`few` in `viewOf`). The only hand of the screen is on one of them (`hint`), nobody peeks out nor sleeps, and **a tap on any part of a house goes to its door and straight into an easy round** (`enter` in `world.js`, `W.first`, `?go=1`): no corner yet and no menu. If she leaves the game with no prize, 🏠 brings her back before that house, and from there up to the three again (`doorstep`). With prizes, the camera starts at the house of the newest one and goes up.

### It opens little by little

A new child does not find twenty-one houses. She finds three, and the rest of the island lies under soft clouds: something to discover, never a padlock, and nothing ever says no.

| Finished rounds, of any game | What the clouds leave |
|---|---|
| 0 | Three houses of Es Pla (`FIRST` in `shared/world.js`: the only place that names them) |
| 1 | The rest of Es Pla (`STEPS`, one shelf each, from here on) |
| 2 · 3 · 4 | The Serra · Llevant · the Cales de Santanyí |
| 5 | Palma: all of it, for ever |

- **Only for who is new** (`begin`): no prize, and nothing in `mellis.recent` nor `mellis.played` when the page opens. `shared/app.js` looks before it writes down the game of that very page (`M.newHere`), so who comes in by the link of a game is new too: she gets the three houses, and the one of any game she has been in (`mellis.played`), so 🏠 never makes a game disappear. Anybody else, and who brings a copy from before, has no `u` in what is saved, and that means all open. So does odd data. Nothing from before her first day is announced as new.
- **While it opens there are only games, prizes and clouds**: nothing to choose in a parcel, no 🎒, no 📷, no trips, no visitors, no wonders, and a real place only hops when it is touched (`novice` in `world.js`, `W.whole()`). They begin with the first parcel after it is whole, and nothing is owed for the earlier ones.
- **The way to the clouds is the big button of her corner**: while a step waits to be seen (`W.ahead()`) it is in the place of ▶️, with a cloud and the hand («Cap als núvols!»). That hand is the only one: a corner's own (`…-hand` in its scene) waits. ▶️ comes back once they have gone.
- **The houses wear only their round picture**, and each region is seen from where its houses are whole and near (`viewOf`). A name with its ▶️ is there only when she is before that house.
- **What a round wins is saved with its prize** (`u.n`, in `win`), and seen when she comes back to the land with no parcel waiting (`u.s`, `reveal`, saved before anything moves): the camera goes there, the clouds leave from the middle outwards, the new houses jump and one line says what has appeared (`part` in `map.js`). About three seconds; a tap ends it. Two rounds before she comes back: one step after the other.
- **A button in 🗺️ opens it all** («Mostra’ls tots», `openAll`), whenever she wants, with no question.
- **Under the clouds there is nothing**: no sign, house, prize, animal, villager, real place nor wonder is painted, asked for or said (`hid` in `map.js`, `isOpen` in the list), so the clouds cost less than what they hide. A tap on a cloud makes it laugh.
- **Nothing is refused**: a game's address always opens it, and a house with a prize in it is always seen, with its own hole in the clouds.
- `world/land/clouds.js` comes only for who has clouds. A region with no shelf says with whose it opens (`with` in `regions.js`). With no WebGL there are no clouds to see leave: the list has each step at once.
- **The first round** (`CLAUDE.md`, "The first round teaches"): a game with `go: true` in `games.js` begins by itself with `?go=1`, an easy round with no menu, `M.world.win` at its end and 🏠 as always. The island sends there whoever has no prize from it yet (`W.first`), with clouds or without; `families/` links to it always.

**After that, one invitation at a time, and games first** (`calls.js`): one shadow, never two, always from a house where there is still something to win: first the games she has not played lately, then those with fewest prizes. In a region, only a house of that region. While a parcel waits nobody peeks out: the parcel is the invitation. The sleeping houses' zzz and the wonder that stirs are seen only from close (34 units or less). Everything else (today's visitor, the surprise of the day, the real places, the next wonder's seats, new things in the bag) is there to be found, and does not call from high up.

**While the land is on its way** the twins cross the clouds in their balloon (`.i-veil`, `.v-far`, `.w-fly`, with the light of the hour), and then the clouds part over the island and the balloon goes to its place on it. It is written in `world/index.html`, so it is the first thing painted, and it only moves with `transform` and `opacity` of layers already made: however busy the page is, it does not stop. **All the heavy work is done behind it** (the looks of the painter, the ground of what is on the screen, the album, the signs, the files of the first picture), and it opens when ten pictures in a row have come on time, or a second and a half later at most (`lift1` in `map.js`). About 2.4 s on the family's tablet and under a second on a quick phone. «Jocs» and ⬅️ answer all the while. Who comes back from a corner or from the house finds the land as it was, with no clouds. If something goes wrong while it is made ready, she gets the list, never clouds for ever.

**For the first fifteen seconds after the clouds part, nothing may stop the picture.** What is not needed yet (the submarine's look, the corners far away, the clips of the voice, the service worker) waits until she lets the island be. Something new at the start goes behind the clouds or into that quiet, in slices of less than 16 ms.

**The next wonder says who it needs** with no words, when she is near it or taps its site: a row of places over it (`.i-seats`), with the faces of her prizes in the ones that are taken.

### 🗺️, the list of games

The island is the only way to the games, and 🗺️ is the quick one, and the only one on a phone that cannot paint the land (`world/list.js`).

- **A row, a game**: the house as it is today goes to its corner; the big orange ▶️ starts the game. The last game she played is first, on its own; nothing on her first day. Then the regions that are open, with their place on a small map, their subject and their real places. With each game: its prizes, 🎁 if a parcel waits, and "NOU!" until she plays it (`data/news.json`, `mellis.news.base`, `mellis.played`).
- **`world/index.html#list` opens it by itself**, and the land does not start to paint until she closes it. On the island, 🗺️ is there and answers before the land is built (`firstLand` in `world.js`).
- **With no WebGL** there is no land: the list is the island (`flat`), with 🏠 where ✕ was, and ⬅️ in a corner comes back to it.
- **While the island is still opening** it ends in one row more, a cloud with a button that opens everything. ▶️ of a game she has no prize in starts it as its house does.
- It has its own address, so the phone's back closes it. What is only read in it is never spoken: nothing to record.
- **▶️ has one meaning everywhere: it starts the game.** So it is on the rows of the list, in a corner's bar and in a corner's explanation, where it is a real button; and at the end of a house's name on the land (the last 46 px of the plate; the rest of the name, and the house, go into the house), and in the telling of the island the game is drawn as 🎲. ⭐ and 🎁 are drawings, with no box round them.

### The way home

**One rule: ⬅️ is the phone's own back.** Both go `history.back()`, so they cannot disagree. The history is always the way in, step by step: hub · whole island · region (or the list) · house · album · prize card. In `world.js`:

- What opens on top (list, album, card, bag, a thing in her hand, a big moment) adds a step, and what closes takes its step away (`sync`, `settle`): what is open on top closes first. `House.over` says how many things a house has open.
- What she has left never comes back: going from one house to another takes the place of the step (`stepTo`), and 🏠 in a game goes back to the step of its corner or takes the game's place (`shared/app.js`).
- Who arrives straight at a house (a game's 🏠, a link) gets the steps before it (`pave`): ⬅️ goes to its region, the one of that house, whatever region she had been looking at. Chrome skips steps a page adds by itself until she touches the page, so a phone back with no touch at all leaves the island.
- The list comes back where she was: the place is kept in its own step (`history.state.at`).

🏠 in a game → `world/index.html#<id>`, its corner with what she has won and ▶️ to play again. Nothing flies before she can touch.

### When she arrives

Only one thing asks for her each time she arrives on the land, the first there is of these (`arrive` in `world/world.js`):

1. **A parcel that waits.** The balloon brings it to its door and one tap opens it; it never opens by itself. It is brought once a visit, and stays at the door as long as she does not open it. Coming home from a game (🎁 or 🏠) she lands inside its corner, and the parcel falls there: one tap opens it. With parcels in other corners, the corner she is in shows 🎁🎈 beside ▶️, which goes to the next one.
2. **What her rounds have opened**: the clouds go from the next region (see "It opens little by little"), one after the other when there are two.
3. **What the island is for**, once for ever (`tell` in `map.js`, `y.circle` in what is saved), for who has prizes already: from high up the drawings of all the games jump, the balloon brings a parcel to the house of her newest prize while ▶️ ⭐ 🎁 come up one by one, the prize hops, and the camera goes back up. About twelve seconds, and any touch, or anything she asks for (`mine`), ends it. Who starts with nothing lives it for real with her first prize, and is never told.
4. **A wonder** that is ready opens before her eyes, one a visit.
5. **Who is already here**: what came over from before the island, once for ever.

New things in her bag only show their number on 🎒. Who has come to visit (below) and the surprise of the day are on the land, for her to find.

Coming with ✋ from a corner, the thing she has just chosen is in her hand and nothing else asks; what was waiting comes when she lets go of it.

### Somebody comes to visit

A reason to come back every day, with nothing to lose when she does not (`land/visits.js`, `rules.guest` and `rules.helped`). From three prizes on, somebody waits in a boat at the cove with a wish, which is a trait of the prizes (somebody who sings, who flies, who is strong…); its sign shows the wish when she comes down to the coves (the region's view reaches as far as the boat), not from high up. Four of her prizes come to the beach and show what they can do; she touches the one who can help, and the whole beach does it: a scene of 4 to 6 seconds, another one for each wish, with the friends, the visitor, the houses behind and the sea (`land/visits-scenes.js`). Another one does its own trick, very big, ends on its head, and they laugh: there are no hearts, and nobody fails. The visitor leaves a tile for the wall by the beach; twelve make a picture, and the finished ones are there for ever (a tap on the wall).

- **One each day she opens the island, in their order.** Who is not helped waits: a day she does not come is not counted, there are no streaks and no luck (the same visitor asks for the same thing, `Visits.choose`), and there is always somebody who can do it.
- **What is saved** is `g: { n, d }`: how many have been helped, and the day of the last one. It is saved when she touches the right friend.
- **To add**: a visitor (`WHO` in `land/visits-art.js`), a picture of the wall (`PICTURES`, there), a wish (`ACTS` in `land/visits.js`, its scene in `visits-scenes.js`, whose header says how, its drawing in `visits-art.js` and its words in `world/guests.js`). It is played like a wonder (`Toys.more`), and is not one of them.

### The land is Mallorca

Its shape and its places are the real ones, with north up. `land/regions.js` has them as data and `Land.where(lon, lat)` says where a real place is on the land, so a new one goes where it is.

- **The coast** (`COAST`) is Natural Earth's at 1:10m (public domain, naturalearthdata.com), 154 points brought down to 85: `x = (km east of 2.35° E − 48) × 1.5`, `z = (km south of 39.97° N − 43) × 2.05`. The two scales differ because the land is seen lying down: on the screen it is 12 % narrower than the real one, and 18 % on a long phone, where the camera looks from a little higher (`high` in `map.js`; `?high=0.98` in the address compares).
- **What is not to scale**: Cap de Formentor, the bay of Pollença and the coves of the south-east are a little bigger, to be recognised and to have room; Cabrera is nearer; sa Dragonera is off its own tip, bigger than it is, and the dragon grows when it gets up.
- **Nine regions**: Palma (`poble`), Es Pla (`pla`), Serra de Tramuntana (`serra`), Llevant (`pinar`) and Cales de Santanyí (`cala`) have the houses of the five shelves; Cap de Formentor (`far`), Es Trenc (`salines`), Sa Dragonera (`drac`) and Cabrera (`cabrera`) have none. The ids are the ones of before and never change: they are in addresses and in what is saved.
- **The signs from high up** stand where `sign` says, over the sea beside their region whenever it is on the coast, and move only a little from there: they never go to another region, nor over the round sign of a game. A name longer than 11 letters goes in two lines. `north` makes an upright phone look farther north, when what is to be seen first is there (la Seu, over the bay); a negative one looks farther south, also sideways (the coves, where the visitor waits).
- **La Seu, first**: nothing stands between it and the water, and the ground of the ten real places (`Toys.MARKS`, `Toys.ROOMS`) is flat and free.
- **What she had put on the land before it was Mallorca** came along, once (`land/moved.js`): each thing with the house or the place it was nearest to, on the same side of it, and what floats, on the sea. `h.m` in the save says of which land its places are (`LAND` in `shared/world.js`). If the land changes its shape again: one more number, and the way from the one before. To see it: `?fixture=1&before=1&placed=60`.

### The real places

Ten places of Mallorca can be touched, from the first day and with nothing to win (`land/marks.js`; their names, sentences and acts are in `land/landmarks.js`, their sources in [LANDMARKS.md](LANDMARKS.md), and where each one stands in `Toys.ROOMS`).

- **A tap goes there and the place does its act**, half the screen wide, on the land itself: the drawing of the page lies exactly over the one of the land while the camera is there, so its parts can move. Under it, its name and one true sentence, which the twins say. Another tap, again.
- **A house never loses its tap**: its sign first, and then whichever has its middle nearer to her finger. The flowers and the lamps before a place give way to it.
- **Cap de Formentor has one lighthouse**, the wonder that is being built: while it is a building site, the act shows how it will be. **Sa Dragonera is the dragon**: it answers as always, with its words.
- **They do not call by themselves** (one invitation at a time, and games first): only the one she has asked for in 🗺️ does something small, with a star over it.
- **🗺️ has them too**, in the row of their region: in colour once touched, a shadow before (`WorldPlaces.marks`, when `places.js` has come). A shadow takes her near, and the place calls.
- **The first time she comes down to a region**, the twins say where it is in Mallorca, once and in ten words at most (`PLACES` in `world/places.js`). A new region needs its line there, and its sources in LANDMARKS.md.

### How the land is made

| File | What to change there |
|---|---|
| `regions.js` | A region: one entry in `REGIONS` (its ground, hills, plots, trees, things, animals and villagers). `RAILS` and `ROADS` beside it |
| `pieces.js`, `folk.js` | A drawing: one entry with its box, its lamps and what it does when it is tapped. A villager is one line in `WHO` |
| `later-art.js` | The same, for what is not there every day of the year (the feasts, the trees of a season, the snowman, a wonder being built, the visitors by sea, the small houses) and the little train: it does not weigh at the start, and it comes behind the clouds. Whoever draws one of them outside the land waits for `Pieces.later()` (the calendar's corner, the twins' house, a postcard) |
| `life.js` | The hours of the day, the movements, the voices, the answers to a tap (`VERBS`) and today's surprise (`SURPRISES`) |
| `year.js` | The seasons, the feasts (`FEASTS`) and the weather, all by the date |
| `crowd.js` | Where everybody is and what they do |
| `meetings.js` | What her prizes do when they meet, by what they are like: one entry in `KINDS` |
| `toys.js`, `toys-art.js` | The wonders as toys: one entry each, and their drawings |
| `landmarks.js`, `landmarks-art.js`, `marks.js` | The real places of Mallorca: their words and their acts, their drawings, and what they do on the land |
| `clouds.js` | The clouds over what is not open yet, and how they go |
| `doors.js` | The sign of each house with its game's drawing, and the line and drawings of what the island is for |
| `calls.js` | Who calls her: the shadow that peeks out, the houses that sleep, the wonder that stirs |
| `visits.js`, `visits-scenes.js`, `visits-art.js` | Who comes to visit each day, the scene of each wish, and the wall of tiles |
| `dragon.js` | The last wonder, asleep and awake |
| `hand.js` | What she puts with her own hand: the free ground, the thing in her finger, who answers and who uses it |
| `moved.js` | Where each point of the land of before is now: only for who had things on it |
| `shape.js`, `painter.js`, `map.js` | The sums, the painter, and the camera, the finger and the signs. A new region or drawing changes nothing here |

The head of each file says how to add to it. What holds for all of it:

- **A plot is for ever.** Its number is in `games.js` and its place in `regions.js`. New plots go at the end of their region's list, laid like bricks (rows 11 apart, houses 16.5 apart in a row), so that the house, its prizes and its name have room when every game has moved in. A region is seen from where all the houses that have moved in fit, and shows as many of their names as have room.
- **Games first.** A region seen whole (between about 34 and 60 units, `band` in `map.js`) is its games, and nothing stands in their way:
  - The camera looks from a little higher, so the houses are farther apart (more so upright), and each name stands at the foot of its house with its ▶️, big enough for a finger at 360×640. The houses come first: at least the upper two thirds of every one are seen, and a prize at the door may be behind a name. The bar of its prizes comes from closer.
  - The neighbours go pale, their round signs go and their names wait (`pale`, `W.here`): a colour mixed in the drawing's own shader, not one more pass, so it costs a weak card nothing. A tap on a pale house goes to its region. What she has put with her own hand is never hidden, only paler there like everything round it.
  - One prize waits at each door, the newest (`lead` in `crowd.js`). The others, and the villagers, come out when she is near (`nearby`: from 34 units, all of them at 27).
  - The wheel and the balloon are a third smaller, and grow when she goes to them.
  - Few plants and lamps (`grow` and `things` in `regions.js`), and no small houses that are not a game: those are only in the calendar's feasts.
- **From high up** the round signs of the games are as big as fit side by side (`FAR` in `doors.js`) and as bright at night as at noon; a region with no games has a smaller, softer name.
- **Everything answers a finger**: a new drawing needs its `tap`.
- **Each house is a game**, and says so from any height. Close to it, a plate with the game's own name, its `icon` (the ones of `games.js`) and ▶️; with no room for the name, the round plate with the `icon`. Everywhere else, from the whole island too, a round sign with the `icon` at its foot (`land/doors.js`), a tap on which is a tap on the house. The ring round it has the colour of the game's shelf (`MELLIS_SHELVES`), as on the hub's door, and so has the drawing on the sign of its region: which games live where can be seen at once. No sign covers another from high up (`npm test` looks at 360×640). In a region with five houses or more (four on a phone held upright) the names are smaller. All the names of a region are placed at once (`settle` in `map.js`, once for each place she looks from): each as near its foot as it can (`CROWD`, the places it may try), off the houses, the other names and their ▶️, and never nearer another house than its own. It tries from where they are and from three fresh starts, and they move only for much better, so they do not jump while she drags; a name with no room at all is the round plate. `npm test` looks at every region at 360×640, sideways and with 130 % text.
- **Nothing covers what she looks at**: from very close what stands in front turns to glass, and the signs look for the place where they cover the least (a parcel first, then the names, the faces of her prizes, the houses). The parcel is over everything.
- **The phone stays cool.** Five seconds after her last touch the island paints 30 pictures a second, after 20 s 15, after a minute 8 and after three 2, and everybody walks slower too; a touch wakes it at once. With "reduce motion" it paints only when something changes. A corner does the same, with the same steps, and has nothing to do for it (`world/cool.js`): what its scene asks with `requestAnimationFrame` waits for the next picture, and its endless movements (CSS or WAAPI) are taken forward by hand, in their place. So a scene moves by the time that has passed, never by counting pictures.
- **She touches it before it is finished.** Nothing holds the phone for long: the ground is worked out a little at a time (`Land.grow`, a rest every 8 ms; `Land.build` does the same at once, for the tests), the drawings go into the album one shelf at a time, and what is not on the screen waits. New work at the start goes in small steps too, so that «Jocs» answers.
- **The album grows with what is in it**: a page of 2048 × 2048 is 22 MB of the phone, so it starts with one and gets another only when it is full, four at most (a phone with fewer dots keeps smaller drawings, and three are enough). A drawing goes in the first time it is on the screen if it belongs to another season or feast. Its canvas goes to a flat texture inside the card and from there to its page (`upload`): straight to the page it would be read back first, and everything would wait. Its smaller copies, for when it is seen from far, are made for that piece of the page only.
- **The painter** (`Painter(canvas, opt)`) starts with no land: the card gets the looks ready and the album is drawn while the ground is still being worked out (`shape.js`). A few calls draw it all: land, rails, sea, sky, shadows, drawings. `opt.level`: 3 all of it, 2 a smaller album, 1 for the slowest phone (an album of half the size and rougher edges). `opt.album` and `opt.art` belong to who calls (`map.js`): with them the same island is painted again on a new canvas when the phone has taken the old one away. `opt.care`: the next point.
- **A card that breaks when it copies.** The Pixel 10's (PowerVR) shuffled a drawing in squares of 64 dots and then lost the canvas; other projects found that its driver falls in `copyTexSubImage`, which is how each drawing goes into the album. For it, and for any phone that has lost the canvas before her eyes in the last month (`fallen` in `island-dots`), the painter works **with care** (`opt.care`): the album has its four pages from the start, and each drawing goes up from the phone's memory with its smaller copies made there (`byHand` in `painter.js`): not one copy inside the card. `&care=1` forces it. From the second fall on the land is a level lighter too.
- **She never stays in the clouds.** A canvas taken away comes back on a new one. A browser that has seen its card fall may refuse any more to the same address until it is closed (Chrome does): after four tries (about five seconds) the page starts again, and with no canvas it is the list of games.
- **The ground is painted once.** The heavy sums of the grass, the paths, the rocks and the walls (`EARTH_F` in `painter.js`) are done from straight above into a texture for each tile of 16 units (a *leaf*): a small one always, a finer one while she is near, as fine as it is seen. Each picture only reads them and puts the light of the hour on them. A new season, more snow or another sun paint them again, a piece in each picture, and they come in softly. The sea is the same: its noises and its little waves are painted once, and what moves is one look at a pattern. **Something new on the ground goes in `EARTH_F`; anything that moves does not.**
- **The meter**: `world/index.html?meter=1` shows in a corner how the land goes on that very phone, big enough for a photograph: pictures a second (now, and the worst second), the longest stop, the dots, the level, the milliseconds of our own work, the memory of the ground and the name of the chip (`meter.js`).
- **One picture for every phone.** The land starts with the quality it expects of the phone's chip, with a budget of dots (`STEPS` in `map.js`): 3, three million; 2, a million and a half, fewer trees and a smaller album; 1, 700,000 and an album of half the size. When the pictures come late for a good while it takes a few dots less, at the very end a steady 30 pictures a second, and remembers it for a month (`island-dots`). It judges only while the land is moving, never in the first fifteen seconds, and changes once in a visit at most, when nothing moves and no finger is down: she never sees it change. `&paint=1` (2, 3) forces one. `window.landPace = 3` before the page loads makes its time go by three times as quick (the browser tests that only cross the land do it).

### To add a meeting, a thing or a wonder

Each is one small entry, and the head of its file says its fields. One test walks over all of them (`npm test`, "every meeting, every wonder and every thing is whole") and the workshop shows them.

- **A meeting** (`land/meetings.js`): `who` (what each of the two must be like: `sings`, `flies`, `'rolls|strong'`, `'!flies'`, `*`), how long it lasts and `at`, where each one is at every moment. It is never about who they are, so a corner that does not exist yet has its meetings already. `traits` in a prize of a corner (`traits: ['walks', 'sings']`) make it meet the others in a way of its own: `sings`, `dances`, `rolls`, `strong`, `runs`, `glows`, `sleeps`, `plays`. One that only says how it goes gets one of them, always the same.
- **A thing** (`world/things.js`): its drawing and `tap` or `touch`; `hears`, `use`, `tick`, `over` and `looks` (what it wears each season) when it has them. Its card in the bag and the thing on the land are the same drawing.
- **A wonder** (`land/toys.js`, with its words in `world/wonders.js`): its place, its pieces, and what `down`, `drag` and `up` do with it: a toy in her hands, not an animation. `see(up)` is where she looks at it from when she flies there (in the middle, and big) and `view(up)` where she plays from; without `see`, both are `view`. While she looks at it no corner's name is over it, what is big and in front turns to glass (`front`, when it moves) and a finger as far as a thumb touches it.

**The ground** (`Hand.ground`): nothing she puts can be on a door, a path, the rails, a plot (also the empty ones), the place of a wonder (also the ones that are not open) or the sea, unless it floats. If a later version of the land needs the ground under one of them, the thing goes by itself to the nearest free place, and to her bag if there is none near.

### The double

`?land=double` puts [`world/land-double.js`](../world/land-double.js) in the place of the land: the same interface in a few lines, plain buttons and no camera. The tests of the corners, the parcels and what is saved run on it, so they do not wait for a painter; one test goes in and out of the four corners on the painted land, with what an older version had saved. It is also what she gets if the land cannot be painted at all.

## The things

One entry in `world/things.js` is a thing: its name, where it may stand, how many of it come, its drawing and what it does under the finger. The head of the file says each field. The island page is the only one that loads it.

- **Which comes next** has no luck: she is offered two, the ones she has fewest of (a tree counts for less: `many: 3`), in the list's order (`rules.offer`). So the one she leaves is always one of the two next time.
- **In the parcel** (`world/arrival.js`): they peep out behind the prize while it performs and stand beside it when it has said its name; a tap on one counts from the first moment, and then the arrival goes on by itself. If she does nothing the twins say "Choose one!" and a few seconds later everything goes home. When there is nothing new to win (`again`) they are the news: big, in front, from the beginning.
- **After choosing**, ✋ in the corner's bar takes it to the land in her hand; if not, it waits in 🎒 (📒 is the album of the corner's prizes, 🗺️ the list of games).
- **Her bag** shows each kind once, with how many she has, the new ones first; 🎒 is there only when there is something in it.
- **Somebody who already had prizes** when the things came finds three to five in her bag, once (`rules.start`).
- **What is saved**, in `mellis.world`: `h: { l: [{ i: 7, t: 'lamp', x: 12.4, z: -3, f: 1 }], d: 1, n: 6 }`. `i` is its number, `x` and `z` are missing in the bag, `f` is turned round, `d` is how many she still has to choose, `n` the last one that was there when she looked in her bag, and `m` the shape of the land those places are of ("The land is Mallorca"). 300 placed things are about 13 KB (44 characters each) in `mellis.world` and in the families' backup; a phone gives the lab about 5 MB. Nothing leaves `l`, and a thing this version does not know stays in it.
- **`M.world.things`**: `all()`, `placed()`, `bag()`, `give(id)`, `put(key, at, flip)`, `home(key)`, `offer(list)` (the two), `due()` (how many to choose), `pick(id)` (she takes one → its key), `news()`, `looked()`, `start(list)`.
- **A new one**: an entry in the list, and nothing else. `npm test` walks over all of them, the workshop shows them (a tap there opens the land with that one in the bag), and its name is recorded with the rest.

## The wonders

What all the prizes of all the corners build together, never one twin against the other. They come one after the other, each a little farther than the last (4 prizes, 10, and from there spread up to 120: the ten corners of today have 147 prizes, so all of them can be reached and none waits for a corner that is not there yet; `npm test` checks it), counting the prizes she has seen: not those in a closed parcel, nor those that came over and have not been shown yet; the next one is seen from the beginning as a building site that grows in three stages. When there are enough prizes it opens before her eyes, **one each time she comes**, and is a toy for ever, also if there were fewer prizes one day.

A new one: an entry at the end of `world/wonders.js` (id, name, what the twins say), another in `world/land/toys.js` (its place, its drawing and its toy), and its ground in `Toys.ROOMS` (`world/land/regions.js`). The numbers come out of the length of the list (`rules.wonderAt`): with one more, the ones that are not open yet come a little closer together, and the workshop shows them all.

### The dragon, the last one

The islet is a dragon asleep, and since the first day there is a scale on its back for each game with a `plot` in `games.js`, from high up too: of stone, of the game's colour with the first prize, whole and bright with three (`rules.team`, `NEED`). A tap says whose it is and how many are missing; when one grows, a light flies to it from its house. It is `team: true` in `world/wonders.js`: it does not take a turn from the others, and it does not count prizes but games. **When all of them are whole it wakes up**: a game that has not joined yet keeps its scale of stone, so it cannot happen before the last one is here, and a new game brings a new scale without putting it back to sleep.

Awake, it goes up from the islet one part after the other, with a prize of each game on its back, and flies where her finger is. A tap: petals, bubbles or confetti out of its mouth, never fire. The houses it flies over light up; when it has greeted all of them there is a party in the sky.

## The house

`#casa`: the twins' own house, home to both, where what she has **made** lives (the prizes live in the corners). Five rooms side by side (`world/house/`): the garden, the living room, the kitchen, the book corner and the bedroom. `rooms.js` is the furniture, `brings.js` what each game brings, `folk.js` who lives there, `big.js` how a thing comes to her, `kitchen.js` the pot and the fridge, and `house.js` holds them together (what they share is the object `C`, at its end). Its files come the first time she goes in, and each game's own drawings when its room is near.

- **It only reads** what the games keep (`mellis.*`, and in IndexedDB the radio's shows and the voices of the plays): it never copies, changes nor deletes. What the house itself saves is the hat each twin wears and where the magnets are (`mellis.house`), and the postcards with their place on the fridge.
- **It is a doll's house.** The twins, the cat and her monsters are lifted with a finger and put down anywhere, also in the next room (hold them at the door). A **place** (`places` in `rooms.js`: its piece and its seats, upright and sideways) is where somebody can be put, and `ACTS` in `folk.js` is what they do there; two in one place make something of two (a high five, the seesaw, cheers, a pillow fight). Touching the piece calls the twin who has been still for longer. A new place is one line in `rooms.js` and one function in `ACTS`. Nobody stays still for long, monsters look in at the window and come in by the door, and the cat follows whoever moves. Nothing of this is saved, and nothing belongs to one of the two.
- **A thing comes to her in the room itself**, with no box: the frame off its nail, a book on the rug between the twins, the cork board, a jar; a monster walks to the front of the grass and the next one waits behind; a creature jumps out of its flower; the puppets hang from her finger. The room behind goes soft and still. The way to its game is a small round button on the thing.
- **An empty place is a drawing** (`EMPTY` in `rooms.js`: a frame where a spider sleeps, a bookend holding nothing), and the twins say what will live there; never a reproach.
- **The pot**: two or three things in, a stir, and a dish somebody eats. What it does depends only on what is in it, so she can find it out; there is no luck and nothing to win.
- **A game brings its things with one entry** in `brings.js`: the game, the place (`spot`), how they are read (`read(get)` → a list with an `id` each, the newest first, and nothing for odd data), how one is drawn (`art`), and how it is seen big (`show`) or heard (`play`). The head of the file says each field. If its drawings are in its corner, `world/corners/<id>.js` goes first in `files`: the island brings it (never a second time, which would take its scene away from the corner), as with the stories, whose covers and pages are the game's own paper. `npm test` walks over all of them with a full save of today and of the first versions (`scripts/house-saves.mjs`), empty and odd, and opens every thing big. **A game that changes what it saves, or the order of its files, changes its entry and `NOW` in that file; `OLD` stays.**
- **The library**: the press's books, the stories she reads with the plays she has acted (each one a book with her own puppets in it, and her recorded voice), and the Passaport's books. On the board, the friends whose portrait she made and a photo for each mystery of her casebook, nine at a time: touched, they say what they did. The kitchen cabinet has the potions she invents. There are cobwebs only where there is nothing at all.
- Only the room she sees and its neighbours are filled, with what fits; "+12" slides up a shelf with all of them, which draws only what is on the screen.

### The postcards

📷 on the land, from a region or nearer (`world/postcard.js`, brought by the first tap or the first wonder she plays) takes what is on the screen, also while she plays a wonder (a wonder's `pose` makes it ready for its picture and puts it back: the last three fireworks she sent up are in it wide open, even if they have just gone out): a frame, the island's name, and a stamp with the feast or the season. Nothing else is written on it. She sends it (`Kit.share`; a phone that cannot send a picture keeps it among its files) or hangs it on the kitchen's fridge: `mellis.postcards`, twelve at most and about 35 KB each. The thirteenth asks which one comes down; none goes by itself, and room is always left for the games to save. The land may give its picture with `picture()` (a canvas, or a Promise of one); without it the island looks at the land's own canvas right after it is painted, and a land with nothing painted gets the house on its hill.

## How a game joins

**`node scripts/new-corner.mjs <id>`** does steps 1 to 4 below: it writes a corner that already works and passes the tests, with twelve prizes to be drawn again one by one, and joins it. What is left is step 5 and making it beautiful.

1. **`world/corners/<id>.js`**, with the game's id from `games.js`:

   ```js
   (function () {
     const L = (ca, es, en) => ({ ca, es, en });
     Mellis.world.add({
       id: 'clock',
       name: L('El campanar', 'El campanario', 'The bell tower'),
       landmark: ({ have, total, gold }) => '<svg viewBox="0 0 170 146">…</svg>',   // its house on the land
       prizes: [                                                                   // 12 or more, in the order they arrive
         { id: 'owl', name: L('Na Òliba', 'La lechuza', 'Owl'), draw: (level) => '<svg viewBox="0 0 100 100">…</svg>', trick: 'fly' },
       ],
       mount(stage, api) { … return { arrive(prizeId, level, from) { … }, destroy() { … } }; },
     });
   })();
   ```

2. **`games.js`**: `corner: 12` in the game's entry (exactly how many prizes it has). This is what joins it: the hub's door and the island follow. Its `plot` is already there: every game has one, joined or not.
3. **The game's page**: load `../../shared/world.js` and then `../../world/corners/<id>.js`, after `../../shared/app.js`.
4. **`sw.js`**: `./world/corners/<id>.js` in `PRECACHE`, and its `-scene.js`. And `npm run houses`, now and each time its building or its name changes.
5. **In the game**:

   ```js
   M.world.shadow(el, 'clock');              // the level picker: "You play for this!" with the prize's shadow
   const got = M.world.win('clock', stars);  // once, when the round ends and before any animation: it saves
   M.world.gift(el, 'clock');                // the win box: the one big 🎁 button, which opens the corner
   ```

   `gift` is the main button of the win box. Next to it only a small "play again", and no other button as big.

6. **If the game's old album held what are prizes now**, say it in its entry of `games.js` with `before` (see "What came over from before the island").

`npm test` checks the corner's file against `games.js` and `PRECACHE`: ids, names in three languages, drawings, tricks, and that the scene's file hands over its scene.

### Two files

The land shows the building and some prizes of every corner, so that part must be light; the scene comes only when she goes in, while she flies to the door.

```js
// world/corners/clock.js: prizes, tricks, landmark, words
W.add({ id: 'clock', …, mount: 'scene', own: { prizes, hand } });   // own: whatever the scene needs from here

// world/corners/clock-scene.js
(function () {
  const W = Mellis.world, { prizes, hand } = W.def('clock').own;
  W.mount('clock', (stage, api) => { … });
})();
```

A scene that draws something of the land's box that comes late (`land/later-art.js`: the feasts, what is being built) says so beside `mount`, and it is not put up before it is there: `needs: () => window.Pieces.later()`, as `calendar.js` does.

A corner with a small scene, or with the yard, stays in one file.

## What a corner's file can say

| Field | |
|---|---|
| `id`, `name`, `prizes` | Required. Never rename a prize's `id` once released: it is what is saved. New prizes go at the end |
| `prizes[].draw(level)` | An SVG as text. Level 1 as it arrives, 2 with what its trick needs, 3 may add something of its own. The engine makes the shadow out of `draw(0)`, and the gold of level 3 by itself (see below) |
| `prizes[].traits` | How it goes about outside, `['swims', 'sings']`: first `walks`, `flies` or `swims`, and then what it is like (`sings`, `dances`, `rolls`, `strong`, `runs`, `glows`, `sleeps`, `plays`), which decides what it does when it meets somebody. Give every prize its own. With none it is guessed from its trick (`fly` → `flies`, `splash` → `swims`, the rest walk) |
| `prizes[].trick` | One of the shared tricks, or `function (el, level) → Promise`. With none it gets one by its position |
| `landmark(read)` | The corner's building: its house on the land, and when choosing a trip. It must grow **visibly** between 0, 6, 12 and all, and accept any `have`: the island draws it with the old and the new number when the corner grows |
| `life: false` | The prizes do nothing by themselves (only if the corner cannot live with it) |
| `mount(stage, api)` | The scene, or `'scene'` when it is in its own file. Without it the corner gets the **yard**: the prizes stand in rows and she drags them where she likes |
| `scene()` | Only for the yard: an SVG behind the prizes, `preserveAspectRatio="xMidYMax slice"` |
| `sky`, `ground` | `[day, night]` colours of the background and of the bottom bar, by the hour of the island and not by the phone's dark theme. **With no `sky` the corner gets the island's own**, which is the best choice for a scene out of doors |
| `light`, `orb`, `lamps` | What it takes of the island's light (see "The light") |
| `spots` | Where the visitors stand: three `[x, y]` in % of the stage (their feet), or `{ up: […], side: […] }` when upright and sideways (a tablet) differ. They are up to 72 px wide at 360×640. **Never on a prize or a button**: `npm test` puts three in every joined corner and checks it. The yard makes a row for them by itself |
| `words` | The corner's own words, when its game has no rounds or no stars (see "Its own words") |
| `gild: false` | `draw(3)` is already golden: the engine adds nothing to it (no gold, glow or crown) |

### Its own words

The island says "Play a round and it will come!" and "With two stars it learns a trick!". A corner whose game has no rounds or no stars gives its own, each in CA/ES/EN, and leaves out what already fits:

```js
words: {
  next: [notWonYet, oneStarToGo, almostGolden, golden],   // by level 0, 1, 2, 3
  play: L('A fer-ne una!', '¡A hacer una!', "Let's make one!"),   // the ▶️ button: three short words at most
}
```

They are used on the prize's card, on ▶️ and in the game's `shadow`.

### The light

One hour, one season and one feast for the whole island: a corner has the ones of the land outside, with nothing to write (`world/light.js`). It gets the sky with its sun or moon and the stars, the evening air, what falls from the sky in each season or feast (petals, leaves, confetti…), a string of lights or flags on feast days, and lamps that are lit at night.

| Field | |
|---|---|
| `sky` | Left out, the sky of the land. With it, the corner's own two colours, and the rest of the light stays |
| `orb: false` | No sun nor moon: the scene draws its own |
| `data-turns` on an element of the scene | She turns the place itself with her finger (the world of the year), so it needs no arrows for the prizes out of sight. While it moves its value is `now`: the test of the sizes waits for it to stop |
| `lamps` | Where the street lamps stand, `[[x, y], …]` in % of the stage (their feet), or `{ up, side }`; `[]` for none. The yard has two; a scene has none until it says so |
| `light: false` | Nothing at all: the corner has its own hours (the clock tower, where she moves the sun) |

In the scene, `body[data-night="yes"]` is there for the CSS (lit windows), and `api.light` and `api.date()` for the rest. The phone's dark theme only changes cards, buttons and signs. Look at a corner at four hours with `&at=2026-12-24T21:00#<id>`.

### Drawing a prize

- The root is `<svg viewBox="…">` and nothing else: no `width`, `height`, `class` or `style` on it. Nearly square, the feet on the bottom edge.
- It stands alone: no `id`, no `url(#…)`, no `var(--…)`, no classes, no pictures from outside. The same drawing is on the page many times, and also inside the families' share card.
- Fixed colours, outline `#3a3a5c` about 4 % of its width. It must be told apart **by its silhouette**, at 44 px.
- No text inside.
- **Gold is the engine's**: the prize keeps its own colours in the middle (belly, face, what it carries) and gets golden edges, a golden outline, a glow, a small crown above and a twinkle. So draw no crown and no gold, leave the top centre free, and give each prize a clear colour in the middle: it is what tells two golden ones apart.

### Size

**A prize is never smaller than 56 px** at 360×640 and at 640×360. `npm test` measures it on every joined corner, prizes and shadows, at both sizes and with 130 % text. 12 fit at about 78 px. With more than fit, do not shrink them: show them by parts (floors, rooms, meadows) with ◀ ▶ of at least 44 px, and let `arrive` open the part where the prize lives. The yard does all this by itself.

### `mount(stage, api)`

`stage` is an empty box, `position: relative`, between the top bar and the bottom bar (📒 and ▶️ are the island's). At 360×640 it is about 360×470; on a tablet lying down it is wider than tall. Place things in % and it works in both. Return:

- `arrive(prizeId, level, from)`: the prize has just come out of its parcel (or has improved). Paint it in its place and **return its element**: the arrival flies there.
- `destroy()`: stop everything of your own. Timers made with `api.after` and `api.every` stop by themselves.

Everything in the next section works on the elements made with `api.prize`: put them in the stage as they come, and move your own wrapper, never the button's drawing.

A scene that needs to know what day it is asks `api.date()`: never `new Date()`, which does not follow the test address.

`mount` is called with the levels as they were **before** the parcels that are still closed.

It is also called while the door opens with a zoom, so the stage is **seen** at a tenth of its size and nothing tells you when it has grown. A scene that measures itself uses `clientWidth` and `clientHeight` (the size of the layout), never `getBoundingClientRect()`, or everything stays tiny after a parcel.

| `api` | |
|---|---|
| `levels` | `{ prizeId: 0…3 }`, every prize of the corner |
| `guests` | `[{ corner, id }]`, who is visiting. The island already draws them, as `.w-guest` in the stage |
| `away` | Ids of the prizes that are out visiting. The island dims them |
| `prize(id)` | A `<button>` with the prize as it is now. Put it where you like. Taps already work: a shadow opens its card, a prize does its trick, a golden one offers a trip |
| `paint(el)` | Draws again an element made with `prize`, after `arrive` |
| `poke(el)` | The prize in `el` does what it can do at its level; any other element hops |
| `make(trick, el)` | A shared trick on any element |
| `say(line, el)` | The voice says `{ ca, es, en }`, with a bubble over `el` when given |
| `go(gameId)` | Goes to a game (this one by default) |
| `used(event)` | This tap on a prize was for something of the corner's own (it put the piece on the road): the prize still does its trick, but the island offers no trip and opens no card for it. Call it in your own `click` listener. The trip is still in 📒 |
| `date()` | The land's moment, a `Date` (hour, season, today) |
| `light` | `{ hour, night: 0…1, dark, season, feast }`: how it is outside now. `dark`: the lamps are lit |
| `sky(day, night)`, `ground(day, night)` | Other colours behind the top bar and in the bottom bar while the corner runs (the night falls). One colour serves day and night; with nothing, the corner's own again. The name in the top bar turns light or dark by itself |
| `open(prizeId)`, `target()` | The prize's card · what she plays for |
| `get(key, fallback)`, `set(key, value)` | The corner's own things (who sits where), saved with the island and in the backup |
| `after(ms, fn)`, `every(ms, fn)` | Timers that stop with the corner. `every` also rests in the background, under a card and during an arrival |
| `calm` | "Reduce motion" is on: nothing moves by itself |

Animate only `transform` and `opacity`. Drag with pointer events, and set `el.dataset.moved` while dragging so that letting go is not a tap (see `world/yard.js`). Put your CSS in a `<style>` inside the stage, with the game's id as prefix (`clock-`, `cheetah-`): two corners with the same short prefix would mix the day both are on one page.

### What every corner gets for free

A corner adds no idle movement to its prizes: the island does it, the same for all (`world/life.js`).

- **Their own life**: now and then they look at each other, nap, stroll, wave, or go and play with the corner's **toy**. At most two move at once; nothing with "reduce motion", under a card or during an arrival. A toy is any element of the scene with `data-toy="<trick>"` (the fountain: `data-toy="splash"`): the prize walks to its foot, jumps, and the toy does its trick.
- **The greeting**: when a prize lands, the others turn to it and hop.
- **The trip**: tap a golden prize and 🧳, with its picture, comes to the bottom bar between 📒 and ▶️ (🏠 for one that is away or a visitor). Nothing ever covers the scene.
- **The name plate** shows over the top bar for less than two seconds, never over the scene.
- **The first minute**: with nothing won yet, a finger shows the house and, in a corner, ▶️.
- **Visits**: tap a golden visitor and the three nearest hosts come to dance, sing (one note each) or make a tower with it, a different one each time. For any pair, with nothing to write. A chip sends it home.
- **6, 12 and all**: the landmark grows before her eyes; from 12 there is a party with everybody.

### Smooth on her tablet

What was learnt on a real, weak one (2.5 GB, lying down: 1280 × 680 at 1.5), where each picture has 16 ms:

- **What moves is a small layer; what is big stands still.** A thing moved by hand at each picture gets `will-change: transform` while it moves (without it, everything it stands on is painted again, at every picture). A thing that only waits does not have it: each layer is memory.
- **Never change a scale by hand without it**: every new scale paints all the dots again. A camera calls `WorldCool.zoom(el, k, keep)` at each step, and what there is is made bigger; when it stops, it is painted once, sharp.
- **Nothing big is painted at each picture**: no mask, blur, `drop-shadow` or box with a border growing over the screen. A glow, a flash, a night with a hole or a wave is a canvas of about 100 dots made big (`WorldCool.ring` for a wave; `soft` in `arrival.js`).
- **What cannot be seen does not move**: an endless animation on something with opacity 0 is painted all the same. Its class starts it.
- **A drawing to a picture**: `createImageBitmap(img, { resizeWidth, resizeHeight })` and a `bitmaprenderer` canvas, which work away from the page. `getImageData` and `toBlob` on an ordinary canvas stop it.
- **What covers the corner calls `WorldCool.hold()`**: the scene under it stands still until it gives it back.
- **Opening**: first what is in sight, in small steps, and the rest later. What is asked of the page (`getBoundingClientRect`, `getComputedStyle`) goes before what is written on it, once.

## `M.world`

| | |
|---|---|
| `add(def)` | Registers a corner |
| `target(id)` | `{ id, name, level }` of the prize she plays for, or `null` when all are golden |
| `win(id, stars)` | Saves and returns `{ prize, level, from, fresh, again }` |
| `shadow(el, id)`, `gift(el, id)` | Draw the two pieces, again when the language changes |
| `read(id)` | `{ have, total, gold }`, for the hub's door (golden when complete) |
| `get(id, key, fallback)`, `set(id, key, value)` | A corner's own things |
| `make(trick, el, quiet)` | `hop`, `spin`, `fly`, `sing`, `dance`, `wave`, `glow`, `splash` → Promise. `quiet`: with no sound |
| `last()` | `{ corner, id, level }` of the last prize she opened, or `null` (it waves from the hub's door) |
| `SCALE`, `CROWN` | The notes the prizes sing · the crown's SVG |
| `isOpen(id)`, `whole()`, `ahead()` | Can this game, or a house of this shelf, be seen? · all of the island is open · a step she has won waits to be seen (see "It opens little by little") |
| `reveal()`, `openAll()` | The next shelf her rounds have opened, saved as seen, or `''` · all of it from now on |
| `first(id)`, `play(id)` | Her first time in a game that begins by itself · the address where a game starts |
| `on(id)`, `joined()` | Has this game joined? · the games that have |
| `traits(id, prize)` | How it goes about: `walks`, `flies` or `swims`, and what else it does |
| `wonders(list)`, `wonder(id)` | How far each wonder is · this one is open now |
| `load(id)` | Brings `world/corners/<id>.js` → Promise of its definition |
| `enter(id)` | The same with its scene, when she is going in |
| `mount(id, fn)`, `css` | A scene's file hands over its scene · the style of a prize, for the pictures of the land |
| `pic(id, prize, level)`, `note(…)`, `bits(…)` | A prize as HTML · a sound that respects mute · little things that fly out of an element |
| `already()`, `greeted()` | Who came over from a game's last album and has not been shown yet, `[{ corner, ids }]` · they have been shown |

## What came over from before the island

Some games already had something of hers that is a prize here, so it is not taken back. The first page she opens brings it **once**, with no parcels, and nothing already on the island goes down (a parcel that is waiting is never taken away: the same prize still comes out of it):

- **The clock**: the cuckoos of its last album had the same ids (won → level 1, golden → golden).
- **The Taller**: each craft on the cork board brings a paper friend, the oldest craft first, at the level she had reached with it. The pin remembers which one (`prize`), so trying or changing that craft another day raises the same friend.
- **The market**: every three things she had sold before it joined (`mellis.shop.items`, which stays as the 🧺 of her stall) bring a machine she does not have yet, as many golden as there are three golden things. The game's page does not load `games.js`, so before its first new sale it keeps what was there in `mellis.shop.old`: what she sells from then on brings its own prizes.
- **The theatre**: each folk-tale play she had performed (as golden as its best poster) and each different costume won with three stamps bring one of the company she does not have yet. The posters, stamps, costumes, stickers and films stay in the game's keys, and the corner reads them there. As with the market, the game's page keeps what there was, the first time it opens, in `mellis.puppets.old`.
- **The detectives**: each different animal in her casebook (`mellis.detective.cases`, `mellis.detective.caught`, the old stickers too) lives in the house, golden if one of its cases was; and the secret friends she had met, with their stars. The casebook and the office stay in the game: they show more than the house does.
- **The reading passport**: each book stamped before (`mellis.passport.books`, which nobody but the game writes) brings one of the ship's crew, the oldest book first, already with its trick; from the thirteenth on, the first ones turn golden. What each book brought is the corner's own key `by` (`{ bookId: { p: prize, t: its title in short, d: day, g: 1 once they have talked about it, w: 1 while its parcel waits for another day } }`), so a book pays once even if it is deleted and added again.
- **The wood**: every three foods of Nou's pantry (`mellis.memory.pantry`, which stays and rolls down the tree house) bring one of its animals, as many golden as there are three golden foods; one or two left over bring one more at its first level. As in the market, the game's page keeps what was there in `mellis.memory.old` before its first new round.
- **Inky's workshop**: each book she had printed (`mellis.press.books`, which stays: they are her shelf and the heroes of the workshop) brings a helper she does not have yet: golden the golden books, level 2 those printed more than once. As in the market, the game's page keeps what was there in `mellis.press.old` before its first new print.
- **La baralla de la Pica**: each friend with at least one card of its three (`packs` in `games.js`) in the album (`mellis.cards.album`, which stays), at level 2 with two or more, golden with a golden one.
- **El meu poble**: each place whose sign she had learned (`mellis.town.learned`) brings the neighbour who works there, at the second level if she also knew their job. The page keeps what there was, before its first new mission ends, in `mellis.town.old`: from then on the town keeps learning for the lesson, and each mission brings its own prize.
- **The radio**: each premiere of before (La meva estrena) brings a golden singer she does not have yet, up to twelve. The shows, voices and photos stay in the game's databases: the corner only reads them (they are the boats round the lighthouse), and never creates the database when there is none. The game's page keeps how many premieres there were, the first time it opens, in `mellis.radio.old`.
- **The refuge** (Els animals): the twelve species that are prizes and had already come to her notebook (`mellis.animals.reserve`, `won`), golden if they were golden there. The notebook 📒 stays in the game, as a field guide, and its other sixteen species walk, swim and grow in the refuge as small neighbours. The game's page keeps what there was in `mellis.animals.old` before its first new mission is saved.
- **La roda de l'any**: the stickers of each month (`mellis.memory.calendar`, no longer written) bring the friend of that month: one → level 1, two or three → level 2, a golden one → golden.
- **The potions**: each customer she had helped (`mellis.potions.discovered`) lives in the wood, golden if the story had its ⭐⭐⭐ ending (`mellis.potions.effects`). The garden with its 38 creatures, the shelf of stories and her invented bottles stay in the game; the wood only reads the bottles. A customer she wins once the wood is there is left out (`mine`): a new player's first friend would otherwise come over as an old one and lose the parcel.
- **El cos humà**: every six stickers of its last album (`mellis.body.stickers`) bring an inhabitant of the giant she does not have yet, as golden as her best places (`mellis.body.lessons`, best first). Both stay: the stickers fly out when he sneezes and the places are his teeth. The game's page keeps what there was, the first time it opens, in `mellis.body.old`.
- **Bons amics**: every friend she had helped (`mellis.friends.stickers`, which stays: the yard of the unit reads it) sits on the almond tree, golden if the lesson of their story had its three stars.

- **The stories**: each book on her shelf (`mellis.reading.done`) brings the first of the two who live in it, golden if the book was (`mellis.reading.gold`), and each book she had mended (`fixed` in `mellis.reading.books`) the second, with the stars of that repair. The books stay in the game's keys and are only read: each place of the village stands up as the ending of her last reading says. The game's covers show those same places (`own.placeOf`, in `reading-scene.js`), so its page loads the scene too.

The hub says «NOU!», and the first time the island opens they all appear in one moment, "Look who is already here!" (`WorldLife.already`).

**A game that joins says it in its entry of `games.js`**, with nothing in its corner's file, so the hub's door and the first greeting know before that file comes:

```js
// read(key, fallback): what an older album saved · mine: { prizeId: level }, what she already has in this corner · → { prizeId: level }
before: (read, mine) => ({ dimoni: 3, drac: 1 }),
```

It may be there before the game joins: nothing happens until `corner` is. It only reads. It runs on the pages that load `games.js` (the hub, the island, the families page); what she wins in the game before that is kept, and the higher level stays. The first two are in `BEFORE` (`shared/world.js`), because the Taller also has to write on its pins: `{ got: { prizeId: level }, then }`, and `then` runs only once it is saved. The circuit had nothing saved but its clothes, which it keeps by itself. Older albums, with other prizes, do not come over.

## Weight

**What a phone needs before it sees the island is about 198 KB compressed with all twenty-one corners, and stays under 200 KB** (`npm test` counts it): what `world/index.html` loads from `world/`, and `shared/world.js`. No corner's file is in it. The rest comes by itself, a little at a time:

| When | What |
|---|---|
| The start | The land, the island, the list of games (`list.js`), and `world/houses.js`: the building of every corner at each of its sizes, and its name (about 1.7 KB per corner, compressed). So every house is there, as it is today, in the first picture, and nothing changes when its corner's file comes |
| Behind the clouds, while the ground is being worked out | The drawings of the feasts, the trees of each season, the train and what is not always there (`later-art.js`), what she puts with her own hand (`things.js`), the wonders (`toys.js`, `toys-art.js`, `dragon.js`), what her prizes do together (`meetings.js`), the signs of the games (`doors.js`), the real places (`landmarks.js`, `landmarks-art.js`, `marks.js`), the real places in 🗺️ and the bag 🎒 (`places.js`), who calls her and who comes to visit (`calls.js`, `visits.js`, `visits-scenes.js`, `visits-art.js`, `world/guests.js`), the corner's own page (`room.js`), `life.js`, `arrival.js`, `cool.js`, `cards.js` (📒, a prize seen close, the trips), `moments.css`, and the corners of a waiting parcel and of the newest prize |
| She comes near a corner, or flies to it (`near`) | The corner's own file: its prizes come out of doors, little by little, while the camera is still on its way |
| She lets the island be for five seconds | The other corners where somebody lives, the nearest first and one at a time: from high up the island is full of its people. Never on a phone that saves data (`navigator.connection.saveData`) |
| She goes in | The corner's scene (`yard.js`, for a corner that has none of its own). A trip: the corners she can go to |
| She opens them | The twins' house and the postcards (about 66 KB more, compressed) |

The hub loads one corner (the last prize she opened). Everything is in `PRECACHE`, so with no connection it is the same. While a corner is open the land paints nothing; when she has come straight to it (home from a game), the land is made ready under it, whole and in small pieces, only while the phone has nothing else to do and she has not touched for a second (`warm` in `map.js`), so ⬅️ shows it at once. A phone that saves data only works out the ground, which brings nothing.

**`world/houses.js` is never written by hand**: after changing a corner's `landmark` or its name, or when two branches meet, `npm run houses` (`scripts/houses.mjs`) makes it again from the corners, and `npm test` fails until it is done. What the drawings repeat most is written there with one sign (`SHORT`; the script stops if a drawing already uses it). So `landmark` depends on nothing but `{ have, total, gold }`.

A corner must not count on another one's file, and whatever else it needs from its game it loads by itself in `mount`. The quiet loading asks nothing more of a corner: only that its file does nothing by itself when it is read.

## What is saved

One key, `mellis.world`, included in the families' backup like every `mellis.` key:

```js
{ f: 2,                                           // the format's number: it only goes up, and only when something old changes its meaning
  c: { clock: { p: { owl: 3, cat: 1 },            // levels; a prize that is not here is a shadow
                t: 'fox',                         // the prize she chose, or null
                w: [{ p: 'owl', l: 3, f: 0 }],    // parcels still closed: prize, level, level it had (n: rounds in it, when more than one)
                s: { spots: { owl: [20, 80] } } } },  // the corner's own things
  v: [{ c: 'clock', p: 'owl', to: 'shop' }],      // who is visiting whom
  l: { c: 'clock', p: 'owl' },                    // the last prize she opened (only once there is one)
  h: { l: [{ i: 1, t: 'lamp', x: 12.4, z: -3 }], d: 0, n: 1 },   // her own hand: the things (see "The things")
  o: ['lighthouse'],                              // the wonders already open
  g: { n: 5, d: '2026-06-10' },                   // the visitors she has helped, and the day of the last one
  y: { circle: 1 },                               // what has been told once and is never told again (W.once, W.knows): 'r-serra' a region, 'm-seu' a real place
  u: { n: 2, s: 1 },                              // only while it opens: the steps she has won, and the ones she has seen. With no u, all is open
  b: { clock: ['owl'] } }                         // what came over from before the island and is still to be shown; [] = shown
```

It is read and cleaned every time (`rules.clean`): odd data never breaks the island, and a prize that no longer exists is ignored, not deleted. **What is saved only grows**: what the cleaning does not know (a newer version's things) stays as it is, so a new field needs no change of `f`. Never rename or reuse a key. `npm test` opens a frozen copy of the first format and loses nothing.

## Looking at any state

`world/index.html?fixture=1` works on two test corners and keeps everything in that tab (`sessionStorage`): it can never touch real prizes.

| Address | |
|---|---|
| `?fixture=1` | The land with two corners awake |
| `?fixture=1#maths`, `#fixture`, `#fixture36` | A region · 12 prizes with a scene of its own · 36 prizes in the yard |
| `&levels=3210` | Levels of the first prizes, in order |
| `&all=3` | Every prize at that level |
| `&gift=3` (`&gift=1,2,3`), `&from=1` | A parcel waiting (three) · the prize already had that level |
| `&levels=11111&gift=1#fixture` | The sixth prize: the corner grows (eleven ones: the party at 12) |
| `&guests=2` | Golden visitors |
| `&things=lamp,duck,swing`, `&due=2` | Those things in her bag (🎒) · two still to choose |
| `&all=3&gift=3&from=3#fixture` | A parcel when all is golden: the things are the news |
| `&open=all`, `&open=wheel,balloon` | Those wonders, already open |
| `&all=2&meet=choir` | Two prizes in that meeting, again and again |
| `&placed=300` | 300 things standing all over the land, some where they cannot be: for smoothness, and for what the land does with them. `&before=1`: put on the land there was before Mallorca, so they come over |
| `&at=2026-12-24T21:00` | The land at another hour and season |
| `&play=fixture` | A pretend game: the shadow, one, two or three stars, and the 🎁 |
| `&corner=clock&n=12` … `#clock` | The same options on a real corner's file, also before its game has joined |
| `&land=double` | The simple land of the tests |
| `&keep=1` | Keeps what this tab already had |

In the console: `Mellis.island.land` (`where`, `flyTo({ corner: 'clock' })`…), `Mellis.island.go('clock')`, `Fixture.set({ corner, levels, all, gift, from, guests })`, `Fixture.win(3)`, `Mellis.world.state()`.

### The workshop

`world/workshop.html` shows everything side by side, for whoever draws a corner: each building as it grows, each prize at its four levels (a tap does its trick) with its traits, the wonders with the number of prizes that opens each, the meetings (▶️ plays one), the things, and the land at four hours of five days of the year. It saves nothing. No link leads there and no phone downloads it (`BUILDERS` in `scripts/validate.mjs`). A corner is not finished until it has been looked at there, light and dark.
