// To add a place, give it an id, name and one short fact (sources in docs/LANDMARKS.md), draw
// place(id, …) in landmarks-art.js and add its act here. Load both files after the first picture.
// piece is a Pieces key for the land. For a close look insert Pieces.svg(piece), then act(svg, calm).
// The same SVG can be tapped again. In reduced motion its surprise is a still picture for four seconds.
// Sa Dragonera already has its own drawing and response (dragon.js). Only its words belong here.
window.WorldLandmarks = (() => {
  const L = (ca, es, en) => ({ ca, es, en });
  const fade = [0, 1, 1, 1, 1, 0];
  const move = (...xy) => xy.map(([x, y]) => `translate(${x}px,${y}px)`);
  const turn = (...angles) => angles.map((a) => `rotate(${a}deg)`);
  const place = (id, name, says, play) => ({
    id, name, says, piece: 'landmark-' + id,
    act(svg, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Only animate the marked groups. On replay leave the close-up's own entrance alone.
      svg.querySelectorAll('[data-part]').forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      const run = (key, frames, duration = 4000, delay = 0, iterations = 1, origin = 'center') => {
        svg.querySelectorAll(`[data-part="${key}"]`).forEach((el, i) => {
          if (calm) {
            if (el.hasAttribute('opacity')) el.animate({ opacity: [1, 1] }, 4000);
            return;
          }
          el.style.transformBox = 'fill-box';
          el.style.transformOrigin = origin;
          el.animate(typeof frames === 'function' ? frames(i) : frames,
            { duration, delay: delay * i, iterations, easing: 'ease-in-out' });
        });
      };
      play(run);
    },
  });
  return [
    place('seu', L('La Seu de Palma', 'La Seu de Palma', 'La Seu, Palma Cathedral'),
      L("Dues vegades l'any, el sol dibuixa un vuit dins la Seu.", 'Dos veces al año, el sol dibuja un ocho en la catedral.', 'Twice a year, the sun draws a number eight inside the cathedral.'), (run) => {
        run('rays', { opacity: fade });
        run('eight', { opacity: fade, transform: move([0, -51], [0, 0], [0, 0], [0, 0]) });
        run('ripple', { opacity: fade, transform: move([-6, 0], [6, 0], [0, 0]) }, 2950, 210);
      }),
    place('moli', L('Un molí del Pla de Mallorca', 'Un molino del Pla de Mallorca', 'A windmill on the plain of Mallorca'),
      L('Amb la força del vent, el gra es tornava farina.', 'Con la fuerza del viento, el grano se convertía en harina.', 'The wind turned the mill, and the mill made grain into flour.'), (run) => {
        run('sails', { transform: turn(0, 720) });
        run('flour', (i) => ({ opacity: fade, transform: move([0, 14], [6 * i, -30]) }), 1600, 190, 2);
        run('sack', { opacity: fade, transform: move([0, 15], [0, -6], [0, 0], [0, 0]) });
      }),
    place('tren', L('El tren de Sóller', 'El tren de Sóller', 'The Sóller train'),
      L('De Palma a Sóller passam per tretze túnels!', '¡De Palma a Sóller pasamos por trece túneles!', 'We go through thirteen tunnels from Palma to Sóller!'), (run) => {
        run('coach', { transform: move([0, 0], [3, -3], [0, 0]) }, 500, 0, 8);
        run('passenger', { opacity: fade, transform: move([0, 5], [0, -3], [0, 0]) }, 3000, 360);
        run('fruit', { opacity: fade, transform: move([-15, 74], [0, -6], [26, 54]) }, 1600, 400, 2);
      }),
    place('formentor', L('El far de Formentor', 'El faro de Formentor', 'Formentor lighthouse'),
      L("El far és a l'extrem nord de Mallorca.", 'El faro está en la punta norte de Mallorca.', 'The lighthouse stands at the northern tip of Mallorca.'), (run) => {
        run('beam', { opacity: fade, transform: turn(0, -23, -156, -180, -12, 0) }, 4000, 0, 1, 'right center');
        run('flash', { opacity: fade }, 2000, 0, 2);
        run('boat', { opacity: fade, transform: move([-86, 0], [-32, -4], [28, 0]) });
      }),
    place('drach', L('Les coves del Drac', 'Las cuevas del Drach', 'The Drach Caves'),
      L('Al llac Martel, davall terra, hi fan concerts!', '¡En el lago Martel, bajo tierra, dan conciertos!', 'Musicians play concerts on Lake Martel, deep underground!'), (run) => {
        run('grotto', { opacity: fade });
        run('glints', { opacity: fade }, 2000, 0, 2);
        run('crossing', { opacity: fade, transform: move([-61, 0], [0, 4], [61, 0]) });
        run('bow', { transform: move([-3, 5], [3, -5], [-3, 5]) }, 500, 0, 8);
      }),
    place('salines', L("Les salines des Trenc", 'Las salinas de Es Trenc', 'The Es Trenc salt flats'),
      L('Tota aquesta sal ve de la mar.', 'Toda esta sal viene del mar.', 'All this salt comes from the sea.'), (run) => {
        run('sun', { transform: turn(0, 180) });
        run('crystal', { opacity: fade, transform: move([0, 62], [0, 0], [12, 49]) }, 2400, 280);
        run('sparkle', { opacity: fade, transform: turn(0, 90) }, 1500, 240, 2);
      }),
    place('talaiot', L('Un talaiot', 'Un talayot', 'A talaiot'),
      L('A la prehistòria feien torres amb pedres gegants.', 'En la prehistoria hacían torres con piedras gigantes.', 'In prehistoric times, people built towers with huge stones.'), (run) => {
        run('rock', (i) => {
          const t = .16 + i * .041;
          return [
            { opacity: 1 }, { opacity: 0, offset: .1 }, { opacity: 0, transform: 'translateY(-28px)', offset: t },
            { opacity: 1, transform: 'translateY(3px)', offset: t + .1 }, { transform: 'translateY(0)', offset: t + .14 },
            { opacity: 1, transform: 'translateY(0)' },
          ];
        });
        run('owl', { opacity: [0, 0, 0, 1, 1, 0], transform: move([0, 10], [0, 0], [0, 0]) });
      }),
    place('lluc', L('El santuari de Lluc', 'El santuario de Lluc', 'Lluc Sanctuary'),
      L('Els Blauets canten a Lluc, a la serra de Tramuntana.', 'El coro de los Blauets canta en Lluc, en la sierra de Tramuntana.', 'The Blauets, a children\'s choir, sing at Lluc, in the Tramuntana mountains.'), (run) => {
        run('choir', { opacity: fade, transform: move([0, 9], [0, -5], [0, 0]) }, 3500, 240);
        run('voice', { transform: ['scaleY(.3)', 'scaleY(1.3)', 'scaleY(.3)'] }, 600, 110, 6);
        run('song', { opacity: fade, transform: move([0, 52], [-9, 28], [0, 0]) }, 1600, 400, 2);
      }),
    { id: 'dragonera', name: L('Sa Dragonera', 'Sa Dragonera', 'Sa Dragonera'),
      says: L('En aquesta illa petita hi viuen sargantanes balears.', 'En esta pequeña isla viven lagartijas baleares.', 'Balearic lizards live on this little island.'), piece: 'drac', act: null },
    place('albufera', L("Els ocells de s'Albufera", "Las aves de s'Albufera", "The birds of s'Albufera"),
      L("Quan viatgen, molts d'ocells fan aturada en aquest aiguamoll.", 'Muchas aves paran en este humedal durante su viaje.', 'Many birds stop for a rest at this wetland on their long journeys.'), (run) => {
        run('visitor', { opacity: fade, transform: move([52, -14], [0, 0], [-6, -8], [-60, -35]) }, 3100, 420);
        run('rings', { opacity: fade, transform: ['scale(.4)', 'scale(1.5)'] }, 2000, 0, 2);
      }),
  ];
})();
