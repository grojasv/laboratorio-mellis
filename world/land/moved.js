// The island took the shape of Mallorca (1.74), and everything she had put on it with her own hand comes along: each thing goes with the
// house, or the place, it was nearest to, and stays on the same side of it, as far as it was. Once for each island that was saved before
// (Mellis.world.things.elsewhere), and brought only then. What does not fit there finds the nearest free ground, as always (hand.js).
//   Moved.to(x, z, float) → [x, z] where a point of the land of before is now. float: the thing lives on the sea
//   Moved.all(things)       all she has put, once (Mellis.world.things)
window.Moved = (() => {
  // the plots of before, by region and number: where each one is now is said by regions.js
  const PLOTS = {
    make: [[23.2, 13.8], [-18.4, 2.6], [-10.8, -9], [15.2, 2], [-18.8, 25], [15, 24.6], [-27.6, 13.8]],
    maths: [[6.4, -30], [14.6, -19], [22.8, -8.2], [31.2, -19.6], [39.2, -8.4], [31.4, 3], [39.4, 13.8]],
    language: [[-35, -41], [-10.4, -30], [-26.8, -30.4], [14.4, -41.4], [-18.6, -41.2], [-10.2, -52.4], [-2, -41]],
    world: [[-35.4, 2.8], [-26.8, -8.4], [-43, 13.8], [-35, -19.6], [-18.6, -19.4], [-2, -19.4], [-43.2, -8]],
    english: [[-35.4, 25.2], [-27, 36.6], [6.2, 36], [-2, 47.2], [-10.4, 36], [-43, 36]],
  };
  // [before, now]: the square and the twins' house, the lighthouse, the salt lake, the wonders…
  const PLACES = [[[-2, -1.8], [-18.6, -11]], [[-2, 7.6], [-18.6, -1.6]], [[5.4, -3.2], [-31.4, 0.4]], [[-2.6, 16], [-11.2, -4.8]], [[1.4, 20.8], [-6.8, 3.6]], [[-26.8, -52.4], [12, -52]], [[-39, -33], [6, -53]], [[6.5, -51.4], [7.8, -59.8]],
    [[16, -50], [27, -78]], [[25, -47], [27, -76]], [[31, -58], [34, -81]], [[35, -67.4], [41.4, -86.2]], [[33, -31], [17.8, -25.4]], [[-24, 53], [31.5, 51.2]], [[-40, 48], [42, 44]], [[29, 50], [7.6, 31.2]], [[17.4, 43.6], [5, 48]], [[36.4, 28], [14.4, 37.2]], [[27, 38], [11.4, 43.6]], [[12.4, 75.4], [-79, 6]]];
  const SEA = [[[-27, 58], [40, 60]], [[-3, 66], [22, 78]], [[-3, 72], [-8, 72]], [[-17.5, 63], [32, 63]], [[4, 84], [-80, 16]], [[26, 78], [-74, 20]], [[-53, -3], [70, -20]], [[-53, 28], [58, 24]], [[-48, -35], [-52, -46]], [[-28, -78], [-34, -56]], [[8, -80], [0, -82]], [[45, -61], [53, -80]], [[23, -75], [25, -92]], [[48, -40], [42, -54]], [[54, -8], [-36, 22]], [[52, 20], [-34, 34]], [[46, 44], [-12, 60]], [[27, 38], [11.4, 43.6]]];
  const pairs = [...Object.entries(PLOTS).flatMap(([shelf, list]) => list.map((p, i) => { const q = Land.plot(shelf, i + 1); return q && [p, [q.x, q.z]]; })), ...PLACES].filter(Boolean);
  const near = (list, x, z) => list.reduce((a, b) => (Math.hypot(b[0][0] - x, b[0][1] - z) < Math.hypot(a[0][0] - x, a[0][1] - z) ? b : a));
  const to = (x, z, float) => { const [a, b] = near(float ? SEA : pairs, x, z); return [b[0] + x - a[0], b[1] + z - a[1]]; };
  return { to, all: (things) => things.moved((x, z, id) => to(x, z, (window.WorldThings.get(id) || {}).on === 'sea')) };
})();
