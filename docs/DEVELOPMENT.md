# Development

How Laboratorio Mellis is built, released and tested. Back to the [README](../README.md). The project rules for every change (the Mellis rule, small phones, changelogs) are in [`CLAUDE.md`](../CLAUDE.md).

## Structure

Plain HTML/CSS/JS, with no build step.

```
index.html          hub
games.js            game catalogue shown on the hub (+ guide texts for families/)
families/           guide for families
trophies/           trophy room: every game's rewards on shelves
shared/rewards.js   reads each game's saved rewards (hub rings + trophy room)
news.js             kid-friendly news (hub 🎁 button)
CHANGELOG.md        technical changelog (SemVer)
shared/app.js       language, sounds, mascots, confetti, Mellis rule, hosts (data-host), fly, store / pick / shuffle helpers (window.Mellis)
shared/styles.css   colours, flags, mascots
shared/game.css     top bar, level picker, win screen for game pages
games/<id>/         one folder per game
learn/<unit>/       one folder per Aprenem unit (catalogue: MELLIS_LEARN in games.js)
icons/              app icons: icon.svg (favicon, one twin's head), PNG fallbacks, og.png (link preview)
docs/               these pages, plus mascot.svg and phones.png for the README
```

## Installable app

It's a PWA: `manifest.webmanifest` + `sw.js` (offline cache) + `icons/`. On iPhone/iPad: Safari → Share → *Add to Home Screen*. On Android/Chrome: the hub shows an "Install" button (or menu → *Install app*).

`sw.js` serves pages and code network-first (cache fallback offline or after 3 s), so a deploy shows on the next page open. The app checks for a new version whenever it comes back to the screen; the hub then reloads itself (games never reload mid-play). The hub footer shows the running version (`VERSION` in `shared/app.js`) — bump it together with `CACHE` in `sw.js` on every release.

## Adding a game

1. Create `games/<id>/index.html`. Copy an existing game for the top bar and the shared scripts.
2. Add an entry to `games.js` and follow the Mellis rule (`Mellis.round()`).
3. Give the game a host: put `data-host` on the element that holds the character and group its eyes in `<g class="eyes">`. It then breathes, blinks, watches the finger and reacts to right and wrong answers with no extra code. No character of its own? Use the twins (`<div class="mini-twins" data-host>` + `Mellis.mascotsSVG('wave')`).
4. Add its files to `PRECACHE` in `sw.js` so it works offline from the start.
5. Use only relative paths. Pages are served under `/laboratorio-mellis/`.

## The intro

The hub (`index.html`) opens with a short intro: the twins drop into the lab, bubbles fizz and the name pops in, about 2 seconds in all. A tap anywhere skips it, and the hub's cards drop in as it fades.

- It plays once per app open: a small script in the `<head>` checks the `sessionStorage` key `laboratorio-mellis.intro` before the first paint and adds `intro-on` to `<html>`, which hides the hub until the intro layer is on screen. A 3-second safety timer removes that class whatever happens.
- It never plays with *reduce motion* on (the app has no other calm setting). `?intro` in the URL forces it, for testing and screenshots.
- After it ends, the layer fades out with `pointer-events: none` and is removed, so it never blocks the hub.
- Games never show it: it lives only in `index.html`.

## Releasing

Every release, in the same commit (see `CLAUDE.md`):

1. Bump `VERSION` in `shared/app.js` (shown in the hub footer) and `CACHE` in `sw.js`.
2. Add a version section at the top of `CHANGELOG.md` (new game or feature = minor, fix = patch).
3. Add an entry to `news.js` when the girls would notice the change (`id` always increasing).
4. Add new files to `PRECACHE` in `sw.js`.

The app is served by GitHub Pages from `main`. The link preview (`icons/og.png`, 1200×630) and `docs/phones.png` are made with the shared RV Labs screenshot tools, outside this repo; redo them when the hub or the mascots change.

## Run locally

```bash
python3 -m http.server 8000 --directory ..
```

Then open http://localhost:8000/laboratorio-mellis/.

## Ideas & references

Sources to check when we brainstorm new games or more interactive lessons:

- [Marble curriculum](https://withmarble.com/curriculum/): a well-structured kids' learning curriculum. Use it to pick topics and skills for new games and lessons.
