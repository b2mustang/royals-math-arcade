// File names follow docs/art-brief/art-manifest.json. Request just the art used in the current level.
// Failed decodes leave the original canvas drawings in place, including on slow connections.
const ready = new Map();
const pending = new Map();
export function loadPainting(path) {
  if (!pending.has(path)) {
    // One dropped connection must not cost a game its scenery for the whole visit: try three times.
    const fetched = left => new Promise(resolve => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => left ? setTimeout(() => fetched(left - 1).then(resolve), 700) : resolve(null);
      img.src = 'assets/' + path;
    });
    const decoded = fetched(2).then(async image => {
      if (!image) return null;
      try { await image.decode?.(); } catch { return null; }
      // The large scenery paintings are baked into a canvas once. Let the browser reclaim
      // the decoded originals when a player visits more castles.
      if (!/\.jpg$|\/(skyline|rampart)\.png$/.test(path)) ready.set(path, image);
      return image;
    }).finally(() => {
      if (!ready.has(path)) pending.delete(path);
    });
    pending.set(path, decoded);
  }
  return pending.get(path);
}

export function painting(path) {
  return ready.get(path);
}

// Crop only the two long edges, so one continuous painting covers any screen shape.
export function cover(c, image, w, h) {
  const k = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sw = w / k, sh = h / k;
  c.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
}

// The local art review requests timing explicitly. Count completed game draws, not monitor
// refreshes. The CPU sample covers update and drawing commands, not GPU presentation.
export function frameMeter(canvas) {
  if (typeof location === 'undefined' || !new URLSearchParams(location.search).has('frameStats')) return null;
  let since, previous, times = [], gaps = [];
  return (ms, start) => {
    if (since === undefined || document.hidden) {
      previous = since = document.hidden ? undefined : ms;
      times = []; gaps = [];
      return;
    }
    times.push(performance.now() - start);
    gaps.push(ms - previous);
    previous = ms;
    const elapsed = ms - since;
    if (elapsed < 2000) return;
    times.sort((a, b) => a - b);
    const fps = times.length * 1000 / elapsed, p95 = times[Math.ceil(times.length * .95) - 1];
    canvas.dataset.frameStats = fps.toFixed(1) + ' fps · ' + p95.toFixed(1) + ' ms p95';
    gaps.sort((a, b) => a - b);
    canvas.dataset.frameGaps = JSON.stringify({samples:gaps.length, over25:gaps.filter(g => g > 25).length,
      p95:gaps[Math.ceil(gaps.length * .95) - 1], worst:gaps[gaps.length - 1]});
    since = ms;
    times = []; gaps = [];
  };
}
