# Phone check: what only a real phone can confirm
`npm test` runs the lab on emulated phones (scripts/test-phone.mjs). Once per release, on a real iPhone and a real Android phone:
- Sound and the voice: the first tap starts the audio, voices speak Catalan, Spanish and English, mute holds.
- Install: iPhone Share → Add to Home Screen; Android's own prompt. The icon, the name "Mellis", and it opens full screen.
- Installed, the notch and the home bar: the flags, the home button and the backup buttons are clear of them, upright and sideways.
- Offline for real: airplane mode, then open the installed app, a game and a lesson.
- An update: after a release, the app shows the new version on its next open, and never reloads in the middle of a game.
- Taps feel right: no double-tap zoom, no text selection, the long press on the version starts the party.
- Bigger text (iOS Text Size, Android Font size) and dark mode from the phone's settings: nothing cut, everything readable.
- Backup: the file saves to Files / Downloads and imports back from there.
