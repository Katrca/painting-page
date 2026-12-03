// Everything is kept in this browser's localStorage; there is no server.
const PNC = (() => {
  const KEYS = { session: 'pnc.session.v1', prefs: 'pnc.prefs.v1', log: 'pnc.log.v1' };
  const CARDS = {
    ...Object.fromEntries(PNC_CONTENT.quickIds.map(id => [id, PNC_CONTENT.cards[id].title])),
    full: 'Full card',
    copy: PNC_CONTENT.copy.title
  };
  const WILDS = { mark: 'One mark rule', accent: 'One accent', notan: 'Notan' };
  const read = (key, fallback) => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  };
  try { localStorage.removeItem('pnc.state.v1'); } catch {}
  // Weeks start on Monday, local time.
  const weekStart = (d = new Date()) => {
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
    return s.getTime();
  };
  return {
    CARDS,
    WILDS,
    weekStart,
    getSession: () => { const s = read(KEYS.session, null); return s && s.card in CARDS ? s : null; },
    setSession: s => write(KEYS.session, s),
    getPrefs: () => ({ timer: 0, avoid: false, thumb: true, ...read(KEYS.prefs, {}) }),
    setPrefs: p => write(KEYS.prefs, p),
    getLog: () => read(KEYS.log, []).filter(e => e && typeof e.t === 'number' && e.card in CARDS),
    setLog: l => write(KEYS.log, l),
    thisWeek: log => { const s = weekStart(); return log.filter(e => e.t >= s).length; }
  };
})();
