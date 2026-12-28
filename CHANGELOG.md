# Changelog

All notable changes to Laboratorio Mellis. Format: [Keep a Changelog](https://keepachangelog.com/), versions: [SemVer](https://semver.org/) — new game or feature = minor, fix = patch.

The kid-friendly version of this list lives in `data/news.json` (shown on the hub's 🎁 button).

## [1.81.2] — 2026-12-28
### Changed
- Kit 1.9.0: every RV Labs app has a share button in its footer. The hub keeps its own (💌), so the kit's is left out there (`share: false`).
- Service worker cache `laboratorio-mellis-1.81.2`.

## [1.81.1] — 2026-12-28
### Changed
- Taller Mellis: on a tablet lying down each step fills the screen, the drawing as tall as it can be and the words big beside it, to be read while she folds.
- Service worker cache `laboratorio-mellis-1.81.1`.
### Fixed
Measured on the girls' tablet (Galaxy Tab A8), pictures a second:
- Els animals: 30 → 60. The plants in the wind turn instead of leaning (`skewX`).
- El meu poble: about 40 → 57 standing, 32 → 50 walking about. The foam of the stream slides in small pieces instead of having the whole ground painted again (`stream()`, `town-ground.js`), a neighbour's steps no longer have all the drawing in them worked out again (`--x` and `--y` are not handed down), and the small things on the houses wait while the town goes by.
- Els animals: on a tablet lying down the six places are in two rows; in the old columns one lay over the name of another.

## [1.81.0] — 2026-12-28
### Added
- **The first round of Passaport lector** (`?go=1`, `go: true`): somebody with no home wants to live in a book of hers. She gives it its colour and how it makes her feel, stamps it, and opens it to see who has moved in: the friend of her first parcel. No camera, no typing and no book needed at hand. Her stamp stays in the passport only if it is still empty; no book, reader or photo is ever touched.
- **The first round of Pop, pam, pum!** (`?go=1`, `go: true`): alone with Pum, she taps her four-beat clap loop on the audio clock (waiting for her first touch) to wake her parcel musician on the drum, adds her stomps to bring in the rest of the band, plays along with the tiny orchestra and conducts (`🐭`, `🦖`, `🧊`) to a drumroll, bow and her first parcel without touching saved records.
- **The first round of Taller Mellis** (`?go=1`, `games/crafts/crafts-first.js`): a top hat alone on the grass, because it does not snow. She folds a sheet with her finger, cuts it as she likes, opens her own snowflake, and it snows flakes like hers until the snowman comes up under his hat. Her flake is on the cork board, and the menu asks her to make a real one.
- **The first round of Ràdio Mellis** (`?go=1`): a programme of three words. Holding 🎙️ she roars for a lion, says hello for a little balloon and goodbye for both; then the red button puts it on the air, and the voices come out of the wrong mouths: the lion squeaks her hello and the balloon flies about with her roar. The balloon is in her first parcel. With no microphone the phone does the voices. Nothing is recorded to keep: her plays, her half play and her premieres are not touched.
### Changed
- Every game and lesson (21) now has its first round: `scripts/validate.mjs` asks for `go: true` in `games.js`.
- Passaport lector: with reduced motion the stamp keeps the same pauses as for everybody, so «Segellat!» is heard whole.
- Service worker cache `laboratorio-mellis-1.81.0`.
### Fixed
- La impremta boja's corner: with no helpers yet, the finger on the lever and the one on ▶️ take turns from the start (both could show for a few seconds).

## [1.80.0] — 2026-12-28
### Added
- **The first round of Teatre de titelles** (`?go=1`): *The Wolf's Party*, a little play of its own. She walks the wolf to the little pig's door and makes him bow, takes him to the two things asked for in English, and makes him jump to blow out his candles before the bows and the flowers. Her puppets, stamps, posters and films are not touched.
- **The first round of La baralla de la Pica** (`?go=1`, `go: true`): a three-goal match played with Pica (same colour, an easy sum, and a table swap for a matching pair, with the Mellis rule) straight into ripping open her first foil pack of Wonder Cards and her parcel.
- **The first round of Contes en veu alta** (`?go=1`): a pop-up book lies flat with En Drac asleep in it, and it is her voice, reading three short sentences, that stands the page up, brings him something to eat and blows up a burp with her present in it. The microphone is asked for when she taps 🎙️; without it she reads and taps ✅, and the same things happen. None of the eight stories is used, and nothing she has saved is touched.
- **El meu poble: first round (`?go=1`, `go: true`).** Straight into leading three neighbours along the streets to the door that helps them (finger on the first walk, the Mellis rule on wrong doors, a fire-truck rescue on the third), lighting the square at night and winning her first parcel without touching saved progress.
- **The first round of El cos humà** (`?go=1`): na Bruna sleeps in front of a pot that rattles. She touches the sense that finds out each thing (ears, nose, eyes, hand, tongue), the lid flies off, na Bruna eats it all and, hic!, out of her mouth jumps the one who waits in her first parcel.
- **The first round of Els animals** (`?go=1`): four pairs of eyes in the wood, a photo of each animal from one easy clue, and a last picture with the photographer in it too. Her reserve, its stars and its notebook are not touched.
### Changed
- Contes en veu alta: without a microphone its button shows ✅ instead of 🎙️, and a question of the phone's about the microphone that nobody answers no longer holds her: she taps again and goes on without it.
- The browser tests take about half the time: the page's own time goes three times as quick in them (`pace`, `scripts/pool.mjs`), and the tests of the voice share one browser and get their clips from the test server.
- Service worker cache `laboratorio-mellis-1.80.0`.

## [1.79.0] — 2026-12-28
### Added
- **La impremta boja: first round (`?go=1`, `go: true`).** Straight into cutting two short stuck-together lines of its own (finger on the first cut and on the red lever), printing with the Mellis rule, and watching the hero peel out of her first page onto the parcel without touching her shelf or any saved page.
- **The first round of L'escola dels monstres** (`?go=1`): straight to a grey sleeping pupil and a finger on its colour. She wakes it with ⚡, it finds nobody to play with, she makes it a friend, and the two dance or fly together for her photo.
- **The first round of Rellotgeria Tic-Tac** (`?go=1`): a day of a cuckoo in four o'clocks. She turns only the short hand, the sun and the moon go with it, and at each hour the cuckoo comes out of the house and does what that hour is for. That same cuckoo is in her first parcel.
- **The first round of La roda de l'any** (`?go=1`): she tears yesterday's page off the calendar and today is there; both get on the week train, she finds the three days that follow by tearing their pages too, and the train comes round with a present. Nothing she has saved is touched, and the page of the day is still there to tear.
### Changed
- Service worker cache `laboratorio-mellis-1.79.0`.
### Fixed
- Passaport lector: on a tablet with bigger text a child's fifth face could lie under the next child's row, where the faces are wider than the Mac's (seen by GitHub's test).

## [1.78.0] — 2026-12-27
### Added
- The families' guide has a link to the first round of a game, the one that teaches it («La primera partida»), so that it can be played again (the seven games that have one for now).
- **Bons amics** opens on Jan's scraped knee on a first visit. She can see what laughing does, wipe his tears and put on the plaster for her first parcel.
- **El mercat de la Guardiola: first round (`?go=1`, `go: true`).** Straight into four customers on a simpler counter with 1 € and 2 € coins (one coin, another coin, 2 + 1, 2 + 2), a finger on the first coin and on Pay, and a short *Tot venut!* with those four straight to the parcel, with no long ticket.
- **Què tenc al cap?** opens with three solo guesses and a turn describing a card to Capell, who makes two silly guesses before he gets it.
- **The first round of Agència de detectives** (`?go=1`): straight into the dark with a finger on the torch, two traces, three suspects, «Ets tu!» and a small reconstruction of its own. None of the 36 mysteries is used, and nothing she has saved is touched.
### Changed
- The first round is for anyone who has no prize of that game yet, also with the whole island open (before, only while there were clouds).
- **Phones are upright only.** A phone on its side shows the twins asking to turn it (`kit/turn.js`, kit 1.8.0), and meanwhile time stands still: no heart, second or spoken line is lost, and a recording stops. Only the rounds of Què tenc al cap? are played sideways. Tablets and computers are as before.
- Service worker cache `laboratorio-mellis-1.78.0`.
### Removed
- The layouts for a phone on its side: 71 blocks of CSS and the code that chose between the two.

## [1.77.1] — 2026-12-27
### Fixed
- On a slow phone or tablet the names of a region could be laid over its houses, and stay there: they were placed while the drawings of the houses were still leaving the screen, or before every house was drawn, and nothing placed them again. They now keep away only from what stays (`settle` in `world/land/map.js`). Seen by the tests on GitHub, and repeated here with the browser slowed down six times.

## [1.77.0] — 2026-12-27
### Added
- **A calmer first visit.** Who has never played finds three houses on the island (El bosc de la Nou, Laboratori de pocions, El circuit de na Chita) and soft clouds over the rest, instead of twenty-one houses at once. Every finished round opens one region more, five in all; a button in the list of games opens everything at any time. Families told us the whole island was too much at first.
- **The first tap on a house goes straight into an easy round, with no menu** (`?go=1`, `go: true` in `games.js`): four pairs of the same picture, a potion of four doses, a race of five gates that waits for her first tap. The menus and the house come afterwards.
- After her prize the big button of the corner is the way to the clouds («Cap als núvols!»), until the island is whole.

### Changed
- While the island opens there are only games, prizes and clouds: no things to choose, bag, camera, visitors or wonders, and the houses wear only their round picture.
- Who comes in by a shared link to a game is new too, and finds that game again among the first houses. Who had already played keeps the whole island, as before.
- The families' guide says first what this is and what each game does; installing, the voice, the backup and sharing a prize come after.
- The picture under a shared link (`icons/og.png`): the twins begging for "5 more minutes!", from the new trailer.
- A parcel tapped while it still falls opens as it lands, and the twins speak to both girls ("Tocau-lo!", "Tocau-nos").
- The corner's page (`world/room.js`) comes behind the land, so the island starts a little lighter.
- Service worker cache `laboratorio-mellis-1.77.0`.

### Fixed
- Coming straight to a region of the island could show it too close, with a house cut off at the edge.

## [1.76.3] — 2026-12-27
### Changed
- **A mistake has a new sound, and nobody says "oh oh" any more.** Three knocks on the twins' wood that stumble down, the right-answer sound upside down (`sounds.oops`), in every game and lesson and the same in the three languages; five when no hearts are left (`sounds.noHearts`), and then the voice says only that. Chosen by ear among the ideas of three agents, after families said that the spoken "oh oh" sounded bad and could not be translated. The broken heart is bigger, with no text under it.
- Choosing the wrong feeling in *Bons amics* has the same sound.
- Shorter comments in the island's files: it was over its weight limit on GitHub, whose gzip makes them a little heavier.
- Service worker cache `laboratorio-mellis-1.76.3`.

## [1.76.2] — 2026-12-27
### Fixed
- **On the first visit to the island, a tap where the hand points opens the house.** The children with kites who walk behind the tree took the tap, although nobody could see them there, and nothing opened. While the hand is on a house, all of it is its door; and at any time a child or an animal behind a building no longer takes the finger from it.

### Changed
- The island's test puts somebody behind and before that house and touches all around the hand.
- Service worker cache `laboratorio-mellis-1.76.2`.

## [1.76.1] — 2026-12-27
### Fixed
- **On upright phones a name on the island could stand over its own house and hide it.** The names of a region are now placed all at once, at the foot of their houses, and every house is seen; the camera looks from a little higher, and Palma is framed a little to the east.
- A name finds its place again when the drawing of a house arrives late.

### Changed
- The island's test also checks, in the five regions, upright, sideways and with bigger text, that no name covers its house or another name's ▶️. It taps a house with no name over it, so it passes on a slow machine too.
- Service worker cache `laboratorio-mellis-1.76.1`.

## [1.76.0] — 2026-12-27
### Added
- **English is recorded too**, in a lively British voice, and an English word plays its clip on a Catalan or Spanish screen as well.
- **The puppets of the English theatre have voices of their own**, one for each kind of character (`speech/puppets/`, `PuppetVoices.say`): British lines with the colour of invented characters, nobody's real voice. A line with no clip is still the phone's voice, bent for its role.
- One recorder for all of them (`speech/recorder.mjs`), run by hand on the family's Mac: `npm run speech:ca`, `speech:es`, `speech:en`, `speech:puppets`. Each clip is listened to by a recogniser and checked for missing words, pace, silences and clipping (`docs/DEVELOPMENT.md`, "The Spanish and English voices").

### Changed
- **Spanish has a new, livelier voice**, the same one as in Catalan.
- Every Spanish and English line was reviewed one by one before it was recorded.
- A line with no clip is a warning in `npm test`, never an error: the phone reads it.
- The voices' credits on the families page.
- Service worker cache `laboratorio-mellis-1.76.0`.

### Removed
- The GitHub workflow that recorded Spanish, and its old voice. GitHub records nothing any more.

### Fixed
- English counting: "There is one ball", never "There are one balls!", and "teddies".

## [1.75.0] — 2026-12-26
### Added
- **▶️ on every house's name on the island**: one tap starts its game. The rest of the name, and the house, still open the home of its prizes.
- **A Share button in the hub's footer**: the phone's own share sheet with a few words and the lab's address, or both copied where there is none (`M.share`, also used by the families page).

### Changed
- **A calmer island, with its games first** (`docs/WORLD.md`, "Games first"). In a region the camera looks from a little higher, each name stands at the foot of its house, the neighbours go pale and lose their signs, one prize waits at each door (the others, and the villagers, come out from close), and there are fewer plants, lamps and small houses. What she placed by hand is never hidden.
- From high up the games' signs are bigger, and as bright at night as at noon; the places with no games have softer names.
- **One invitation at a time**: the parcel that waits, or one house whose game she has not played lately. The visitor of the day, the surprise and the real places are there to be found and no longer call.
- The pale neighbours are a colour in the shader the land already had: no extra pass for a weak graphics card.
- Service worker cache `laboratorio-mellis-1.75.0`.

### Removed
- The line about new things in the bag, and the bag's hop: its number stays.

## [1.74.2] — 2026-12-24
### Fixed
- The island on a Pixel 10 (PowerVR graphics): a drawing could come out shuffled in squares, and the phone could then take the canvas away. Its drawings now go up without a single copy inside the graphics card, the step that breaks its driver.
- When a phone takes the canvas away and the browser gives no other, she gets the list of games in about five seconds; before, she stayed in the clouds for ever.
- Coming back on a new canvas no longer mixes the looks of the old one with the new one, and a canvas lost while it is being made is tried again.
- Service worker cache `laboratorio-mellis-1.74.2`.

## [1.74.1] — 2026-12-24
### Fixed
- The hub's news button no longer bounces under the notch of a phone held sideways.
- On a phone that is never idle, the voice clips still come down (they could wait for ever).
- Service worker cache `laboratorio-mellis-1.74.1`.

## [1.74.0] — 2026-12-24
### Added
- **The island is Mallorca**: its real outline (Natural Earth, public domain) and nine regions under their real names, sa Dragonera and Cabrera among them. What she had placed comes over once, beside the same house or place; plot numbers are the same.
- **Ten real places** (La Seu, the Sóller train, Lluc, the caves…): each with its act, its name and one true sentence (`docs/LANDMARKS.md` has the sources). Now and then one calls. The first time she comes down to a region, the twins say where it is.
- **«Jocs»**, the list of every game on the island, region by region: a big ▶️ straight into the game, the last one first, "NEW!" until it is played. It answers before the land is painted, and without it on a phone that cannot draw it.
- Service worker cache `laboratorio-mellis-1.74.0`.

### Changed
- **One way in**: the hub has the twins and one door, L'illa de les Mellis: Mallorca from the sky with every game's house, the last prize waving, the parcel that waits. A tap flies in with the twins' balloon, over the blue sea all the way.
- 🏠 in a game or lesson goes to its own house on the island, with ▶️ to play again at once.
- ⬅️ and the phone's back button take the same steps: prize, album, house, list or region, whole island, hub. What she has left never comes back.
- ▶️ always starts the game. The first visit has one invitation. Anything she asks for stops what the island was telling.
- **The land is smooth on a weak tablet**: the ground and the still sea are painted once and then only read, within a budget of dots; about 60 pictures a second where there were 30, with three times the dots. The number of dots changes at most once a visit, at rest, and is remembered.
- **The island opens behind the twins' balloon in the clouds** (`world/land/`, only transforms, so the work behind never stops it), and gets ready under an open corner. If the land cannot be made ready, the list opens.
- **Lighter houses**: big moments, golden prizes, cameras and waves no longer repaint the scene; a tap on a golden prize no longer lays the house out again (`docs/WORLD.md`, "Smooth on her tablet").
- Lying down, the hub shows the whole island beside the twins, and the paper village its wide landscape.
- On a first visit straight to the island, the service worker waits for a quiet moment and downloads one file at a time.
- `world/index.html?meter=1` shows pictures a second, stops and dots.
- One news button at a time on the hub.
- Tests: the island's browser tests wait for states, not for times, and never run two at once.

### Removed
- The hub's shelves, cards, progress rings and ⭐ Today row, and the island's ◀ ▶ arrows.
- The blurred halo round golden prizes inside a house (the edge, the crown and the twinkle stay).

### Fixed
- With bigger text and the phone sideways, nothing covers what she taps in Què tenc al cap?, La roda de l'any, Els animals, Agència de detectives, Rellotgeria Tic-Tac and Passaport lector; Els animals also upright.
- The region's name after leaving a house, the name plaque over the languages, and a rectangle behind the passport's drawing.
- The hat shop's twin has her arms, and the hills of Chita's track no longer end in a square.
- Turning the phone while a page opens no longer leaves an uncaught error.

## [1.73.1] — 2026-12-24
### Fixed
- The island: a tap meant for ⬅️ that lands just after it has turned into 🏠 (a double tap, or the land flying back by itself) no longer takes her out of the island.
- Service worker cache `laboratorio-mellis-1.73.1`.
- Browser tests of the island and of the giants no longer depend on how fast the computer is.

### Changed
- Every fixed Catalan line of the lab is recorded now: the last lines of the island, the lessons and the stories.

## [1.73.0] — 2026-12-24
### Added
- **The island says what it is**: every house carries its game's icon from any height, ringed in the colour of its shelf, the signs of a region name its games, and the circle (play, the balloon brings the prize, it lives in the house) is told once to who already has prizes. The 🗺️ list has a ▶️ straight into each game.
- **The first visit**: the first look goes down to one house where a shadow peeks out, and the next wonder shows who it needs.
- **Somebody comes to visit**: from three prizes on, one visitor each day she opens the island, with a wish one of her prizes can answer, ten big scenes, and a tile for the wall by the beach. No luck, no streaks, nothing lost on a missed day.
- **The dragon of La Dragonera**: asleep, with a scale for each game. When all of them are whole it wakes up and flies with a friend of each.
- Service worker cache `laboratorio-mellis-1.73.0`.

### Changed
- **A cooler phone**: the land and the corners paint fewer pictures a second when nobody touches them, and wake at the first touch.
- The island's start is back under 200 KB with the twenty-one houses in it.
- New Catalan recordings for the lessons and corners of the last releases.

## [1.72.0] — 2026-12-24
### Added
- **El meu poble, new from top to bottom**: she is inside the town, takes neighbours by the hand, reads the signs, lights the party, sorts the bins in her own square and turns a crank that takes the square back to Granny's days.
- **El nostre poble**, the corner of El meu poble: a finger that moves brings the two giants running and leads them through the streets, with the camera close to them; each of the twelve neighbours who joins changes the whole parade, and at the end they make a human tower that fills the screen. Six pairs of friends do something big when they live next door.
- **El far de la ràdio**, the corner of Ràdio Mellis: a lighthouse that repeats her voice, twelve singers who each change the sound and the whole place, and La gran emissió, six shows with an ending that grows with the number of singers. The plays the family has saved come by boat and light up the houses of the coast.
- **Ràdio Mellis**: three short plays for two (an elephant, a button, a lost sock).
- Service worker cache `laboratorio-mellis-1.72.0`.

### Changed
- **All twenty-one games and lessons live on the island now**: the trophy room is gone (an old link to it opens the island), and the rings of the hub, the families page's share card and the backup's count read the island.
- Ràdio Mellis: a play read aloud brings its parcel when a third of its lines have any voice above the phone's background noise, and a half-read play is kept until its show has been saved.
- The prizes won before in these two come over to the island once.

### Fixed
- The island: the Reserve of Els animals read everything saved many times per picture and kept a whole processor busy (a hot phone); it does so no more.
- El meu poble and Ràdio Mellis: the emoji grids keep their width on Android, whose emoji are wider.

## [1.71.0] — 2026-12-24
### Added
- **El taller de na Tinta**, the corner of La impremta boja: twelve helpers, a printed page that rides the belts, a hero with a feast for every pair of helpers, and a lever that makes a different disaster when the page is empty.
- **La impremta boja**: three new books (a frog with hiccups, a cat that fishes a whale, a king with no trousers), 15 books and 60 pages in all.
- **El poble dels contes**, the corner of Contes en veu alta: a pop-up village with sixteen characters she throws into the book, eight pages and 28 mixed stories.
- **Contes en veu alta**: two new stories (the clay whistle that told secrets, the giantess who was afraid of heights), and a drawn scene for every part; the covers show the ending she chose.
- **El niu volador de la Pica**, the corner of La baralla de la Pica: sixteen friends in one tree, and a nest that flies the roads she draws in the sky.
- Service worker cache `laboratorio-mellis-1.71.0`.

### Changed
- **La baralla de la Pica**: the pack trembles, glows and is pulled open by the Pica herself; several card facts rewritten.
- **La impremta boja**: the hero lands on the parcel, a tap goes to the next line, and a finger shows a new player what to do.
- The house on the island shows her stories with the same drawings as the game.
- The prizes won before in these three games come over to the island once; their collections leave the trophy room.

### Fixed
- Contes en veu alta: the grass hid the characters on low screens.
- La baralla de la Pica: the card grids shrink on Android instead of pushing the page wide.
- The test of the island's painted land failed after nightfall by the real clock.

## [1.70.1] — 2026-12-24
### Fixed
- Passaport lector: sideways with bigger text, on an Android phone, the drawings for the cover pushed the page wider than the screen.
- Service worker cache `laboratorio-mellis-1.70.1`.

## [1.70.0] — 2026-12-24
### Added
- **La casa de les Mellis**, on the island: five rooms with everything the girls have made (paper crafts, monsters, songs, radio plays, puppets, printed books, cases), each one alive when touched.
- **Postcards**: 📷 takes a picture of the island as she sees it, also in the middle of a wonder, to send or to keep on the fridge of the house. The fireworks are hers to draw with a finger.
- **El cos humà, new from top to bottom**: a journey inside na Bruna in the twins' glass Bubble. Eight places that work under her finger, eight missions and their finales, following the 2nd-year curriculum.
- **El gegant Atxim**, the corner of El cos humà: a see-through giant, twelve inhabitants who play to his heartbeat, twelve sneezes replayed from a line of handkerchiefs, and teeth for the places she has finished.
- **Els animals, new from top to bottom**: La Reserva, the island cut from the mountain to the sea floor, with real species of the Balearics and six missions (photo safari, beaks and legs, seeds, births, caring for the beach, food chains).
- **El refugi**, the corner of Els animals: a land she shapes with her finger, always the same sand, where twelve Balearic animals find their place, have babies and each change everything when tapped; a mountain pulled up to the sky bursts.
- **Bons amics, new from top to bottom**: 18 stories acted out on a stage, feelings in full screen, a film she winds back to try something else, a mirror for making faces and a hedgehog that breathes with her.
- **L'ametler dels amics**, the corner of Bons amics: eighteen friends in an almond tree, tied with ribbons. The longer the chain of friends, the bigger its end; with all eighteen the tree dances.
- **El templet de la plaça**, the corner of Pop, pam, pum!: twelve animal musicians on one beat, conducted with a finger, six events set off by who plays together, a street parade down to the sea, and the family's saved songs played with the band (read only).
- Service worker cache `laboratorio-mellis-1.70.0`.

### Changed
- **The island opens sooner**: about 180 KB before the first picture, with every house in it; the prizes of the far corners come out quietly while she looks.
- **Pop, pam, pum!**: a finished song wins a parcel. Tapping an instrument or Pum previews its sound, 🎲 suggests a rhythm, and dots show the earlier players' beats.
- The prizes won before in these four games come over to the island once; their collections leave the trophy room.

### Fixed
- El cos humà: two Catalan lines (the cough and the shoulder), and the map fits 360×640 without scrolling.

## [1.69.0] — 2026-12-24
### Added
- **L'illa de les Mellis grows**: eight wonders that many prizes wake up together (the lighthouse, the little train, the big wheel, the firework harbour, the orange balloon, the submarine, the whale and the cable car), each with something to do with the finger; 15 kinds of meeting between friends of different games; 28 things to place on the land, two to choose from in every parcel, and a bag that keeps them.
- **La casa de na Xiruca**, the corner of Laboratori de pocions: an enchanted wood with 16 friends who live in it. A friend jumps into the cauldron and makes a cloud with its spell; what it rains on is enchanted (16 spells, two at a time, five things at once). Two enchanted things that meet set off one of 12 big events, and each one seen lights a lamp of the garland that plays it again.
- **La capelleria d'en Capell**, the corner of Què tenc al cap?: a hat shop with a stand she turns with a finger. Each of the 12 hats opens its own world, a second hat changes its sky, its ground and who lives there, three make a tower, and everybody parades down a Mallorcan street to the square by the sea.
- **El vaixell dels llibres**, the corner of Passaport lector: a ship with twelve readers that grows from a rowing boat to a flying ship and sails to the land of every book of the family. Nine kinds of land, each with a great moment that changes with one, two or three friends ashore.
- Service worker cache `laboratorio-mellis-1.69.0`.

### Changed
- **Passaport lector, renewed**: adding a book takes four short steps, each sticker builds a piece of the book's land, and she brings the stamp down herself. The club die has 36 questions, and talking about a book turns its friend golden. Books, photos, ratings and stamps keep their format; books stamped before bring their friends once.
- **Què tenc al cap?**: the hat she has won opens into its world at the end of the game and flies to the island.
- **The island**: the parcel waits beside the door, clear of the building, and every house of a full region says who it is, with its name or with the drawing of its game.

### Fixed
- **The island**: a corner could end up scrolled off centre, almost empty, when something outside the screen took the focus.

## [1.68.0] — 2026-12-24
### Added
- **La casa de l'arbre**, the corner of El bosc de la Nou on the island: twelve animals in a tree where things roll down. She pulls the rope, and each animal changes what passes. She arranges the chain by dragging them, or sends them down in the basket. When a light passes all twelve lanterns, the whole tree dances.
- **El nostre teatre**, the corner of Teatre de titelles: a string stage where her own puppets act in any costume she has won, and twelve members of the company each do a job in the show. Each evening leaves a poster at the door, next to those of her four plays. Plays performed and costumes won before bring their prizes over.
- **El món de l'any**, the corner of La roda de l'any: the year as a small round world she turns with a finger, twelve months of one Mallorcan landscape. One friend for each month, 12 acts between neighbours, 11 reactions when a friend visits another season, and a night feast for everybody.
- Service worker cache `laboratorio-mellis-1.68.0`.

### Changed
- **El bosc de la Nou**: a round now ends with a parcel for the island. The pantry screen is gone; its foods are kept and roll down the tree, and every three bring an animal over.
- **Teatre de titelles**: each round, and each new performance of a play, ends with a gift for the island. The puppets' shelf leaves the trophy room.
- **La roda de l'any**: the month stickers come over to the island as prizes, and the sticker album leaves the game. Sideways, the box at the end of a round has two columns, so the parcel button is always in sight.

### Fixed
- **The island**: the first parcel of a new player could disappear when the same prize also came over from the game's last album. A parcel that waits is never taken away now.

## [1.67.0] — 2026-12-23
### Changed
- **Laboratori de pocions, renewed.** Sixteen drawn customers come to Xiruca's shop, and each potion ends in its own little story, with a moment for her finger and another ending on ⭐⭐⭐. The cauldron takes the screen and answers every ingredient; short gestures between the doses (stir, bellows, stardust, a bottle to shake). One big button starts the level that suits her, and a recipe book holds all twelve: numbers up to 999, halves and doubles, litres in a jug, and mixtures in a real glass (guess, drop, stir, choose the tool that separates them). The bench mixes two spells at once, and a shelf keeps every story and every invented bottle. A last shelf shown after two misses now brings its prize. Everything saved is kept.
- Service worker cache `laboratorio-mellis-1.67.0`.

### Fixed
- **The island**: on a slow or busy phone a short tap on the land (the parcel, a house) could count as a long press and be lost. How long it lasted is now told by the finger's own times.

## [1.66.0] — 2026-12-23
### Added
- **La casa dels detectius**: Agència de detectives joins L'illa de les Mellis with 23 prizes (its 20 animals and the three secret friends) and a building that grows from a stall to a tower with a searchlight. Its corner is one toy, hide and seek in a house cut open: every animal hides in its own thing, she looks for them with a torch in the dark, by day or night, and the found ones go down a slide through the whole house; or she hides them herself for her sister or for the owl. In the game, the lobby shows the prize she plays for and the culprit hands over the parcel; a secret friend she meets comes to the house in the next one. The animals she had already caught and the friends she had met are there from the start.
- Service worker cache `laboratorio-mellis-1.66.0`.

## [1.65.0] — 2026-12-23
### Added
- **Agència de detectives, renewed.** A case is now a dark scene searched with a torch: 13 kinds of trace, each with its own small task and worked example. She never leaves the place: tasks in the torch's light, clues in her notebook, suspects on a cork board with a red thread. *La reconstrucció*: 36 little endings acted out on a full-height stage. A casebook of 36 folders, unsolved cases dealt first, and a great hall that fills up to a party with all 36. A secret friend to discover (three in all), and *Crea un cas*, where one twin prepares a case for the other. The trophy now counts the 36 mysteries. Saved cases, office and album are kept.
- Service worker cache `laboratorio-mellis-1.65.0`.

## [1.64.0] — 2026-12-23
### Added
- **L'illa de les Mellis** (`world/`): one rewards world for the lab. A living land she travels with a finger, with its regions, its own hours, seasons and feasts, animals and surprises, and a place for every game. Five games live there: Rellotgeria Tic-Tac, El circuit de na Chita, L'escola dels monstres, Taller Mellis and El mercat de la Guardiola.
- A finished round brings a parcel by the twins' balloon to the door of the game's corner, and one tap opens it. ⭐ the prize arrives, ⭐⭐ it learns a trick, ⭐⭐⭐ it turns golden and can visit other corners. She chooses which shadow she plays for. No luck and no streaks, a level never goes down, and everything is saved before anything moves.
- Each corner grows at 6, 12 and all its prizes. All the prizes together open the wonders of the island, one by one.
- **La nostra parada**, the market's corner: 12 machines with a trick each and customers to serve with a working till. Every machine on the same customer brings a fanfare, a bigger payment and a photo that stays in the stall.
- The hub has a window onto the island, with the last prize she won and the parcel that waits. The families can share a prize as a card and read how the island works.
- For new games: `node scripts/new-corner.mjs <id>`, the workshop (`world/workshop.html`) and `docs/WORLD.md`.
### Changed
- The clock's cuckoos, a machine for every three things sold at the market and a paper friend for each craft on the cork board are already on the island. The circuit keeps Chita's clothes, and the monsters and photos she made stay in their games.
- The trophy room keeps the collections of the games that have not joined yet, and says where the five that moved are.
### Fixed
- A new version no longer stays waiting behind the old one: Chrome sometimes lost the service worker's request to take over.
- Service worker cache `laboratorio-mellis-1.64.0`.

## [1.63.0] — 2026-12-23
### Added
- **Teatre de titelles**, renewed: every puppet hangs from its strings on a big stage and follows her finger (drag to walk, flick to jump, hold to bow, two puppets with two fingers). Four folk tales to act in English (the enormous turnip, the three little pigs, Goldilocks, the gingerbread man): she chooses who plays whom, says her lines, and then watches the opening night with her own voice. *El meu espectacle* records a show of her own (the last six are kept), and four new packs (house, body, farm, toys) join the school units. Stamps, costumes and saved puppets are kept.
- Service worker cache `laboratorio-mellis-1.63.0`.

## [1.62.0] — 2026-12-23
### Added
- **El bosc de la Nou** replaces Memory de la Nou: four places in a wood (*Davall les fulles*, pairs with 13 decks; *Què falta?*; *El camí que canta*; *Portes que sonen*), alone or as a team with a bow for each girl. The glade goes from day to gold to a blue dusk with lanterns as she finds things, times tables show their groups, and every round ends with the feast: guests arrive, eat, play, share a cake and toast. Progress is kept.
- Service worker cache `laboratorio-mellis-1.62.0`.

## [1.61.1] — 2026-12-23
### Fixed
- The twins' voice: a phone brings what a game says only when that game is opened, as it already did with the lessons' cards. What comes down by itself goes from 11.4 MB to 2 MB a language, and a new game adds nothing to it.
- Service worker cache `laboratorio-mellis-1.61.1`.

## [1.61.0] — 2026-12-23
### Added
- **El mercat de la Guardiola** (was La botiga de la Guardiola): the shop is now a market stall with eight levels. New: two things in the basket, which basket can I afford, change detective and make a euro. 36 products, each at a believable price, and the customers use what they buy at once. Coins and notes have the euro's colours and relative sizes; Guardiola eats the coins and calls the next customer. A round ends with a parade through the village, where every customer shows what they bought by turns and on a tap, and a long ticket to pull with a finger. Missed sums come back in later rounds (`mellis.shop.weak`). The basket grows from 25 to 36; saved progress is kept.
- Service worker cache `laboratorio-mellis-1.61.0`.

## [1.60.0] — 2026-12-23
### Added
- **La roda de l'any** (was El calendari d'en Full): once a day she tears off yesterday's page with her finger and finds today, the countdown to the next feast and a small moving picture of the village (`?today=YYYY-MM-DD` shows another day). A wheel of the twelve months turns the village through the year. Five levels: the week as a train, the month, jumps on a lily pond with a frog, dates and feasts to hang in order on a clothesline, and the wheel of months and seasons. The village grows with every right answer, and a round ends with that month's feast filling the screen (the Three Kings and Sant Antoni, almond blossom and Carnival, Sant Joan's fireworks, the Vermar…), where every character answers her finger. Missed skills come back in later rounds; her stickers are kept.
- Service worker cache `laboratorio-mellis-1.60.0`.

## [1.59.0] — 2026-12-23
### Added
- **L'escola dels monstres** (was Laboratori de monstres): the monsters go to school and do what the English says (*It can fly! It can't write! It likes soup!*), at six levels, one of them only by ear. Each one wakes up and shows it, and the round ends with the class photo. Words she misses come back.
- **Taller Mellis, *Cobra vida!***: the photo of her craft is cut out with a window of its shape and moves the way that craft moves: the camel starts the Kings' parade, the lantern lights a dark street, the snowflake snows. Also with the photos already on the board, or with the drawing. Then *Prova-ho!*: she changes one thing in the real one, tries it again and taps what she saw.
- **Taller Mellis**: a folded paper devil that talks, for Sant Antoni (16 and 17 January); on the screen its mouth follows her voice, and nothing is recorded.
- Service worker cache `laboratorio-mellis-1.59.0`.

