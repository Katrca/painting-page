// Everything is kept in this browser's localStorage; there is no server.
const PNC = (() => {
  const KEYS = { state: 'pnc.state.v1', log: 'pnc.log.v1' };
  const CARDS = {
    1: '1 · Structure', 2: '2 · Mood', 3: '3 · Light and shape',
    4: '4 · Scene', 5: '5 · Shape and color', 6: '6 · Value and mood',
    full: 'Full card'
  };
  const read = (key, fallback) => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  };
  // Weeks start on Monday, local time.
  const weekStart = (d = new Date()) => {
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
    return s.getTime();
  };
  return {
    CARDS,
    weekStart,
    getState: () => ({ sel: null, ticks: {}, rules: [], ...read(KEYS.state, {}) }),
    setState: s => write(KEYS.state, s),
    getLog: () => read(KEYS.log, []).filter(e => e && typeof e.t === 'number' && e.card in CARDS),
    setLog: l => write(KEYS.log, l),
    thisWeek: log => { const s = weekStart(); return log.filter(e => e.t >= s).length; }
  };
})();
