/* Scroll position is the only clock: the same position always yields the same pose. */
(function (root) {
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, p) => a + (b - a) * p;
  const ease = p => p * p * (3 - 2 * p);
  function sample(path, scroll) {
    let a = path[0], b = path[1];
    for (let i = 1; i < path.length; i++) {
      b = path[i];
      if (scroll <= b.t || i === path.length - 1) break;
      a = b;
    }
    const p = clamp((scroll - a.t) / Math.max(1, b.t - a.t));
    const q = ease(p), mode = b.mode || 'walk';
    const arc = mode === 'flip' ? -65 * Math.sin(Math.PI * p) : 0;
    const step = mode === 'walk' ? -5 * Math.abs(Math.sin(p * Math.PI * 6)) : 0;
    const dance = mode === 'dance' ? Math.sin(p * Math.PI * 8) : 0;
    return {
      x: mix(a.x, b.x, q), y: mix(a.y, b.y, q) + arc + step - Math.abs(dance) * 9,
      angle: mode === 'flip' ? 360 * p : mode === 'climb' ? -12 * Math.sin(p * Math.PI * 6) : dance * 15,
      pose: mode === 'climb' || mode === 'lift' ? 2 : mode === 'hello' ? 0 : 1,
      scale: mode === 'dance' ? 1 + .035 * dance : 1,
      mode, progress: p
    };
  }
  function build(m, person) {
    const w = m.width, size = m.size, h = size * 4 / 3;
    const left = 2, right = w - size - 2, side = person % 2 ? right : left;
    const other = person % 2 ? left : right;
    const delay = (person - 1) * 30;
    const points = [
      [0, side, 230 + person * 108, 'hello'],
      [m.letter - m.viewport * .7, side, m.letter - h + person * 25, 'climb'],
      [m.letter - m.viewport * .25, other, m.letter + 90 + person * 65, 'flip'],
      [m.details - m.viewport * .65, other, m.details - h + person * 12, 'climb'],
      [m.details - m.viewport * .25, w * (.15 + person * .26) - size / 2, m.details - h - 12, 'dance'],
      [m.dress - m.viewport * .7, side, m.dress - h + person * 10, 'flip'],
      [m.dress - m.viewport * .2, side, m.dress + 110 + person * 85, 'climb'],
      [m.closing - m.viewport * .7, other, m.closing - h + person * 18, 'climb'],
      [m.gather, side, m.liftY + 145 + person * 8, 'walk'],
      [m.end - 190, m.liftX + m.liftWidth * (.17 + person * .33) - size / 2, m.liftY + 75 + 62, 'walk'],
      [m.end - 145, m.liftX + m.liftWidth * (.17 + person * .33) - size / 2, m.liftY + 75 + 62, 'lift'],
      [m.end, m.liftX + m.liftWidth * (.17 + person * .33) - size / 2, m.liftY + 75, 'lift']
    ];
    let prev = -1;
    return points.map(([t,x,y,mode], i) => {
      const shifted = i > 0 && i < 9 ? t + delay : t;
      t = Math.max(prev + 1, shifted); prev = t;
      return {t,x,y,mode};
    });
  }
  root.CrewTimeline = { sample, build, clamp, ease };
})(typeof window === 'undefined' ? globalThis : window);