## [1.58.1] — 2026-12-23
### Fixed
- Rellotgeria Tic-Tac, *Un dia al poble*: with bigger text on a small phone ✅ could end up half off the screen on some days. The day has more room, and every request says who the person is ("el forner", "la mestra") in two lines.
- Service worker cache `laboratorio-mellis-1.58.1`.

## [1.58.0] — 2026-12-23
### Added
- **El circuit de na Chita** (was La cursa de la Chita): 12 track pieces that perform between questions, four in each race, drawn savanna, pine wood, promenade and moonlit canyon, a finish where she flips through the ribbon, and new questions (complete spelling families, sums, mixed gates). Missed skills come back with new examples in a later race (`mellis.cheetah.weak`).
- **Rellotgeria Tic-Tac**: two new levels, *Taller dels quarts* (only *un quart, dos quarts, tres quarts*; on the second miss the hour hand travels to show why) and *Un dia al poble* (put three moments of a day in order and work out how long things last). 24 customers, 16 duration stories and 24 cuckoos. Missed quarts, minutes and durations come back until answered right twice in later rounds (`mellis.clock.weak`).
- Fixed: in Laboratori de monstres, a long order at level 3 pushed the parts a little off a phone held sideways.
- Service worker cache `laboratorio-mellis-1.58.0`.

