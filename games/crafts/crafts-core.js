// Taller Mellis: what needs no screen, so the tests can try it: which crafts belong to these days, and the cork board's storage.
(() => {
  // ---------- The crafts of now ----------
  // when: ['MM-DD' first day, 'MM-DD' last day] (it may cross New Year); day: the day it is for; any: good all year round.
  const YEAR = 366, nth = (md) => { const [m, d] = md.split('-').map(Number); return Math.round((Date.UTC(2024, m - 1, d) - Date.UTC(2024, 0, 1)) / 864e5); };
  const after = (from, to) => (nth(to) - nth(from) + YEAR) % YEAR;      // days from one date to the next time the other comes
  function season(crafts, date) {
    const today = `${date.getMonth() + 1}-${date.getDate()}`;
    const inside = (c) => c.when && after(c.when[0], today) <= after(c.when[0], c.when[1]);
    const rank = (c) => {                                               // the next day to come first, then those with no day, then a day gone by
      if (!c.day) return 400;
      const left = after(c.when[0], c.day) - after(c.when[0], today);
      return left >= 0 ? left : 800 - left;
    };
    let now = crafts.filter(inside).sort((a, b) => rank(a) - rank(b));
    const special = now.length > 0;
    if (!special) now = crafts.filter((c) => c.any);
    return { now, rest: crafts.filter((c) => !now.includes(c)), special };
  }

  // ---------- The cork board (localStorage: small JPEGs) ----------
  // A photo is only ever taken off by her. ROOM characters always stay free, so a full board never stops another game from saving.
  const KEY = 'mellis.crafts.board', TRY = 'mellis.crafts.room', ROOM = 60000;
  function board(storage) {
    let loose = null;                                                   // a phone that saves nothing: the board lasts while the page is open
    const load = () => {
      if (loose) return loose;
      try { const v = JSON.parse(storage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    };
    const works = () => { try { storage.setItem(TRY, '1'); storage.removeItem(TRY); return true; } catch (e) { return false; } };
    function roomLeft() {
      try { storage.setItem(TRY, 'x'.repeat(ROOM)); return true; } catch (e) { return false; } finally { try { storage.removeItem(TRY); } catch (e) { /* ignore */ } }
    }
    // → 'ok', or 'full' when it does not fit (nothing changes then)
    function add(item) {
      const before = load(), list = [item, ...before];
      if (loose) { loose = list; return 'ok'; }
      try {
        storage.setItem(KEY, JSON.stringify(list));
        if (!item.photo || roomLeft()) return 'ok';
        storage.setItem(KEY, JSON.stringify(before));
      } catch (e) { if (!before.length && !works()) { loose = list; return 'ok'; } }
      return 'full';
    }
    function remove(id) {
      const list = load().filter((p) => p.id !== id);
      if (loose) loose = list; else try { storage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ }
    }
    // changes something small of one of them (its place in the window, how far she got); a phone with no room at all keeps it as it was
    function update(id, change) {
      const list = load().map((p) => (p.id === id ? { ...p, ...change } : p));
      if (loose) loose = list; else try { storage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* as it was */ }
    }
    return { load, add, remove, update };
  }

  window.CRAFT_CORE = { season, board, KEY };
})();
