// Scroll-scrubbed film on a pinned canvas.
// Timeline = alternating "hold" segments (a chapter panel is shown, picture rests)
// and "film" segments (frames advance with scroll).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;

export function initFilm({ section, pin, canvas, clips, holds, focus, shifts, getPanels, onReady, onChapter }) {
  let panels = getPanels();
  const ctx = canvas.getContext("2d", { alpha: false });
  const small = Math.min(innerWidth, innerHeight) < 700 || (navigator.connection && navigator.connection.saveData);
  const set = small ? "m" : "d";

  // flat frame list
  const frames = [];
  clips.forEach((c, ci) => {
    const n = small ? c.m : c.d;
    for (let i = 1; i <= n; i++) frames.push({ src: `${c.base}${set}_${String(i).padStart(4, "0")}.webp`, clip: ci, img: null, ok: false });
    c.start = frames.length - n; c.n = n;
  });

  // timeline segments
  const segs = [];
  clips.forEach((c, i) => { segs.push({ hold: i, w: holds[i] }); segs.push({ clip: i, w: 1 }); });
  segs.push({ hold: clips.length, w: holds[clips.length] });
  const total = segs.reduce((s, x) => s + x.w, 0);
  let acc = 0; segs.forEach((s) => { s.a = acc / total; acc += s.w; s.b = acc / total; });

  function locate(p) {
    const s = segs.find((x) => p <= x.b) || segs[segs.length - 1];
    const k = clamp((p - s.a) / (s.b - s.a));
    if (s.hold !== undefined) {
      const c = s.hold;
      const frame = c === 0 ? 0 : clips[c - 1].start + clips[c - 1].n - 1;
      return { u: c, frame };
    }
    const c = clips[s.clip];
    // ease out of the still and into the next one, so the picture never starts or stops abruptly
    const e = lerp(k, k * k * (3 - 2 * k), 0.65);
    const from = s.clip ? c.start - 1 : c.start, to = c.start + c.n - 1;   // start on the still that is already showing
    return { u: s.clip + e, frame: from + e * (to - from) };
  }

  /* loading: frame 0 first, then the rest in order, a few at a time */
  let cursor = 0, active = 0;
  function load(i, cb) {
    const f = frames[i]; if (!f || f.img) { cb && cb(); return; }
    const im = new Image(); f.img = im; im.decoding = "async";
    im.onload = () => { f.ok = true; dirty = true; cb && cb(); };
    im.onerror = () => { cb && cb(); };
    im.src = f.src;
  }
  function pump() {
    while (active < 6 && cursor < frames.length) {
      const i = cursor++; if (frames[i].img) continue;
      active++; load(i, () => { active--; pump(); });
    }
  }

  /* sizing */
  let W = 1, H = 1, dirty = true;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(canvas.clientWidth * dpr); H = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    dirty = true;
  }
  new ResizeObserver(resize).observe(canvas); resize();

  function nearest(idx) {
    let f = null;
    for (let i = idx; i >= 0; i--) if (frames[i].ok) { f = frames[i]; break; }
    if (!f) for (let i = idx + 1; i < frames.length; i++) if (frames[i].ok) { f = frames[i]; break; }
    return f;
  }
  // pos is fractional: the two neighbouring frames are cross-blended, so slow scrolling glides instead of stepping
  function draw(pos, fx, shift) {
    const idx = Math.floor(pos), frac = pos - idx;
    const f = nearest(idx); if (!f) return;
    const nx = frac > 0.02 && frames[idx + 1] && frames[idx + 1].ok ? frames[idx + 1] : null;
    const im = f.img, iw = im.naturalWidth, ih = im.naturalHeight;
    const s = Math.max(W / iw, H / ih), sw = W / s, sh = H / s;
    const sx = clamp(fx * iw - sw / 2, 0, iw - sw), sy = (ih - sh) / 2;
    // on wide screens the picture sits a little to the right, leaving the left for the copy
    const dx = W / H > 1.2 ? Math.round(W * shift) : 0;
    if (dx) { ctx.fillStyle = "#0a0a0a"; ctx.fillRect(0, 0, dx, H); }
    ctx.drawImage(im, sx, sy, sw, sh, dx, 0, W, H);
    if (nx && nx.img.naturalWidth === iw) { ctx.globalAlpha = frac; ctx.drawImage(nx.img, sx, sy, sw, sh, dx, 0, W, H); ctx.globalAlpha = 1; }
    if (dx) { // feather the left edge of the picture into the background
      const g = ctx.createLinearGradient(dx, 0, dx + W * 0.16, 0);
      g.addColorStop(0, "#0a0a0a"); g.addColorStop(1, "rgba(10,10,10,0)");
      ctx.fillStyle = g; ctx.fillRect(dx - 1, 0, W * 0.16 + 2, H);
    }
  }

  // decode the frames around the playhead ahead of time, so drawing never waits on a decode
  let decAt = -99;
  function predecode(i) {
    if (Math.abs(i - decAt) < 4) return; decAt = i;
    for (let j = Math.max(0, i - 10); j <= Math.min(frames.length - 1, i + 10); j++) {
      const f = frames[j]; if (f.ok && f.img.decode) f.img.decode().catch(() => {});
    }
  }

  /* scroll */
  let target = 0, p = 0, lastFrame = -1, lastU = -1, chapter = -1, visible = true, running = false, last = 0;
  function read() { const r = section.getBoundingClientRect(); target = clamp(-r.top / Math.max(1, r.height - innerHeight)); kick(); }
  addEventListener("scroll", read, { passive: true });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(section);
  function kick() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    p = lerp(p, target, 1 - Math.pow(0.006, dt));
    if (Math.abs(p - target) < 0.00008) p = target;
    const { u, frame } = locate(p);
    const c0 = Math.floor(u), k = u - c0;
    const fx = lerp(focus[c0], focus[Math.min(focus.length - 1, c0 + 1)], k);
    const sh = lerp(shifts[c0], shifts[Math.min(shifts.length - 1, c0 + 1)], k);
    if (frame !== lastFrame || dirty) { draw(frame, fx, sh); lastFrame = frame; dirty = false; predecode(Math.round(frame)); }
    if (u !== lastU) {
      panels.forEach((el, i) => {
        const o = 1 - smooth(0.06, 0.26, Math.abs(u - i));
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0,${((1 - o) * (u > i ? -22 : 22)).toFixed(1)}px,0)`;
        el.classList.toggle("live", o > 0.5);
      });
      const ch = Math.round(u);
      if (ch !== chapter) { chapter = ch; onChapter && onChapter(ch); }
      pin.style.setProperty("--film-p", p.toFixed(4));
      lastU = u;
    }
    if (visible && (p !== target || dirty)) requestAnimationFrame(tick); else running = false;
  }

  load(0, () => { resize(); read(); kick(); onReady && onReady(); cursor = 1; pump(); });
  return { get progress() { return p; }, refresh() { panels = getPanels(); lastU = -1; chapter = -1; kick(); }, seek(ch) {
    const s = segs.find((x) => x.hold === ch); if (!s) return;
    const r = section.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + ((s.a + s.b) / 2) * (r.height - innerHeight), behavior: "smooth" });
  } };
}