## [1.57.0] — 2026-12-23
### Added
- **Taller Mellis**: three crafts for the holidays, a New Year fortune teller (with ideas for its wishes), a Three Kings lantern with the phone as its flame (💡, never a candle) and a rocking camel. What suits the time of year comes first and the others wait in a drawer (`?today=YYYY-MM-DD` shows another day).
- Taller Mellis: a full cork board never takes a photo off by itself. She chooses: take an old one off, or pin a drawing.
- Fixed: in Chrome many step drawings stood still for their first turn, also in the older crafts. Each one now moves from the first second and ends showing the paper as it should be in her hands. Bigger instructions, and Fet! always in the same place.
- Service worker cache `laboratorio-mellis-1.57.0`.

## [1.56.1] — 2026-12-23
### Fixed
- **The four Aprenem lessons**: with the win screen up, a change of language (or a late 🔊) asked for a question past the last one and gave a script error. The count now stays on the last question.
- **Kit 1.7.1**: three Catalan texts (two secret lines and the wait of the share sheet).
- The two app-update tests and one voice test really wait: `waitForFunction` takes a promise for a yes, so they went on at once.
- GitHub records the voice with `npm run speech`, so `speech/cards.json` follows too, and `speech/cards.mjs` starts it.
- Service worker cache `laboratorio-mellis-1.56.1`.

## [1.56.0] — 2026-12-23
### Added
- **The twins speak Catalan with their own voice**: every fixed Catalan line (hub, What's new, games, lessons) is recorded with F5-CaTTS on the family's Mac (`npm run speech:ca`, optional: nothing else needs it) and played through kit 1.7's external voices. A line with no clip is still read by the phone. A speech recogniser checks each take; `--odd` finds the clips that stand out in pitch, loudness or speed. The credit is on the families page and in `speech/catalan/LICENSE.md` (CC BY-SA 4.0).
- **The cards are recorded too**, in Catalan and Spanish: the facts, questions and answers of the four lessons, La baralla de la Pica and La impremta boja. Those pages list the lines they build in `window.MELLIS_LINES()`.
- La cursa de la Chita asks for heard words in Catalan on phones with no Catalan voice, now that the words are recorded.

### Changed
- Kit 1.7.0.
- **Downloads**: a phone still brings by itself only the lab's own lines in the language in use (about 8.4 MB, once); a page's cards (0.4 to 2.8 MB) come down when it is opened (`speech/cards.json`).
- The Spanish clips lose their empty padding, a third of their weight, with the same sound.

### Fixed
- "5.000" is one number for the voice: its dot no longer ends the sentence.
- The voice tests really wait for the clips to be in the cache. Service worker cache `laboratorio-mellis-1.56.0`.

## [1.55.3] — 2026-12-23
### Fixed
- **Phones held sideways (640 × 360)**: the older games no longer hide what she needs. Rellotgeria Tic-Tac shows the clock beside the customer (the face had no size at all), El calendari d'en Full the whole month beside the question, La cursa de la Chita its bar under the title and the question beside the track, La botiga de la Guardiola the purse and ✅, and Laboratori de monstres the whole monster beside its order. Their levels stand two by two, the memory's decks in rows of four, the Aprenem menus and explore steps fit one screen, and the win and "Oh, oh! No queden cors!" boxes show their buttons. The shared rules are in `shared/game.css`.
- The floating buttons of Teatre de titelles and Passaport lector no longer cover choices; Xiruca's bubble no longer covers a heart.
- **Bigger text at 360 × 640**: Què tenc al cap? shows its last row of cards above the buttons, and Tic-Tac's ✅ stays on screen.
- La cursa de la Chita: a long word shrinks instead of breaking in two on its sign.
- One browser test keeps the five play screens whole at 640 × 360. Service worker cache `laboratorio-mellis-1.55.3`.

## [1.55.2] — 2026-12-23
### Changed
- **Catalan review, second part**: Laboratori de pocions, Ràdio Mellis, Contes en veu alta and La impremta boja now use the same Balearic written standard as the rest of the lab (verb forms, everyday words, en/na for characters, sounds a voice can read).
- "Què tinc al cap?" is now "Què tenc al cap?".

### Fixed
- La impremta boja: a Catalan gap whose "wrong" letter also made a real phrase.
- Spanish lines: agreement in the food lesson, the Pop, pam, pum! guide and a missing ¡, the passport's photo message, and a line of the zoo play.
- English: "Beans goes in…" in the food lesson.
- Service worker cache `laboratorio-mellis-1.55.2`.

## [1.55.1] — 2026-12-22
### Changed
- **The fonts come with the app** (`shared/fonts/`: Fredoka, and Andika for the stories and the puppets; about 55 KB, SIL Open Font License) instead of Google Fonts. The letters are the same on the first visit and offline, and no page calls Google any more.
- **`npm test` is much shorter.** Tests that repeated another one, or checked decoration, are gone; the rest run several at a time (`scripts/run.mjs`, `scripts/pool.mjs`), one run at a time per computer. What stays and what a new game brings: `docs/DEVELOPMENT.md`, "Tests". Service worker cache `laboratorio-mellis-1.55.1`.

### Fixed
- **Contes en veu alta**: in the pop-up book, the hidden friend is a little smaller and closer to the edge, so it no longer touches an actor on phones with wider emoji (Android).

## [1.55.0] — 2026-12-22
### Added
- **La impremta boja** (The Silly Press), a language game. Tinta the ink octopus prints silly four-line pages: cut stuck-together words, build sentences from tiles, repair missing letters, reread the proof and pull the lever. The book's pencil sketch follows each line, and Tinta carries it to the page. The press jams at the first wrong line; the finished page comes alive and answers to taps. Its lines are shown in the biggest letters that fit, and Tinta asks her once per new book to read the page to someone at home. Twelve books to collect and reread, first seen in shadow; 48 pages (24 in Catalan), three levels, gatecrashers on later printings and a stamp for catching her own mistake. Her own check comes first: nothing is marked before she pulls the lever.
- A page left halfway, or a reload, comes back exactly as it was, with its hearts (`Mellis.round().start()` accepts saved misses).
- `scripts/press-check.mjs` lists every accepted order and filling to review. Unit and browser tests. Service worker cache `laboratorio-mellis-1.55.0`.

## [1.54.0] — 2026-12-22
### Added
- **Contes en veu alta**: *El conte desendreçat*. The wind blows the pages out of a book she has read; she puts four strips of her own branch in order, picks two missing linking words, reads the page again and closes the book. It opens as a pop-up theatre that moves with her own voice, with a hidden friend and a curtain call. Repaired books stand on the shelf bound in bronze, silver or gold.
- Unit and browser tests for it. Service worker cache `laboratorio-mellis-1.54.0`.

### Changed
- Three detective questions per story, asked in turn. The Catalan of the stories follows the Balearic written standard, and "el papa" is now "el pare".

### Fixed
- **Contes en veu alta**: after a shown answer or no hearts left, the story asks a different question and never has to be read again.
- **Ràdio Mellis**, on phones with wider letters: the example of the check cards always fits on its line, and a long Spanish line leaves room for the microphone.

## [1.53.0] — 2026-12-22
### Added
- **Ràdio Mellis**: *La meva estrena*, where one or two authors turn their own handwritten story into a premiere. Pull the lever for who, where and what goes wrong, tell it aloud, write three sentences on paper and check them with four cards (spaces, capitals and full stops, meaning, one spelling pattern), with an optional robot reader and page photo. Then record it or read it live in a theatre where the hero moves with the recorded voice, with a poster and up to three encores. Unfinished stories are kept, and premieres have their own shelf, a place in the trophy room and in the backup.
- Four new family plays: the Three Kings' camel in children's shoes, the toilet that takes the queen's throne, Detective Lupa and the zebra's stripes, and a Sant Antoni dimoni who sneezes fire. Each wears a NEW! sticker until opened.
- Unit and browser tests for the premiere and the plays. Service worker cache `laboratorio-mellis-1.53.0`.

### Changed
- The first screen of Ràdio Mellis puts her own story and shows first, with a 🎭 button to the family plays.

### Fixed
- **Ràdio Mellis**, with the phone sideways: the line and the microphone, the show and its buttons, and the readers and parts with theirs are on screen together, and no button covers a card.
- The ON AIR sign shows only when it is true.
- **La baralla de la Pica**: a deal where every combination was right (about 1 in 60 number deals for two) is dealt again, so guessing never pays.

## [1.52.1] — 2026-12-22
### Changed
- Catalan reviewed throughout, except the potions, Ràdio Mellis and Contes en veu alta: 334 of 2,039 texts. Balearic written standard, natural lines that read well aloud, and words instead of symbols in the card targets.
- `CLAUDE.md`: Catalan is written first, as its own text, and must read well aloud.

### Fixed
- Catalan spelling, agreement and pronoun errors, and a Cheetah trap (SOLL) that was a real word.
- **Pop, pam, pum!**: the 💬 button keeps its icon inside at the largest text size. This had kept the tests on GitHub failing since 1.49.1.
- Service worker cache `laboratorio-mellis-1.52.1`.

## [1.52.0] — 2026-12-22
### Added
- **Laboratori de pocions**: two new levels played on a shelf, 5 shelves per potion. **El prestatge** (level 7): put 4 tricky bottles in order, smallest to largest or the other way round (reversed digits, neighbouring tens, small sums and doubles, number words, three-digit traps near 100). **La sèrie trencada** (level 8): fill 2 gaps in a row of 6 with steps of 2, 3, 4, 5 or 10, forwards and backwards, across 100, from a rack of 5–6 bottles with only one solution. Tap or drag; the answer counts only on *Remena!*, and an optional 🔍 rereads the row bottle by bottle without saying if it is right.
- The fifth shelf pours every bottle into the cauldron until the creature bursts out (a tap skips it). 8 new creatures (38 in all), each with its own trick in the magic garden. Catalan number words use the Balearic forms (*desset, devuit, denou*).
- Unit tests for both levels and browser checks. Spanish recordings for the new lines and What's new 56. Service worker cache `laboratorio-mellis-1.52.0`.

### Changed
- The potions win card has two columns on a short sideways screen, so its buttons stay in view on every level; the level picker fits 8 levels at 360×640, sideways and with bigger text.

### Fixed
- Catalan spelling in the potions lab: "Sóc" → "Soc".
- **Pop, pam, pum!**: Pum's baton no longer makes the page a few pixels wider than the phone while it swings (this also made `scripts/test-pum.mjs` fail now and then).

## [1.51.0] — 2026-12-18
### Added
- **La baralla de la Pica** (`games/cards/`): cooperative family card game for 2 or 3 players on the *Family time* shelf, hosted by Pica the magpie dealer. Combine open hands and a 2-card market to solve 5 targets across 4 decks (Numbers, Nature & World reusing Aprenem data, Words/English, and Mix) with Starter/Expert levels, an optional "grown-up plays last" rule, and the standard Mellis rule (`Mellis.round()`).
- **L'àlbum de la Pica**: 48 numbered Wonder Cards across 4 sets of 12 (World Wonders incl. Serra de Tramuntana, Space, Dinosaurs, Inventions) with custom SVG art and CA/ES/EN fun facts. Winning opens a 3D foil booster pack (⭐=1, ⭐⭐=2, ⭐⭐⭐=3 with guaranteed Golden Foil; duplicates fuse to gold), stored in `mellis.cards.album` and read by `shared/rewards.js`.
- Extended `speech/phrases.mjs` so game `*-data.js` files use the phone voice (like Aprenem lessons) while Pica's Spanish host/UI lines are recorded; added constructive-deal and Wonder Card unit tests in `scripts/test.mjs`, browser checks, and `docs/PHONE-CHECK.md` notes. Service worker cache `laboratorio-mellis-1.51.0`.

### Fixed
- What's new keeps clear of the notch and the home bar when a long list fills it (three new games at once): the pop-up's padding follows the phone's safe areas. The phone check measures only what a scrolling box shows.

## [1.50.0] — 2026-12-18
### Added
- **Què tinc al cap?** (`games/hat/`, 🎨 Family time): a family guessing game on one phone, hosted by Capell the vain top hat (ES Sombrerín, EN Hatty). 2 to 4 of the passport family (`mellis.passport.family`, as Ràdio Mellis) and one of six decks; each player in turn holds the phone on their forehead, sideways, screen out, and the others make them guess the card by describing it without the word. Every card names its describer (her colour and face, alternating); the describers tap ✅ or ⏭️. 60 s per turn: the phone is drawn as the hat itself (the crown fills the screen with Capell's face and feather on top, the fuse burns along its gold band, the brim runs along the bottom edge), so whoever holds it up is wearing it; the word is fitted as big as its card allows, to be read from across the table; a small ⏹️ ends a turn started by mistake when a finger stays on it for a second. Then then the guessed cards fly into the hat (`Mellis.fly`) and the passed ones are shown. The family's total gives the stars and one of 12 hats per round (`mellis.hat.hats`, golden on ⭐⭐⭐; reader in `shared/rewards.js`, so the hub ring and the trophy room show it).
- Capell reacts all the way: a tap on him gets a vain line, his face on the brim watches the finger and cheers or wobbles (the shared hosts; `quick` rounds wobble them too), a guessed card shoots up into the hat with a burst of stars and a 🔥 run counter from three in a row, a passed one tumbles away, the last 10 s tick with a red fuse, an alarm clock shakes the screen at the end, and the win crowns Capell with the new hat while the family hops in a row under the hats won so far. A quiet jazz loop (🎵) steps back during a turn.
- Decks: animals, the town's places and jobs and the body come from the Aprenem unit files (`learn/*/…-data.js`, loaded by the page), plus food, all sorts and a surprise mix; the game's own cards are in `games/hat/hat-data.js` (written with `W(ca, es, en)` so they are never recorded: a card is never read aloud).
- **The Mellis rule, exception 9: games the family judges** (`CLAUDE.md`). `Mellis.round({ quick: true })`: `wrong()` breaks the heart with its sound and resolves at once with `{ reveal: false, out }`, with no 2 s pause, no voice, no reveal and no "no hearts" layer (the game ends the turn); `round.hearts` reads the hearts left. Every other game is unchanged.
- The play screen is always sideways: on an upright phone (rotation lock) it turns itself in CSS, sized from its own box (container units), with dead grip zones on the short edges (the dark outside the hat's crown); sideways, the setup and the win have their own two-column layouts so nothing floats over a deck and the win's buttons stay on screen; it keeps the screen on (`navigator.wakeLock`) and counts as busy for updates. The real-phone checks are in `docs/PHONE-CHECK.md`.
- Tests: a full round at 360×640, 390×844 dark, 640×360, 844×390 dark and with bigger text (the sideways setup and win, the hat's layout, the size of the word, the hold-to-stop, layout of the turn, a pass breaks a heart at once, three passes end the turn, the family total, the saved hat, the trophy room), and a two-player round. `scripts/validate.mjs` checks the CA/ES/EN of `hat-data.js`.
- Spanish recordings for the new lines and What's new 52. Service worker cache `laboratorio-mellis-1.50.0`.

## [1.49.1] — 2026-12-18
### Changed
- **Pop, pam, pum!** reads names from the Reading Passport and plays a sample as each beat is edited. Large colour-coded instruments, matching arms and screen edges mark every hit, even during the silent bars.
- Stage lights, a rising drumroll, a handoff, applause and a bow lead to a spinning record with the players’ names and a four-beat encore. Added Spanish recordings and expanded the touch and audio checks. Service worker cache `laboratorio-mellis-1.49.1`.

## [1.49.0] — 2026-12-18
### Added
- **Pop, pam, pum!** in Family time. Three players build four-beat patterns, play along at 72 or 90 BPM, take turns conducting and finish a song with Pum. Collect 12 illustrated covers and replay the patterns on the device.
- The band schedules synthesised sounds on the shared audio clock and follows the lab mute. Added Spanish recordings, album progress, phone checks and offline files in `laboratorio-mellis-1.49.0`.

### Fixed
- Kept the hub’s new-game sticker inside the card at phone sizes and with larger text.

## [1.48.0] — 2026-12-12
### Changed
- The pink and blue twin detectives alternate the first turn in team cases. All 15 puzzles have spoken directions and optional worked examples. The shared suspect notebook reveals one reminder every five seconds of viewing time.
- Updated the Spanish recordings and service worker cache `laboratorio-mellis-1.48.0`.

## [1.47.0] — 2026-12-12
### Changed
- **Detective Agency** now takes players to six illustrated places. A case combines one of 36 mysteries, a cast drawn from 20 animals, three to five clues and a choice of 15 minigames. A rolling history keeps consecutive visits varied. Golden cases open a passage to a second location.
- Play solo or take turns with two notebooks. Earn office decorations, owl outfits and a compass that can swap one puzzle per case. Previous case counts, gold badges and gallery stickers carry over. All three levels are available immediately.
- Added generator and touch-flow tests, Spanish voice clips, offline scene art and WebP support in the local server. Service worker cache `laboratorio-mellis-1.47.0`.

## [1.46.5] — 2026-12-07
### Fixed
- **What's new 49 is read aloud without the address.** The voice splits sentences at every dot, so «mellis.rvlabs.app» was said as «mellis.» / «rvlabs.» / «app.» with pauses. A What's new item may now carry `say` ({ ca, es, en }), what the twins read instead of `text` (the hub's read-aloud and the recordings use it; the written line and rvlabs.app keep `text`). Line 49 says «Se ha mudado. Pide a un adulto que lo instale otra vez» (CA «S'ha mudat. Demana a un adult que el torni a instal·lar», EN «It has moved. Ask a grown-up to install it again»), and still shows the address. Two clips recorded, the four stale ones removed. `scripts/validate.mjs` fails an item whose spoken line has an address (a word.word, ://, an @) and no `say`.
- The language flags use kit 1.6.1's documented per-button tokens `--kit-lang-bg` / `--kit-lang-on-bg` instead of the kit's internal `--kl-bg` (drawn exactly as before).
- Clock shop: the `.bubble-slot` wrapper is gone; kit 1.6.1 no longer turns a percentage `--kit-tail-at` into the bubble's min-width (the bubble keeps its place and width at 360 × 640 and 390 × 844).
- Calendar: the 12 month buttons (32 px tall on short phones) get a 40 px tap, nothing drawn or moved: an invisible `::before` (the `::after` is the «this month» dot, so not `kit-tap`), the first row growing up and the second down so the two rows meet without overlapping (the audit's `tap-size`).
- Memory de la Nou: the picker's pairs and players buttons (38 × 34 px on short phones) get a 40 × 40 tap the same way, 3 px up and down inside the pill and 1 px to each side (half the gap). The audit's `tap-size` passes (189 controls).
- Service worker cache `laboratorio-mellis-1.46.5`.

## [1.46.4] — 2026-12-07
### Changed
- **Kit 1.6.1** (from 1.5.1), installed by the kit-update workflow after this app's tests passed with it. What changed: [the skeleton's docs/KIT.md](https://github.com/grojasv/rvlabs-skeleton/blob/main/docs/KIT.md).
- Service worker cache `laboratorio-mellis-1.46.4`.

## [1.46.3] — 2026-12-07
### Changed
- New address: https://mellis.rvlabs.app/ (the old one redirects; data saved at the old address stays there). Kit 1.5.1.
- Service worker cache `laboratorio-mellis-1.46.3`.

## [1.46.2] — 2026-12-07
### Changed
- **Kit 1.5.0** (from 1.4.0): one language switch and one speech bubble for every RV Labs app, both owned by the kit.
- **The language switch is the kit's** (`L.switcher`: CA · ES · EN, 40 px buttons with 44 × 44 taps that never overlap, `aria-pressed`). `M.mountControls` now puts it in its own empty `.langs` element with the mute button beside it (the kit replaces whatever is inside). The flags stay, as CSS only on the kit's buttons (`--kit-langs-*` tokens and a per-language background): each flag with its letters on a white label, the languages not in use washed out, the one in use in full colour. The old 56 px flag buttons and their rules are gone; the reading passport's book-language picker keeps its own flags (`data-book-lang`).
- **The first open follows the phone**: the first of CA, ES and EN in its languages, else **English** (it was Catalan; accepted by the owner).
- **Every speech bubble is the kit's** (`.kit-bubble` + `data-tail`, `--kit-bubble-*` tokens), with its tail joined to the outline and aimed at whoever speaks, at the same place for one line or four: the twins on the hub (the right twin's mouth; the bubble's top is fixed from their feet, and a seasonal hat no longer touches the top bar), the puppet show (the puppet's mouth), La cursa de la Chita (Chita's mouth), the detective (Agent Mussol's beak; a suspect's answer and the thief's confession point up at them; the uneven corners go), Laboratori de pocions (down at Xiruca), the clock shop (up at the customer), the Guardiola shop (the piggy's snout or the customer) and the calendar (Full's mouth). The hub's 👆 hint is its own element now, and the bubbles pop out of their tail.
- `scripts/validate.mjs` runs the kit's `langProblems` and `bubbleProblems` over every page, script and stylesheet; browser tests for the switch (order, names, flags, taps, mute beside it, at 360 px and 130 % text) and the bubbles (the twins' tail on the mouth, bare and in a hat; every game's tail steady from one line to three, nothing sideways).
- The stale clip for «Español» (the old flag table) is removed; the new What's new line is recorded.
- Service worker cache `laboratorio-mellis-1.46.2`.

## [1.46.1] — 2026-12-06
### Changed
- **What's new moves to `data/news.json`**, the RV Labs family file, so rvlabs.app can read the lab's newest lines in its pane (`news.js` and `window.MELLIS_NEWS` are gone). The items are the same 47, newest first now; `icon` is called `emoji`, and 37 of them carry the `version` they shipped in (from the release each one was added with; items 1–10 were written after the fact in 1.9.0, so they have none). `title`, `type`, `game` and `path` stay.
- The hub fetches the file (from the service worker's cache when offline: `data/news.json` is in `PRECACHE`) and draws the cards, the ⭐ Today row and the NEW! stickers once it has arrived; the 🎁 buttons wait for it too. What the girls see and hear is unchanged: the gift button and its count, the stickers until a game is played, the read-aloud and the play buttons.
- `scripts/validate.mjs` checks the JSON (valid, ids increasing with the newest first, a date, an emoji, title and text in CA/ES/EN, known games, `version` as x.y.z). `speech/phrases.mjs`, the speech test and the voice workflow's `paths` read `data/news.json`; the texts did not change, so no clip was recorded again.
- Service worker cache `laboratorio-mellis-1.46.1`.

## [1.46.0] — 2026-12-06
### Changed
- **Kit 1.4.0** (from 1.3.2): the RV Labs family rules for mascots, icons and the name under the icon ([the skeleton's conventions, § 8](https://github.com/grojasv/rvlabs-skeleton/blob/main/docs/CONVENTIONS.md#8-the-mascot)).
- The icon is drawn by the kit's shared recipe (`kit/tools/icons.mjs`): both twins cheering, as they are drawn in the app, bigger, on one flat violet (`#a560ae`), with a thicker outline; no gradient and no bubbles. The favicon shows the pair too, not one twin's head. The maskable set is fitted inside the safe circle.
- `docs/mascot.svg` is in the frame all the RV Labs apps share (238 × 220, the same size, the feet on one line).
- The twins' outlines are slightly heavier, to match the other RV Labs mascots: the coat, the head and the hair go from 3 to 3.6; the rest of the drawing is unchanged.
- On the dark theme the twins wear the kit's thin warm rim (`--kit-rim`) instead of the blurred lilac halo; where their box wore the halo as well (the intro, What's new, the small twins) there is one line now, not two.
- The name under the icon stays `Mellis`; the hub's `apple-mobile-web-app-title` tag is now written by `app-json.mjs`.
- `scripts/validate.mjs` checks the icons with the kit's `checkIcons()`.
- Service worker cache `laboratorio-mellis-1.46.0`.

## [1.45.4] — 2026-12-06
### Fixed
- **Sant Jordi rose:** on 23 April (and with `?season=santjordi`) the rose sat on top of each twin's head, touching her goggles; it is tucked by her outer ear now, like a flower behind the ear, in every pose (`app.json` `costume` `seasons.santjordi`; no other season moves). A browser test checks it stays by the ear and off the goggles.
- `app.json` `shelf.blurb`: the rvlabs.app shelf's blurb, copied from the website so the two agree.
- Service worker cache `laboratorio-mellis-1.45.4`.

## [1.45.3] — 2026-12-06
### Changed
- **Kit 1.3.2** (from 1.3.1), installed by the kit-update workflow after this app's tests passed with it. What changed: [the skeleton's docs/KIT.md](https://github.com/grojasv/rvlabs-skeleton/blob/main/docs/KIT.md).
- Service worker cache `laboratorio-mellis-1.45.3`.

## [1.45.2] — 2026-12-06
### Fixed
- **The twins' Spanish voice keeps its sentences apart.** The recorded form of a line (`Mellis.spoken`) dropped every ! and …, so two sentences ran into one recording ("Oh, oh No quedan corazones", "Hola Somos las Mellis"); now a ! or … between two sentences becomes a full stop. 95 lines were recorded again as separate sentences (198 clips recorded, 96 stale ones removed; about 8 MB in all). The pages that dropped ! by hand before speaking (the Mellis rule, the trophy room, eight games and the four Aprenem units) pass the line through `M.spoken()` instead, so the phone's voice gets the pause too. Ràdio Mellis is unchanged. What's new tells the girls (news 47).
- **Every game and lesson is recorded by itself:** `speech/phrases.mjs` reads the games and lessons from `games.js` instead of a list to keep by hand; only the ones in its `NOT_RECORDED` (Ràdio Mellis, Contes en veu alta, the puppets) are left out, each with its reason. `scripts/validate.mjs` fails when a game's script is not recorded, when `NOT_RECORDED` names a game that is gone, and when a page strips ! by hand before speaking.
- **What's new:** the twins' seasonal hat was cut by the top of the box at every size; the box leaves the room the kit measures for it (`--kit-hat-room`). Sideways (640 × 360) the twins are smaller, so the first item shows above the sticky button.
- **Hub at bigger text:** at 130 % on a 360 px phone the speech bubble broke words in the middle ("científiq-ues"); the twins give it room when the text is big.
- **Monster Lab sideways (640 × 360):** Doctor Bubbles and It's alive! covered the order's words; the stage keeps its room and the page scrolls.
- **Rellotgeria Tic-Tac:** the green ring that shows the right time was a square around the round clock; it is round now.
- **Bons amics:** a short result left the story's first line peeking out above it; the story steps aside while the result shows.
- **Share a trophy, dark theme:** the preview sheet's title and hint were dark on dark; they take the lab's text colour.
- **Screen readers:** the icon buttons (home, sound, music, back, listen, album, hint…) were named in English in every language; they are named in Catalan, Spanish or English with the page, the flags say their language's name, and the sound button says whether it is on. Memory's player buttons say one or two players.
- Removed the `share-card` entry from `app.json` `accept` (the audit finds the families page's card by itself since kit 1.3.1).
- README: new phones (`docs/phones.png`), made by the new `scripts/shots.mjs` with the skeleton's `scripts/frame.mjs`; docs say how the recordings follow the catalogue. New browser tests for each fix.
- Service worker cache `laboratorio-mellis-1.45.2`.

## [1.45.1] — 2026-12-05
### Changed
- **Kit 1.3.1** (from 1.3.0), installed by the kit-update workflow after this app's tests passed with it. What changed: [the skeleton's docs/KIT.md](https://github.com/grojasv/rvlabs-skeleton/blob/main/docs/KIT.md).
- Service worker cache `laboratorio-mellis-1.45.1`.

## [1.45.0] — 2026-12-05
### Added
- **Kit 1.3.0** (from 1.2.1): the twins' own jingle and the shared moments (`kit/sound.js`), a share card for a trophy (`kit/share.js`), and the kit-update workflow (`.github/workflows/kit-update.yml`, the skeleton's), which syncs a newer kit, releases a patch with `kit/tools/release.mjs` and publishes it when `npm test` passes.
- **The twins' jingle** (`app.json` `sound`: two voices in thirds on a xylophone, `wood` timbre, two semitones up, about 1 s): it plays when the twins are tapped on the hub (instead of each face's own noise), and the reaction line waits for it. Five quick taps still find the secret (the jingle keeps ringing, the secret line waits for it); the twins' many-taps party and the kit's party play the kit's `win`.
- **A finished game or lesson** (every game's `M.sounds.win()`, which is where its trophy is won) plays the kit's `win`, a short fanfare that ends on the jingle, instead of the lab's old square-wave fanfare; the line said with it waits for it, and the stars on the win screen now drop without their own notes (they played on top of the fanfare). What's new opens with the kit's soft `notice` instead of the old fanfare, and switching the sound back on (🔊) gives the same soft ding. Android phones vibrate a short pattern with each of these moments.
- **Share a trophy** (families page, new panel; the trophy room has a link to it, shown once something is won): pick a trophy, optionally type a name for the card (never saved), and the kit's preview sheet shows the card (the twins cheering in today's costume, the trophy's count, the trophy and its game, the gold prizes, the lab's name and address) with Share and Save image. Only what is chosen there goes on the card: no name unless one is typed, never a photo.
- **Kit updates by themselves:** `.github/workflows/kit-update.yml` (the skeleton's, unchanged). `kit/tools/release.mjs` bumps this hub's version in every place `scripts/validate.mjs` checks (`shared/app.js`, `sw.js`, `CHANGELOG.md` in the ` — ` heading style); proved on a scratch copy with `npm test`.
### Changed
- `Mellis.speak` waits for a kit sound still playing before it speaks (a line replaced or hushed while it waits still gets its `onend`); new `Mellis.moment(name, { hush })` plays a kit moment, never under a line unless it is meant to end it. One AudioContext: the kit plays through the lab's own, and the music ducks while a kit sound plays. The 🔇 mute silences the kit's sounds and vibration too, and cuts a jingle mid-note.
- **Ordinary taps are silent:** the language flags, the 🔇 button, the 🎵 button, the hub's speech bubble, game cards, What's new buttons, install, skipping the intro, the families page's install button and the trophy room's shelves no longer pop. The games keep their own effects (right answers, the Mellis rule's "oh oh", each game's own noises and buttons). Ràdio Mellis is unchanged (its page does not load `kit/sound.js`).
- The families page's link-sharing button is now "Comparteix el laboratori" (it shares the lab's address, as before), so it is not mistaken for the trophy card.
- `kit/sound.js` on every page that loads the shared core (but Ràdio Mellis), `kit/share.js` on the families page; both in `PRECACHE`.
- Tests: the jingle on a tap (oscillators, a vibration pattern, the line after it), nothing before the first tap or while muted, ordinary taps silent, the win and the quiet stars; the trophy card (1080 × 1350, not blank, the twins drawn, the longest trophy, game and a 24-letter name in CA/ES/EN fit, light and dark), Save without `navigator.share`, Share with it, the name never saved, and the panel, the trophy room's link and the sheet at 360×640 (100 % and 130 %), 390×844 (160 %) and 640×360, light and dark.
- Service worker cache `laboratorio-mellis-1.45.0`.

## [1.44.1] — 2026-12-05
### Fixed
- **Bigger text on the hub:** a game's name too long for its card at a large text size (Laboratorio de pociones, Laboratorio de monstruos in Spanish) now wraps inside the card instead of being cut.
- Service worker cache `laboratorio-mellis-1.44.1`.

## [1.44.0] — 2026-12-05
### Added
- **The twins' own voice, in Spanish:** the lines the lab says most now play recordings instead of the phone's voice: the hub (greetings, jokes and facts, the twins' reactions, secrets), What's new, the Mellis rule's "oh, oh", and the instructions, praise and characters of the games and the Aprenem lessons. 748 clips, about 7.2 MB, recorded with the open-source Piper voice `es_ES-sharvard-medium` (speaker 1, a warm female voice from Spain) by `npm run speech` (`speech/phrases.mjs` says what is recorded; `.github/workflows/speech.yml` records a changed line on GitHub). Everything else is read by the phone's voice exactly as before: Catalan, English, lines built at run time (names, numbers, times), a character's voice with its own pitch, the lesson cards and Ràdio Mellis. The clips come down in the background when the lab is in Spanish and keep working offline (their own cache, `laboratorio-mellis-speech`, kept across releases).
- **The phone's voice can be chosen** on the families page (the kit's voice picker); by default it is now the best voice the phone has (natural and enhanced first, Apple's robotic voices last) instead of the first one listed.
### Changed
- `Mellis.speak` runs on the kit's voice (`kit/speech.js`, now loaded by every page); `Mellis.hush()` stops whatever is being said, a clip too, and the 🔊 mute stops a clip mid-line. New `Mellis.spoken(text)`: the one form a line is recorded and looked up in.
- **RV Labs kit 1.2.1** (was 1.2.0), and **the smallest supported screen is now 360×640 upright and 640×360 sideways** (the RV Labs floor): the browser tests check every screen at 360×640, 375×667, 390×844, 412×915, 640×360 and 844×390, light and dark, and with the phone's text size at 130 % on 360×640 and 160 % on 390×844; the phone test adds an Android at 360×640 (upright, sideways and with bigger text). The 320×568 checks are gone.
- `app.json` lists the differences from the RV Labs conventions that are kept on purpose (`accept`): the `mellis.` storage names and intro key, the twins drawn in `shared/app.js`, no changelog and no toast in the app, and the lab's own What's new instead of the kit's.
### Fixed
- **Bigger text:** with the phone's text size turned up, nothing runs off the side any more: the language flags and the mute button move under the title, the hearts and progress row of Rellotgeria Tic-Tac and Laboratori de monstres wraps, the level cards of El calendari d'en Full break their examples over two lines, and the sum in Laboratori de pocions stays within the screen.
- **Sideways on a phone with a notch:** the lessons of Aprenem and the screens of Passaport lector, Agència de detectives, Contes en veu alta and Teatre de titelles keep clear of it (they already were on the hub and the top bar).
- Service worker cache `laboratorio-mellis-1.44.0`.

## [1.43.0] — 2026-12-05
### Added
- **Ràdio Mellis shows in the backup:** the families page's copy now holds the Ràdio Mellis shows too (they live in IndexedDB, not with the rest), newest first, up to 20 MB of audio; an older show past that limit stays out. Putting a copy back replaces the shows on the device in one go; a copy from before 1.43.0 leaves them as they are. Before replacing, the copy says how many shows it holds.
### Changed
- **RV Labs kit 1.2.0** (was 1.0.0), and the lab's own workarounds for what the kit now does are gone: the twins' five quick taps are counted by the kit (no tap counter of the lab's own), the intro uses the kit's `kit-intro` class and hide rule (no `intro-on`), the kit swallows the tap that skips the intro, the families page leaves the room the kit measures for a seasonal hat (`--kit-hat-room-px`, instead of a fixed 34 px), and the backup's line about what a copy replaces is in plain words. `kit/speech.js` comes with the kit but the lab does not use it.
- Three What's new entries read aloud are shorter (12 words at most).
### Fixed
- **The hub never grows wider than the phone** whatever the font (a wider fallback before Fredoka arrives, or another system's): the greeting bubble gives way to the twins and breaks only a word too long for it. The same for the two tabs of Contes en veu alta at 320 px.
- Service worker cache `laboratorio-mellis-1.43.0`.

## [1.42.0] — 2026-12-05
### Added
- **Costumes for the twins:** they dress up for the time of year, both of them, on every page where they appear: Santa hats from 1 December to 6 January, a witch hat at Halloween, a rose for Sant Jordi, a party hat on New Year's Day and on the lab's birthday (12 October), sunglasses in July and August. `?season=none` in the URL turns them off for one visit.
- **Backup for families:** the families page has a new section to save everything the lab keeps on this device (games played, every game's progress and prizes, the craft board, settings) to a file, and to put it back here or on another phone. Before replacing anything it says what the file holds and asks. Ràdio Mellis recordings are not in the file (the section says so).
- **Secrets on the hub:** the twins have a secret or two for quick fingers. A tap on them still does what it did; the secrets never show inside a game or a lesson.
- **Phone check:** `npm test` now also runs the lab on an emulated iPhone and Android phone, touch only (`scripts/test-phone.mjs`), and `docs/PHONE-CHECK.md` lists what only a real phone can confirm.
### Changed
- **The RV Labs kit:** the lab now uses the kit shared by every RV Labs app (`kit/`, from `rvlabs-skeleton`) for languages, updates, install, the intro decision, the hub's version line, costumes, backup and secrets, instead of its own copies. It looks and works as before. `app.json` now describes the app, and the page tags, the manifest and the README header come from it. The manifest's description now reads "Jocs per aprendre amb les bessones científiques, en català, castellà i anglès." (it was "Jocs per aprendre en català, castellà i anglès — learning games for kids.").
- With *reduce motion* on, `?intro` no longer forces the intro.
### Fixed
- **Sideways on a phone with a notch,** the top bar's home or mute button could sit under the notch; the top bar and the hub now keep clear of it.
- The tap that skips the intro can no longer open the game card underneath it.
- Service worker cache `laboratorio-mellis-1.42.0`.

## [1.41.0] — 2026-12-05
### Added
- **Dark theme:** the lab follows the device's light or dark setting (`prefers-color-scheme`): the hub (its day, evening and night skies), the trophy room, the families page, every game and every Aprenem lesson. The address bar colour follows too (a light and a dark `theme-color` on every page). Colours are tokens in `shared/styles.css` (`--text`, `--surface`, `--on-light`, `--purple-text`, `--pill`, `--scrim`, `--page`…) with dark values under `@media (prefers-color-scheme: dark)`; each page adds a short dark block at the end of its CSS. Paper-like things (detective notes, puppet scripts, craft paper, the shop's price tags, bright yellow buttons) keep their light paper and dark ink, the round buttons stay light so the emoji read, and right and wrong answers keep their green and red. The light theme is unchanged.
### Changed
- `scripts/validate.mjs` requires both `theme-color` tags on every page; the browser test checks every screen size in dark too, the contrast of the hub's texts, a dark background on every page, and that the light theme stays as it was.
- Service worker cache `laboratorio-mellis-1.41.0`.

## [1.40.0] — 2026-12-05
### Added
- **Install help for families:** the families page (`families/`) has an *Install it as an app* section. Its button opens the browser's own install prompt where there is one (Chrome, Android); where the browser cannot prompt (every iPhone browser, Firefox…) it shows the steps by hand, in CA/ES/EN: on an iPhone or iPad, Share → *Add to Home Screen*; elsewhere, the browser menu (⋮) → *Install app*. It is hidden once the lab runs as an app. The hub's 📲 button (shown only when the browser can prompt) stays as it was.
- `M.busy(true/false)` in `shared/app.js`: a page can say it is in the middle of something, so a new version waits.
### Fixed
- **Updates during the first session:** after a first install, later versions were ignored until the app was reopened (the "had a worker at load" flag was fixed at page load). Now only that first takeover is skipped; a release that comes out while the lab is still open reloads the hub once, as on later visits. Games and lessons still never reload mid-play: their page counts as busy and gets the new code on the next page open.
- **The hub was 2–3 px too wide at 375 px** (and at 390 px with the fallback font, before Fredoka arrives): the mute button poked past the right edge and the page scrolled sideways. Up to 410 px the hub's top bar now uses the compact 48 px flag and mute buttons that narrow phones already had.
### Changed
- The browser test covers both fixes and the install help: an update during the very first session (waiting while `M.busy(true)`, then one reload), a game opened first that is never reloaded mid-play, the screens at 375×667 too, and no "known problem" allowance any more.
- Service worker cache `laboratorio-mellis-1.40.0`.

## [1.39.3] — 2026-12-05
A tooling release: nothing changes on screen.
### Added
- **Checks before every release** (`npm test`, Node and Google Chrome only): `scripts/validate.mjs` checks that the version, the changelog and the cache name agree, that every file in the offline list exists and every file a page loads is in it, the game catalogue, the kids' news, every CA/ES/EN text in the content files, and the `index.html` tags. `scripts/test.mjs` tests the puppet units' scenes. `scripts/test-browser.mjs` opens the lab in real Chrome: the hub and its intro, the languages, a few representative games (Laboratori de pocions, Memory de la Nou, Contes en veu alta, Teatre de titelles, Els animals), the families guide and the trophy room at 320×568 and 390×844, and offline use and updates with the real service worker.
- `scripts/make-icons.mjs` draws `docs/mascot.svg`, `icons/icon.svg` and the PNG icons from the twins in `shared/app.js`. The committed PNG icons are kept: the script's versions differ slightly.
- `scripts/serve.mjs` (`npm start`) serves the app with Node; `package.json` holds the dev tooling only (`playwright-core`).
- `SPEC.md`: the plan, decisions and data formats, as the app is today.
### Changed
- The service worker cache is named after the version: `laboratorio-mellis-1.39.3` (was `mellis-v48`). The old caches are still deleted when the new worker takes over. `CLAUDE.md` and `docs/DEVELOPMENT.md` say so in the release steps.

## [1.39.2] — 2026-12-05
### Changed
- The **RV Labs** link in the footer and the README now goes straight to https://rvlabs.app/, the site's new address.
- Service worker cache `mellis-v48`.

## [1.39.1] — 2026-12-04
### Changed
- **Link preview in English:** the card (`icons/og.png`) and its `og:description` now say "Learning games for 7-year-olds, hosted by two twin scientists." The image URL carries `?v=2` so chat apps fetch the new card.
- Service worker cache `mellis-v47`.

## [1.39.0] — 2026-12-04
### Added
- **Intro on the hub**: the twins drop into the lab, bubbles fizz and *LABORATORIO Mellis* pops in, letter by letter (about 2 s). Once per app open (`sessionStorage` key `laboratorio-mellis.intro`), never with reduce motion, `?intro` forces it. A tap skips it; the hub's cards drop in as it fades. A `<head>` script decides before the first paint, so the hub never flashes first, and a 3 s safety timer always shows the hub.
- **SVG favicon** `icons/icon.svg` (one twin's head on a pink tile), PNG fallbacks kept; added to `PRECACHE`.
- **Description and link preview**: `<meta name="description">` (Catalan), Open Graph and Twitter card tags, and `icons/og.png` (1200×630).
- A small **RV Labs** link next to the version in the hub footer.

### Changed
- **README is short**: mascot, pitch, phone screenshots, what it does, how to run it. The long content moved, unchanged, to `docs/GAMES.md` (hub, games, Llegim, Aprenem, trophy room, families, game rules) and `docs/DEVELOPMENT.md` (structure, installable app, adding a game, running locally, ideas & references, plus new notes on the intro and releasing). `CLAUDE.md` points there.

## [1.38.0] — 2026-11-22
### Added
- **Puppet Show units are data files**: `games/puppets/units/units.js` (registry + scene templates `pickPicture`, `pickWord`, `twoSentences`) and one file per school unit (`u1.js`, `u2.js`), sorted by `order` (newest first). A new school sheet = a new unit file + its `<script>` tag + its PRECACHE line; recipe at the top of `units.js` and in `CLAUDE.md`. Saved data unchanged (`profile.units[id]`).
- **Unit posters**: each unit card is a poster (gradient, pictures, 3 ticket stamps, the costume it unlocks); units a puppet has not played yet wear a wobbling NEW! sticker.
- **Stamps and costumes**: every finished show stamps its unit; the 3rd stamp unlocks and puts on the unit's costume (Unit 1 🎒 backpack and cap, Unit 2 ⚽ football kit, Surprise 🎩 magic hat), shown on the win screen with the stamp card. Unlocked costumes get their own row in the puppet workshop. Costumes also show on the Puppet shelf of the trophy room (`shared/rewards.js`).
- **Backdrops**: the stage is painted with the backdrop of the unit each scene comes from (so the surprise mix changes scenery).
- **The puppet acts answers out** (hop, twirl, climb, wiggle, slide, squash, with a prop: ⚽ 🚲 📖 🖍️…) after the shared cheer.
- **Teach the puppet**: once per show (never the first scene) the puppet says something wrong on purpose about what the stage shows ("He is in the toilets!"); she taps ✋ No! (👍 Yes! costs a heart) and then picks the right answer with the normal Mellis rule.
- **Finale**: after *All about me* she also reads up to 2 sentences from the scenes she just answered ("I am in the gym.", "I can climb.").

## [1.37.1] — 2026-11-22
### Changed
- **Puppet Show: making vs playing is explicit.** Each puppet card has a big red "🎭 On stage!" button (the puppet picture also plays) and a "✏️ Change" button, instead of a whole-card tap plus a small ✏️ corner. The builder and *All about me* show a "🧵 Puppet workshop · 1/2 / 2/2" tag, the last step's button reads "✅ Save", and the unit picker shows "🎭 The show" with the chosen puppet.
- Puppet cards are smaller so two fit side by side at 320 px with both buttons on screen.
### Fixed
- Spanish wording of news #38.

## [1.37.0] — 2026-11-22
### Added
- **Puppet Show: units.** After picking a puppet she picks what to practise: the newest school unit (big card on top), older units, or **Surprise! 🎲** (every unit mixed). Each card shows a ⭐ per show finished with that puppet (`profile.units`).
- **Unit 2 · At the school** (from the school's review sheet): 4 scene types with the Mellis rule — *Show me: climb!* (pick the action picture), *What can she do?* (She can / can't … with a ✖ over the action), *Where is he?* (pick the school place: bike shed, classroom, gym, toilets, playground; the answer adds what he can do there), and *is / is not in the …* sentences.
- "What can you do?" in *All about me* adds catch, hop, climb, play football and write.
### Changed
- Small units repeat their scene types (never twice in a row) to fill the 6 scenes; after a show, ↻ goes back to the unit picker.

## [1.36.0] — 2026-11-13
### Added
- **El calendari d'en Full** (`games/calendar/`, shelf Numbers): missions on a real month page of the real year, Monday first, hosted by Full the tear-off calendar page.
  - She picks any month of the year (the real one is marked and preselected) and one of 4 levels; 8 missions per round with the Mellis rule (`Mellis.round`): the 2nd miss on a mission shows the right day or answer.
  - The first mission of a visit on the current month's page asks for the real today.
  - Levels: the week (day before/after, yesterday, tomorrow, weekend) · the month (day of the week of a date, nth weekday, last day, how many Mondays, days in the month, holidays) · jumps from a pretend "today" (days and weeks forward and back, how many days until a date or a holiday) · the year (month order, the month of a written date, days in each month, the month of a holiday, seasons, jumps into the next month's first days).
  - Important dates, Mallorca + Spain: Cap d'Any, Reis, Sant Antoni, Carnaval, Dia de les Illes Balears, Pasqua, Sant Jordi, Festa del Treball, Sant Joan, Mare de Déu d'Agost, Festa Nacional, les Verges, Halloween, Tots Sants, Constitució, Nadal, Nit de Cap d'Any and the first day of each season. Easter and Carnival are computed for the year; the season starts use fixed days (20/3, 21/6, 23/9, 21/12).
  - Reward: the *El meu calendari* sticker album from the old Memory returns (12 months × 3, same key `mellis.memory.calendar` and format, so earlier stickers are kept). A round gives one sticker of the month played, two golden ones on ⭐⭐⭐.
  - The background and music follow the season of the month played. Uses the shared host, `M.fly` (a torn page flies to the progress row), `M.confetti`, `M.starsHTML`, `M.store`.
- Trophy room and hub rings: new `calendar` reader in `shared/rewards.js` (36 stickers).
- `games.js` entry with shelf and guide, files in `PRECACHE`, service worker cache `mellis-v42`.

## [1.35.0] — 2026-11-13
### Changed
- **Memory is a new game: Memory de la Nou** (replaces *Memory dels mesos*; same folder `games/memory/`, same id). Classic pairs, hosted by Nou the squirrel:
  - 8 decks she picks from: classic (same picture), sums and take-aways ↔ answer, friends of 10 and 100, number ↔ its double, clock ↔ time in words, coins ↔ price, picture ↔ English word, and a mix of all. Except in the classic deck, the two cards of a pair show the same thing in two ways.
  - 6, 8 or 10 pairs (20 cards at most, so cards stay big at 320 px); pairs are drawn at random every game. In the mix deck no two cards show the same bare number, and each card carries its deck's sign.
  - 1 or 2 players: turns on one board, a found pair plays again, the stars are for the team. The choice of pairs and players is remembered (`mellis.memory.opts`).
  - Stars count memory slips only: a mismatch where she had already seen the second card or the first card's partner. ⭐⭐⭐ up to half as many slips as pairs, ⭐⭐ up to as many.
  - Word cards follow the app language; the English deck is always in English and read aloud in English.
  - Reward: **El rebost de la Nou**, one shelf of 5 jars per deck (40), one food per game, golden on ⭐⭐⭐. Saved under the new key `mellis.memory.pantry` (`{ 'deck-i': 1 | 2 }`).
  - Uses the shared host, `M.fly` (an acorn flies to the counter on each pair), `M.confetti`, `M.starsHTML`, `M.store`.
- The calendar topic (seasons, days, months) is out of Memory. `mellis.memory.calendar` is no longer read or written; saved data is left untouched for a future calendar game.
- Trophy room and hub rings (`shared/rewards.js`): Memory now shows the pantry (40) instead of the calendar stickers (36).
- `games.js`: new name, icon 🐿️, tagline and guide. Service worker cache `mellis-v41`.

## [1.34.1] — 2026-11-13
### Changed
- `families/` is now a guide for families ("Per a famílies" / "Para familias" / "For families"): the title, the lead, the share text and the hub footer link no longer mention teachers. The idea and the tips sections are unchanged.
- Game descriptions are much shorter: every `guide` in `games.js` is one or two short sentences (what she does + what it practises); the longest went from 573 to 136 characters. Each card shows the name and that text only (the tagline line is gone).
- The page still lists every game in `games.js` automatically; a game with no `guide` shows its tagline. Service worker cache `mellis-v40`.

## [1.34.0] — 2026-11-13
### Added
- **Trophy room** (`trophies/`, opened from the gold 🏆 button on the hub): one bookcase with a shelf per game. Each shelf shows the collection's name, the count (`12/30`), every reward as a tile (golden ones glow, empty places are dashed, more than 24 collapse into `+N`) and a ▶ that opens the game. Shelves with rewards come first. The header counts all rewards, golden ones and finished collections.
- **Progress rings on the hub cards**: a gold arc shows how full that game's collection is, with the number inside; a finished collection shows 🏆. Open collections (monsters, books, photos, puppet stickers) show the count on a full ring.
- **`shared/rewards.js`** (`MELLIS_REWARDS.read(id)`): the one place that reads what each game already saves. 15 collections; Ràdio Mellis has none (its shows live in IndexedDB). No game was changed and no saved data was touched.
- Service worker cache `mellis-v39`; `shared/rewards.js` and `trophies/index.html` are precached.
### Known limits
- Rewards that the games draw themselves (monsters, thieves, cuckoos, lesson cards) appear as a stand-in emoji, not as their own drawing.
- The collection totals in `shared/rewards.js` repeat each game's own list, so a game that adds rewards must update its reader there.

## [1.33.1] — 2026-11-13
### Fixed
- La cursa de la Chita: her own idle rule (`#home-chita svg`) outranked the shared host, so she did not dance on a right answer or hop when tapped. The rule is gone; the shared host moves her.
### Changed
- Performance of the 1.33.0 animations:
  - Eyes follow the finger at most 12 times a second and skip hosts on hidden screens (before: every frame, every host).
  - Confetti draws each emoji once to a sprite and stamps it, instead of rendering text every frame.
  - Hub falling leaves animate `transform` only (they animated `margin-left`, which forced layout every frame).
  - The golden sweep on the win box runs twice and stops (it repaints the box); the `.golden` pulse animates `transform` instead of `filter`.
- Service worker cache `mellis-v38`.

## [1.33.0] — 2026-11-13
### Added
- **Shared hosts** (`M.host`, `data-host` in the page): every game's character now breathes, blinks, follows the finger with its eyes (any `.eyes` group in its SVG), hops when tapped, dances on a right answer (`sounds.match` / `sounds.win`) and wobbles on a wrong one (`round.wrong`). No per-game code: the page only marks the element. All 16 game and lesson pages have one; Contes en veu alta and Passaport lector got the twins as a small host.
- **Reward moments** (shared, all games): stars drop in one by one with a rising note, a lost heart cracks into two halves, a golden shine sweeps across the win box on ⭐⭐⭐, and the confetti carries the game's own things (coins in the shop, acorns in Memory, bubbles in the potions…).
- **`M.fly(from, to, opts)`**: one helper for things that travel in an arc. La botiga de la Guardiola uses it: coins jump from the wallet onto the tray with a clink, and the thing she bought drops into its basket slot.
- **Squishy buttons**: every button sinks and bounces back; a short vibration on each press and on a wrong answer (Android only, iPhones have no vibration API).
- **Hub**: a tapped card grows to fill the screen in the game's colour before the game opens; cards drop in one after another on load; shelf icons wiggle; the sky follows the real time of day (morning, day, evening, night with a moon and stars) and the season drifts down (snow, petals, butterflies, leaves). Pages cross-fade into each other where the browser supports cross-document view transitions.
- New sounds `clink` and `whoosh`. "Reduce motion" on the device turns off the flying things, the confetti, the zoom and the vibration (`M.calm`).
### Fixed
- Hub at 320 px: a greeting with a long word ("científiques!") pushed the speech bubble past the screen edge. Below 345 px the twins and the bubble text are a little smaller and long words wrap.
- Service worker cache `mellis-v37`.

## [1.32.1] — 2026-11-12
### Fixed
- Hub at 320 px wide: the mute button was cut off and the page scrolled sideways by 12 px. Below 345 px the logo and the flag and mute buttons are a little smaller (44 px), so the top bar fits. Service worker cache `mellis-v36`.

## [1.32.0] — 2026-11-12
### Added
- Teatre de titelles: three new scene topics on top of the *Back to School* ones, so a show now draws 6 of 8 topics and no topic repeats in a round.
  - 🧺 Food (14 words): "Can I have some cheese, please?" → tap the picture → "Yummy! I like cheese!".
  - 👕 Clothes (11 words): "Where are my socks?" → tap the picture, it flies from the suitcase scene onto the host puppet → "I'm wearing my socks!".
  - 👵 Family (7 words): a framed photo, "Who is this?" → tap the word → "This is my grandma!".
  - Same Mellis rule as the other scenes. Service worker cache `mellis-v35`.

## [1.31.0] — 2026-11-12
### Added
- **La botiga de la Guardiola** (`games/shop/`, Numbers shelf): pay the exact price by tapping euro coins and notes onto a tray, 8 purchases per round.
  - Levels: whole euros with 1 €, 2 € and 5 € · euros with cents (10c, 20c, 50c) · notes up to 50 € · change, where she runs the shop and gives a customer the change from 5 €, 10 € or 20 €.
  - The tray never shows its total, so she has to add the coins herself. Any combination that makes the amount is right.
  - Mellis rule: a wrong payment costs a heart with no hint; the 2nd miss on the same purchase lays out the fewest coins with their total.
  - Things bought go to 🧺 *El meu cistell* (24 items, golden on ⭐⭐⭐), saved in `mellis.shop.items`.
  - Service worker cache `mellis-v34`.

## [1.30.1] — 2026-11-12
### Changed
- Shared helpers in `shared/app.js` replace the copies in each game: `Mellis.shuffle` (12 copies), `Mellis.pick` (9 copies) and `Mellis.store.get(key, def)` / `Mellis.store.set(key, value)` for JSON in localStorage (15 files). No change in behaviour or in the saved data.
  - Taller Mellis and Passaport lector keep their own save, because they react when storage is full.
  - Service worker cache `mellis-v33`.

## [1.30.0] — 2026-10-31
### Changed
- La cursa de la Chita is now a real action game: the gate no longer stops at a think line. Whatever lane she is in when it arrives is her answer, and ⚡ is an optional sprint.
  - To leave time to read, the 3 answers also show in big type over the sky, left / middle / right like the lanes, with her current lane highlighted. The signs on the track only become readable in the last second.
  - The pace adapts within a race: it starts at about 5–6 s per gate, gets faster (+0.8) after each right gate and slower (−2.5, down to about 8 s per gate) after each miss.
  - The Mellis rule still applies: a lane she never chose costs a heart when it's wrong. Service worker cache `mellis-v32`.

## [1.29.0] — 2026-10-31
### Changed
- Hub restructured into **shelves by school subject**, replacing 🎮 Jocs / 📚 Llegim / 🎒 Aprenem: 🔢 Números (Memory, Potions, Clock, Chita), 🔤 Lletres i contes (Detectives, Read-aloud stories, Reading passport), 🇬🇧 English (Monsters, Puppets), 🌍 El món (the four Aprenem units), 🎨 Fem en família (Ràdio, Taller).
  - Each game and lesson has a `shelf` in `games.js` (`section` is gone), and `MELLIS_SHELVES` sets the order, icon and colour.
  - A **⭐ Avui** row on top shows new games, then the last 3 played (`mellis.recent`, kept by `shared/app.js`), up to 4 cards.
  - Phones show two smaller cards per row.
  - The families guide uses the same shelves.
- README: Ràdio row updated (7 stories, no speed-up). Service worker cache `mellis-v31`.

## [1.28.1] — 2026-10-31
### Fixed
- La cursa de la Chita:
  - A heard-word gate is now checked when it appears, not at race start. On a phone whose Catalan voice turns out to be the Spanish fallback (or when sound is muted mid-race), it becomes a picture question instead of a dictation in the wrong voice.
  - Changing language mid-race restarts the race with questions in the new language.
  - Spelling traps that were too close or possibly real words were replaced: CA SERB → SARP, FLÓR → FLUR, PLATAN → PLÀNTAN. Service worker cache `mellis-v30`.

## [1.28.0] — 2026-10-31
### Added
- **La cursa de la Chita** (`games/cheetah/`), a 3-lane savanna runner with Chita the cheetah. Canvas pseudo-3D track (acacias, savanna animals, lane lines), Chita drawn in SVG from behind (galloping legs, swinging tail).
  - Tap a lane or swipe to switch lanes; tap Chita or swipe up to jump the rocks and logs, which only cost time. Each race has 10 answer gates, one per lane. A gate waits at a "think line" until she presses ⚡ *Corre!*, so a slow reader is never forced into an answer, and the time record rewards quick ones.
  - 🔢 Numbers rise during the race: sums to 10, then sums to 20 and doubles, then take-aways and missing numbers. 🔤 Letters: picture → spelling, and a heard word (only when the language has its own voice, never Catalan read by the Spanish fallback). 🎲 Mixed. The spelling traps are never real words.
  - Mellis rule: a wrong gate makes Chita trip and costs a heart, the same question comes back, the 2nd miss shows the full answer, and 0 hearts restarts with new questions. ⭐⭐⭐ = golden Chita and the gold coat.
  - Stars unlock wardrobe items: scarf, bow, cap, superhero cape and crown, plus heart, star and rainbow trails. Best time per race type.
- Shared: `M.ownVoice(lang)` (true when the language has its own voice, not the Catalan → Spanish fallback) and the `savanna` music theme. Service worker cache `mellis-v29`.

## [1.27.0] — 2026-10-31
### Added
- Ràdio Mellis: three new Detective Lupa scripts (theme 🔎), with recurring characters from *The Zoo Cake Mystery*: *Lupa and the Giraffe's Scarf* (🦒 Gina, Pep as Lupa's assistant, Piu the bird), *Lupa and the Dinosaur's Bone* (🦉 Ot the night guard, Bru the monkey, Bimbo the dog) and *Lupa and the Library Noise* (Rosa the librarian, Pep, 🐭 Mia the mouse). 43–45 lines each, ≤ 15 words per line, CA/ES/EN. Service worker cache `mellis-v28`.

## [1.26.2] — 2026-10-31
### Added
- Families guide (`families/`): a 🗣️ tip on installing a Catalan text-to-speech voice (Android: Speech Services by Google → Install voice data → Catalan, Samsung engine switch; iPhone/iPad: Accessibility → Spoken Content → Voices → Catalan), for devices where Catalan falls back to the Spanish voice. Service worker cache `mellis-v27`.

## [1.26.1] — 2026-10-31
### Fixed
- Spoken voice in Catalan stayed silent on devices without a Catalan TTS voice (many Android / Samsung phones, some iPhones), in every game. `Mellis.speak()` now reads Catalan with the Spanish voice (`es-ES`, utterance `lang` set to the voice's own) when no Catalan voice exists, and when a listed Catalan voice fails (not downloaded) it retries once with Spanish and keeps using Spanish for the session. `canSpeak('ca')` is true when that fallback exists. Voice matching ignores case and `_`/`-`, and re-reads the voice list when it is still empty (no `voiceschanged`). English/Spanish stay strict: never read with another language's voice. Service worker cache `mellis-v26`.

## [1.26.0] — 2026-10-31
### Added
- New game **Taller Mellis** (`games/crafts/`, in 🎮 Jocs): real paper crafts explained like IKEA/LEGO instructions. Four crafts: 👻 ghost garland and 🧻 toilet-roll mummy (Halloween), ❄️ paper snowflake and ⭐ slot-together 3D star (Christmas). Each starts with the finished craft turning in 3D (the star is 4 half-planes spinning) and a "what you need" list; every step is an animated SMIL line drawing (folds, scissors following the cut line, slides) with a spoken caption, a 🔊 repeat, ⬅️ back and a big ✅ Fet! that fills a LEGO-style progress bar. Host: Tisoreta, the chatty scissors. At the end she photographs her craft (or pins the drawing) onto a cork board of polaroids (`mellis.crafts.board`, small JPEGs, max 40). No hearts (creative activity). New `workshop` music theme in `shared/app.js`. Service worker cache `mellis-v25`.

## [1.25.0] — 2026-10-31
### Changed
- Ràdio Mellis: the show plays at normal speed again (the 1.5× pitch-preserving playback made voices and effects sound doubled/phasey). Silence trimming between lines stays.
- Ràdio Mellis ending: one radio sign-off jingle (the opening jingle walking back down) baked into the recording, replacing the tada + the live win fanfare that played on top of each other. The no-microphone (phone voices) show ends with the same jingle.
### Added
- Ràdio Mellis: movie-style credits roll at the end of the show (title, each character with who played it, 📻 Ràdio Mellis). Service worker cache `mellis-v24`.

## [1.24.1] — 2026-10-25
### Removed
- Hub: the "Aviat, més experiments!" placeholder card at the end of 🎮 Jocs (and its styles). Service worker cache `mellis-v23`.

## [1.24.0] — 2026-10-25
### Added
- **Laboratori de pocions revamp.** Hosts: Bruixa Xiruca (a young witch whose hat jumps on mistakes) and her cat Bigotis (miaus, sneezes), with short lines that never hint; coloured smoke puffs on wrong answers. Three new levels (6 in a 2-column picker): 🔍 *Ingredient secret* (missing number, within 20 or in tens; decoy: doing the other operation), 🪞 *Doble i meitat* (doubles to 50, halves to 100; decoys: forgot to double, doubled instead of halving), 🦘 *Salts màgics* (counting by 2, 5, 10, gap at the end or in the middle; decoys: the wrong step). Decoys never repeat a number already shown. 30 named creatures (was 16 unnamed) living in 🌳 *El jardí màgic*: they wander on a loose grid, jump and say their name when tapped, golden ones glow. Xiruca's hut look (teal walls, jar shelf).
- Shared: `M.music.play('potion')` bubbly waltz with a new `plop` voice.
### Fixed
- Potion Lab: the pour no longer stalls when the phone pauses animations (timeout fallback). Service worker cache `mellis-v22`.

## [1.23.0] — 2026-10-25
### Added
- **Memory dels mesos revamp.** Host: Nou, a forgetful squirrel (speech bubble, hops on matches, scratches her head on misses; never hints), acorn card backs and a 🌰 found counter. New levels: *Dies* (7 days of the week, pictures from the sky names — 🌙 dilluns, 🔴 dimarts… — plus a week strip with the weekend marked) and *Difícil* (all 12 months, 24 square cards; long words shrink to fit). Seasonal scene: background, falling ❄️/🌸/🦋/🍂 and music follow the season of each pair found (starts on the real season). 📅 *El meu calendari*: 12 months × 3 stickers; every game awards one from the board's months (missing ones first), two golden ones on ⭐⭐⭐.
- Shared: seasonal music `M.music.play('winter' | 'spring' | 'summer' | 'autumn')` — one folk tune in four arrangements.
### Changed
- Memory toasts no longer block taps. Service worker cache `mellis-v21`.

## [1.22.0] — 2026-10-25
### Added
- **Guide for parents & teachers** (`families/`): its own page (CA/ES/EN, readable adult text, same look) with the idea behind the lab (age, school link, no-guessing scoring, no ads/accounts, data stays on the device, offline + install), every game and Aprenem unit with 2–3 lines on what she does and what it practises, and tips for adults. 📤 *Comparteix* shares the guide's link through the native share sheet (copy-link fallback), so the person receiving it lands on the guide first; 🧪 *Obre el laboratori* goes to the hub.
- Hub footer: 👪 *Per a famílies i mestres* button.
- `guide` field (CA/ES/EN) on every entry in `games.js`; the guide page renders from the catalogue, so new games appear automatically.
### Changed
- Service worker cache `mellis-v20`.

## [1.21.0] — 2026-10-25
### Added
- **Rellotgeria Tic-Tac** (`games/clock/`, 🎮 Jocs): learn to tell the time. Senyor Tic-Tac (moustache dances on right answers) serves 5 customers per round, each with their own reason and hour (bear, rooster, vampire, princess, dinosaur, astronaut, tortoise, owl, witch, pig, dog, robot). Three answer modes mixed per round: set the clock by dragging the hands (minute hand carries the hour past 12, snaps to the level's step; starts on a wrong time so ✅ alone never wins), pick the right clock out of 3, pick the right words for a clock. Decoys are the real traps: hour before/after (the *quarts* count towards the next hour), swapped hands, other minute marks, 15:00 read as 5. Levels: Easy (*en punt*, *dos quarts*) and Medium (all *quarts*) on a **pizza clock** whose eaten quarters follow the minute hand; Hard: 5-minute steps on a classic clock with minute labels, requests in 24 h digits and part-of-day answers (shop window sky: dawn/day/dusk/night); Expert: time passing (pizza in the oven, cake, train, nap, film, Moon trip; 15 min to 2 h). Mellis rule (3 hearts, reveal on 2nd miss, restart at 0). Each right answer pops one of 20 silly cuckoos (sneezy, sleepy, opera, pirate, pizza…) with its own call; 🐦 album, golden on ⭐⭐⭐. 🍕 free play: move the hands and hear the time (pizza/classic face, ☀️/🌙 for 24 h). CA uses the traditional *quarts* system; ES/EN their usual forms.
- Shared: `Mellis.sounds.cuckoo()` and `tick()`; `M.music.play('clock')` tick-tock music box (new `wood` voice).
### Changed
- Service worker cache `mellis-v19`.

## [1.20.0] — 2026-10-25
### Changed
- **Updates reach installed phones.** The service worker now serves pages and code (HTML/JS/CSS/manifest) network-first, revalidating with the server (`cache: 'no-cache'`), with the cache as fallback when offline or after a 3 s timeout; images and fonts stay cache-first. Precaching bypasses the HTTP cache (`cache: 'reload'`), so a new version never stores stale files.
- The app checks for a new version (`registration.update()`) every time it comes back to the screen. When a new version takes over, the hub reloads itself silently; games and Ràdio never reload mid-play and get the new code on the next page open.
- Service worker cache `mellis-v18`.
### Added
- Version stamp (`Mellis.VERSION`, e.g. `v1.20.0`) in small grey text at the bottom of the hub, to check which version a phone runs.
### Fixed
- Offline: folder URLs (`games/memory/`) fall back to their precached `index.html`.

## [1.19.1] — 2026-10-25
### Changed
- Ràdio Mellis: the show plays at 1.5× (pitch preserved) and each take's leading/trailing silence is trimmed (shorter 0.25 s gaps), so the show no longer drags. The giant and echo voices are gone; characters now use squeaky (normal / high / low) and robot (normal / fast / squeaky) variants. Saved shows re-render with the new voices. Service worker cache `mellis-v17`.

## [1.19.0] — 2026-10-25
### Added
- **Ràdio Mellis** (`games/radio/`, 📚 Llegim): family radio play on one device. 4 stories (El llop cuiner, La nau Mandarina, El misteri del pastís del zoo, La granja on ningú dormia), each 41 lines ≤ 15 words, ~380 words per language. Readers come from the passport family (1 … cast size); parts are handed out by a roulette, balanced by words. Hold-to-talk 🎙️ per line (one mic stream, a MediaRecorder per hold, 200 ms tail, holds under 400 ms ignored, ⬅️ to redo), live sound effects and a turn badge. The show decodes every take and renders it with an OfflineAudioContext (22 kHz mono) — chipmunk/giant via playbackRate, robot via ring modulation, echo via a feedback delay, synth jingle + sound effects — into one WAV, played with the speaking character on stage (⏸️/⏹️). Last 5 shows saved in IndexedDB (takes + parts) and re-rendered on replay; 📤 shares the WAV (download fallback); without a microphone the phone reads the show with a pitch per character.
- Passaport lector: accepts a pre-filled book (`mellis.passport.pending`) and opens the wizard at the rating step.
### Changed
- `CLAUDE.md`: Mellis-rule exception for creative / family activities. Service worker cache `mellis-v16`.

## [1.18.0] — 2026-10-25
### Added
- Passaport lector: 🎲 *En parlem?* on each book's page — a CSS 3D die bounces and spins (tick sounds), lands on a face (🦸 characters, ✏️ change the story, 💗 feelings & me; opposite faces share a kind) and pops out one of 6 questions of that kind, read aloud. No repeats within a kind until all have come up; 🎲 rolls again, 🔊 repeats. Everyone answers out loud.
### Changed
- Service worker cache `mellis-v15`.

## [1.17.0] — 2026-10-25
### Added
- Hub section **📚 Llegim** (games with `section: 'reading'` in `games.js`); *Contes en veu alta* moves there from 🎮 Jocs.
- **Passaport lector** (`games/passport/`): the family's passport for real books. Wizard: cover (camera photo resized to 300×400 JPEG, or emoji + colour) → title + language → who read it → each reader's face rating (🥱 😐 🙂 😃 🤩) → up to 3 stickers. Stamp animation + medals (first stamp, 5/10/20 books, family book, 3 languages, all the feelings). Book page with edit, delete (tap twice) and 📤 share: a 720×960 recommendation card via the Web Share API (download fallback). Editable family (emoji + name). Data and photos only in localStorage; if a photo doesn't fit, the book is saved with its emoji cover.
### Changed
- Service worker cache `mellis-v14`.

## [1.16.0] — 2026-10-22
### Added
- Aprenem **El meu poble** (`learn/town/`): a drawn map of the made-up *Poble Mellis* with 12 places. Lesson 1 *Places*: tap every building, then "where would you go if…?" (a walker strolls to the place) and odd-one-out by kind (shops, help, learn/play). Lesson 2 *Jobs*: meet 12 workers, walk each one to their workplace, "what do they work with?", "who works at…?". Album = the town map, which colours in as she learns places and jobs. Mellis rule as usual.
- Aprenem **Bons amics** (`learn/friends/`): 9 short stories with the Mellis and classmates (Nur, Jan, Laia, Biel, Aina, Pol) in 3 lessons — *Being a good friend*, *Is it fair?*, *When we get angry* — plus "How does … feel?" questions. No hearts: a wrong choice shows the consequence (the friend's mood + why) and she picks again; stars from first-try choices. Friendship-corner stickers.
### Changed
- `CLAUDE.md`: Mellis-rule exception for social-emotional stories. Service worker cache `mellis-v13`.

## [1.15.0] — 2026-10-22
### Added
- Aprenem: **Human body unit** (`learn/body/`), 4 lessons with explore → activities → odd-one-out check (Mellis rule) → stickers:
  1. *The five senses*: which sense for each action (smell stinky socks, taste a sour lemon…), then tap the right organ on a big drawn face.
  2. *Body & skeleton*: tap head, neck, trunk, arm, elbow, hand, leg, knee, foot on a drawn kid; build the skeleton top to bottom (skull, ribs, hip, leg bone, foot).
  3. *Food & digestion*: sort foods on the healthy plate (fruit & veg, bread/pasta/rice, meat/fish/eggs/beans, only sometimes), then the sandwich's journey (mouth → food pipe → stomach → intestines).
  4. *Healthy habits*: good habit or not, then order hand-washing and teeth-brushing steps.
- 📒 Sticker album grouped by lesson; tap a sticker to hear it again. The hub card is now live.
### Changed
- Service worker cache `mellis-v12` (precaches the body unit).

## [1.14.0] — 2026-10-22
### Added
- Animals unit, lessons 2–4: *What do they eat?* (feed each animal the right plate: plants / animals / everything, then build food chains in order), *How are they born?* (egg or mother's tummy, then order life cycles: frog, butterfly, chicken), *Where do they live and how do they move?* (send each animal to the sky, land or water of a scene, then pick how it moves and watch it walk/fly/swim/crawl/jump). Each ends with odd-one-out questions under the Mellis rule.
- Animal data: diet, birth, habitat and movement per animal (left out when it isn't clear-cut), CA/ES adjective agreement, food chains and life cycles (tadpole and chrysalis drawn as SVG).
- Album cards gain icons for each fact learned; tapping a card reads everything she knows about it.
### Changed
- `learn/animals/animals.js` is now a small lesson engine (explore → choose / order activities → check); cards store facts per field (old `g` migrates to `group`). Explanations overlay the animal so the answer buttons never move off small screens.
- Service worker cache `mellis-v11`.

## [1.13.0] — 2026-10-22
### Added
- New hub section **🎒 Aprenem**: school subjects as short lessons (explore → do → check with the Mellis rule → album cards). Catalogue `MELLIS_LEARN` in `games.js`; pages under `learn/<unit>/` (also counted as "played" for the NOU! sticker); news items can link with `path`.
- Animals unit (`learn/animals/`): lesson 1 *Vertebrates & invertebrates* — tap the 6 groups to hear what defines them, sort 8 animals (2 trick ones: whale, bat, penguin, shark, octopus…) into group houses with a spoken explanation, then 3 odd-one-out questions; 📒 album of 35 animal cards that later lessons will fill in. Lessons 2–4 shown as "Soon".
- Human body unit announced as "Soon" on the hub.
### Changed
- Hub: section titles 🎮 Jocs / 🎒 Aprenem. Service worker cache `mellis-v10` (precaches the animals unit).

## [1.12.1] — 2026-10-22
### Changed
- README: "Ideas & references" section (Marble curriculum); `CLAUDE.md` points to it when brainstorming new games.

## [1.12.0] — 2026-10-22
### Added
- Detective: case levels unlocked by rank — Easy (today's case), Medium after 3 solved cases (8 suspects; bag, shoe colour, ear shape and carried item; mirror-writing or symbol key with decoys; 4–5 clues shown as chips on a cork board), Hard after 6 (+ alibis on a 4-room map: tap a suspect to hear where they were, the room shows on the card; letter-shift code with an alphabet strip; 5 clues).
- Detective: Agent Mussol, a sleepy owl boss who briefs every case and wakes up shocked at the end; talking suspects (tap → own excuse and voice pitch, then ✖️ to cross out or ↩️); arrest scene with a net, the thief's confession and the item given back.
- Detective: 🚔 gallery of the last 60 caught thieves ("CAUGHT" stamp, 👑 for ⭐⭐⭐); tap one to hear the confession.
- Detective plays the soft swing loop (🎵 in the lobby and next to the hearts). `speak()` accepts `opts.pitch`.
### Changed
- Detective restyled as a noir office (dark wall, desk-lamp glow, rainy window, cork board).
- Service worker cache `mellis-v9`.

## [1.11.0] — 2026-10-22
### Added
- Shared background music (`Mellis.music`): synthesized WebAudio loops (spooky music-box waltz, soft swing jazz), quiet, ducks while a voice speaks, its own 🎵 on/off (`mellis.music`), silenced by 🔇 and when the tab is hidden. `speak()` accepts `opts.rate`. Monster Lab plays the spooky waltz (detective jazz comes with the detective update).
- Monster Lab: harder levels. Easy = the old Hard (🎨 👀 🎩 👄); Medium adds spots/stripes in a second colour, 2/4/6 arms, tail or bat wings and big/small, with orders naming 5–6 random parts (the rest are free); Hard adds "NO …" parts (✖️ option to remove them); new Expert level is listen-only (no text, no 💡, slower voice, off when muted or the device has no English voice).
- Monster Lab: Doctora Bombolles, a mad scientist who greets every order and reacts when the monster comes alive (never on mistakes); monsters show off their parts (wings flap and fly, tails wag, arms wave, teeth chomp, big ones stomp, small ones hop).
- Monster Lab: 📒 album of the last 60 monsters (👑 for ⭐⭐⭐ parties); tap one to hear it described in English.
### Changed
- Monster Lab: part tabs instead of one row per part (fits any phone); the 2nd-miss reveal marks the wrong tabs. Play screen restyled as a lab (tiled wall, bench, bubbling flasks, clipboard order).
- Service worker cache `mellis-v8`.

## [1.10.3] — 2026-10-17
### Changed
- `CLAUDE.md`: new "Small phones" rule for every current and future game (test at 320×568 and 390×844, main action always on screen, `.stick-bottom`, no scroll lock, scrollable overlays).

## [1.10.2] — 2026-10-17
### Fixed
- Continue buttons stay in reach on short phones: shared `.stick-bottom` (sticky to the bottom of the screen) on the Puppet Show ➡️ (builder, *All about me*), ▶️ *Watch the show*, the detective 🕵️/🔎 buttons and the hub news 👍.
- Puppet Show name step: ➡️ sits beside the typed name so it never covers the keyboard; compact keyboard, answer grids, stage and finale on short screens (`max-height: 700px`) so 🎙️ and the answers stay on screen.
- Level pickers (Memory, Potions, Monsters): compact cards on phones so every level is visible without scrolling.
- Detective: suspects grid leaves room for the 3rd clue on short screens; clue pop-up and win overlays scroll when taller than the screen.
- Stories: 2 books per row on 320 px phones; tighter reading page on short screens so 🎙️ is under the text.
- Hub news pop-up no longer overflows 320 px phones; smaller top-bar buttons under 370 px wide.
- Service worker cache `mellis-v7`.

## [1.10.1] — 2026-10-17
### Fixed
- Game pages could not scroll vertically on small phones (`body { overflow: hidden }` in `shared/game.css`), so e.g. the Puppet Show builder's ➡️ button was unreachable. Now only horizontal overflow is hidden.
- Service worker cache `mellis-v6`.

## [1.10.0] — 2026-10-17
### Added
- Puppet Show finale is much sillier:
  - Voice-driven body motion during playback (bounce, sway, squash, arms waving) and a little wiggle while recording.
  - Her recording plays back as a squeaky "puppet voice" (`playbackRate` 1.3, pitch not preserved).
  - A random dance move between lines (hop, wiggle, twirl, squash).
  - A random surprise ending, never the same twice in a row: bow (hair/accessory fly off), giant sneeze + confetti, dizzy triple spin, burp 💨, jump out of the stage.
  - Audience row that bounces along and cheers; flowers thrown onto the stage.
- `art.js`: animatable arms (`.arm-l/.arm-r`), hair/accessory groups, `dizzy` face.

## [1.9.0] — 2026-10-17
### Added
- `CHANGELOG.md` (this file) and `news.js`: kid-facing news, shown on the hub's 🎁 button with an unread counter; the twins read the news aloud.
- "NOU!" sticker on hub cards of new games until the game is played once (`mellis.played`, recorded by `shared/app.js` on every game page).
- News tracking per device: `mellis.news.seen` (last news id seen). First visit shows nothing; devices with earlier progress see the latest 3 items.

## [1.8.0] — 2026-10-17
### Added
- 🎭 **Puppet Show** (`games/puppets/`), English from the school's *Back to School* unit: paper-bag puppet builder, *All about me* profile (one per twin, up to 4, accented name keyboard), 6 stage scenes (feelings, weather, seasons, school things, numbers to 20) and a read-aloud finale where the puppet lip-syncs to her recording (`MediaElementSource` → analyser).
### Changed
- `Mellis.speak(text, lang, { onstart, onend })`: optional callbacks; `onend` always fires once (muted, no voice, engine never reports end).

## [1.7.0] — 2026-10-17
### Added
- **The Mellis rule** (`Mellis.round()`, `Mellis.starsHTML()`): 3 hearts, wrong answer = 💔 + "oh oh" + 2 s pause, no hints, reveal on 2nd miss of the same question, hearts left = stars, ⭐⭐⭐ = golden reward, 0 hearts = round restarts with new questions. Applied to Potions, Monsters, Detective and the Stories quiz; Memory gets mismatch-based stars. Documented in `CLAUDE.md`.
- Golden rewards: golden creatures, 🥇 detective badges, golden books, crowned monster party.
### Changed
- Monster Lab only shows the wrong rows after the 2nd failed attempt.
- Service worker cache `mellis-v2`.

## [1.6.0] — 2026-10-13
### Added
- Installable PWA: `manifest.webmanifest`, icons (any + maskable, apple-touch-icon), offline `sw.js` (precache + stale-while-revalidate, Google Fonts cached at runtime), "Install the lab" button on Chrome/Android.

## [1.5.1] — 2026-10-12
### Fixed
- Hub speech-bubble tail misaligned; redrawn as a seamless outlined diamond.

## [1.5.0] — 2026-10-12
### Added
- Hub: tappable twins with 8 funny expressions, jumps and sounds; speech bubble with random welcomes, jokes and fun facts read aloud; secret party after 7 quick taps. `Mellis.playfulMascots()`.

## [1.4.0] — 2026-10-12
### Added
- 📖 **Read-aloud Stories** (`games/reading/`): 6 funny branching stories (short/long) in CA/ES/EN, mic voice meter with recording and playback, comprehension question, bookshelf.

## [1.3.0] — 2026-10-12
### Added
- 🕵️ **Detective Agency** (`games/detective/`): cases with footprint → secret code → clue-gated suspect elimination → fingerprint proof; ranks and badges.
- Per-language TTS voices with `Mellis.canSpeak()`; iOS speech unlock on first tap.

## [1.2.0] — 2026-10-12
### Added
- 🎃 **Monster Lab** (`games/monsters/`): Halloween English, build the monster from a spoken order (colours, numbers, body parts).
- `Mellis.speak()` text-to-speech helper.

## [1.1.0] — 2026-10-12
### Added
- 🧪 **Potion Lab** (`games/potions/`): addition and subtraction up to 100 in 3 levels, collectible creatures.
### Changed
- Both twin mascots are girls (pink and purple goggles).

## [1.0.0] — 2026-10-12
### Added
- Hub with CA/ES/EN flags, sound + mute, twin mascots, game catalogue (`games.js`).
- 🗓️ **Memory dels mesos** (`games/memory/`): months and seasons, picture ↔ word in mixed languages.
- GitHub Pages hosting.
