// Pinned 3D stage: entrance, drag to spin, hotspots, scroll-driven explode.
import * as THREE from "three";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
import { buildAssembly } from "./model.js";
import { HOTSPOTS, visit } from "./data.js";
import { lang, t } from "./ui.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const easeOut = (x) => 1 - Math.pow(1 - x, 4);
const lerp = (a, b, k) => a + (b - a) * k;

export function initStage({ section, pin, canvas, hotspotLayer, onReady }) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const key = new THREE.DirectionalLight(0xfff4e6, 1.6); key.position.set(2.5, 3, 2); scene.add(key);
  const back = new THREE.PointLight(0xd9823b, 0, 6, 1.6); back.position.set(-1.3, 0.5, -1.4); scene.add(back);
  const kick = new THREE.PointLight(0xd9823b, 0, 4, 1.8); kick.position.set(0.2, -0.25, -1.0); scene.add(kick);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const { root, parts, anchors, shadow } = buildAssembly();
  const rig = new THREE.Group(); rig.add(root); scene.add(rig);

  // explode offsets [landscape, portrait]
  const OFF = {
    wheel: [new THREE.Vector3(0.78, 0, 0), new THREE.Vector3(0.1, -0.58, 0)],
    brake: [new THREE.Vector3(0.14, 0, 0), new THREE.Vector3(0, 0, 0)],
    under: [new THREE.Vector3(-0.42, -0.06, 0), new THREE.Vector3(-0.05, 0.48, 0)],
    oil: [new THREE.Vector3(-0.2, 0.3, 0.1), new THREE.Vector3(0.3, 0.9, -0.2)],
  };
  const base = {}; for (const k in OFF) base[k] = parts[k].position.clone();

  /* ---------- hotspots ---------- */
  const spots = HOTSPOTS.map((h) => {
    const el = document.createElement("div"); el.className = "spot"; el.dataset.id = h.id;
    el.innerHTML = `
      <button class="spot-dot" type="button" aria-expanded="false"><span></span></button>
      <div class="spot-tag">
        <strong class="spot-name"></strong><span class="spot-price"></span>
        <div class="spot-actions">
          <button class="link-btn" type="button" data-add="${h.service}"></button>
          <span class="btn-track"><button class="btn" type="button" data-book="${h.service}">
            <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>
            <span class="btn-label" data-i18n="cta.bookthis"></span></button></span>
        </div>
      </div>`;
    hotspotLayer.appendChild(el);
    const dot = el.querySelector(".spot-dot");
    dot.addEventListener("click", () => {
      const open = !el.classList.contains("open");
      spots.forEach((s) => { s.el.classList.remove("open"); s.el.querySelector(".spot-dot").setAttribute("aria-expanded", "false"); });
      if (open) { el.classList.add("open"); dot.setAttribute("aria-expanded", "true"); }
    });
    el.querySelector("[data-add]").addEventListener("click", (e) => { visit.toggle(h.service); labelSpots(); });
    return { h, el, tag: el.querySelector('.spot-tag'), v: new THREE.Vector3() };
  });
  function labelSpots() {
    const L = lang(), P = "price" + L[0].toUpperCase() + L[1];
    spots.forEach(({ h, el }) => {
      el.querySelector(".spot-name").textContent = h[L];
      el.querySelector(".spot-price").textContent = h[P];
      el.querySelector(".spot-dot").setAttribute("aria-label", h[L] + ". " + h[P]);
      const add = el.querySelector("[data-add]");
      const on = visit.has(h.service);
      add.textContent = t(on ? "cta.added" : "cta.add"); add.classList.toggle("on", on);
      el.querySelector("[data-i18n]").textContent = t("cta.bookthis");
    });
  }
  labelSpots();
  document.addEventListener("lang:change", labelSpots);
  document.addEventListener("click", (e) => { if (!e.target.closest(".spot")) spots.forEach((s) => s.el.classList.remove("open")); });

  // where each tag sits once the assembly is apart [landscape, portrait]
  const EX_SIDE = [
    { tire: "up", brake: "up", oil: "left", under: "down" },
    { tire: "right", brake: "right", oil: "right", under: "right" },
  ];

  /* ---------- sizing ---------- */
  let W = 1, H = 1, portrait = false;
  function resize() {
    W = pin.clientWidth; H = pin.clientHeight; portrait = W / H < 0.85;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    pin.classList.toggle("is-portrait", portrait);
  }
  new ResizeObserver(resize).observe(pin); resize();

  /* ---------- input ---------- */
  let userYaw = 0, vel = 0, dragging = false, px = 0, py = 0, downX = 0, downY = 0, armed = false;
  let mx = 0.5, my = 0.5;
  pin.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, .spot-tag")) return;
    armed = true; downX = px = e.clientX; downY = py = e.clientY;
  });
  addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth; my = e.clientY / innerHeight;
    if (!armed) return;
    if (!dragging) {
      const dx = Math.abs(e.clientX - downX), dy = Math.abs(e.clientY - downY);
      if (dx > 6 && dx > dy) { dragging = true; pin.classList.add("dragging"); }
      else if (dy > 10) { armed = false; return; }
    }
    if (dragging) { const d = (e.clientX - px) * 0.009; userYaw += d; vel = d; px = e.clientX; }
  }, { passive: true });
  const end = () => { armed = false; dragging = false; pin.classList.remove("dragging"); };
  addEventListener("pointerup", end); addEventListener("pointercancel", end);

  /* ---------- scroll progress ---------- */
  let target = 0, p = 0;
  function readScroll() {
    const r = section.getBoundingClientRect();
    target = clamp(-r.top / Math.max(1, r.height - innerHeight));
  }
  addEventListener("scroll", readScroll, { passive: true }); readScroll();

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && started && !running) requestAnimationFrame(frame); }).observe(section);
  let started = false;

  /* ---------- frame ---------- */
  const lookAt = new THREE.Vector3(), camDir = new THREE.Vector3(1, 0.3, 1).normalize();
  const tmp = new THREE.Vector3();
  let t0 = null, last = 0, sx = 0.5, sy = 0.5, running = false;

  function frame(now) {
    if (!visible) { running = false; return; }
    running = true;
    if (t0 === null) { t0 = now; last = now; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const time = (now - t0) / 1000;
    const intro = reduce ? 1 : easeOut(clamp(time / 2.6));
    p = lerp(p, target, 1 - Math.pow(0.0015, dt));
    if (Math.abs(p - target) < 0.0004) p = target;
    const e = smooth(0.24, 0.72, p);
    const mode = portrait ? 1 : 0;

    // parts
    for (const k in OFF) {
      const lag = k === "wheel" ? 0 : k === "brake" ? 0.08 : 0.16;
      const ek = smooth(lag, 0.84 + lag, e);
      parts[k].position.copy(base[k]).addScaledVector(OFF[k][mode], ek);
    }
    parts.wheelSpin.rotation.x = (1 - intro) * 7.5 + e * 0.6;
    shadow.material.opacity = (1 - e) * intro;

    // rig yaw: entrance swing, idle drift, pointer, drag
    if (!dragging) { userYaw += vel; vel *= Math.pow(0.02, dt); }
    userYaw = lerp(userYaw, 0, e * (1 - Math.pow(0.01, dt)));
    sx = lerp(sx, mx, 1 - Math.pow(0.02, dt)); sy = lerp(sy, my, 1 - Math.pow(0.02, dt));
    const idle = reduce ? 0 : Math.sin(time * 0.35) * 0.07 * (1 - e);
    rig.rotation.y = (1 - intro) * -1.15 + idle + (sx - 0.5) * 0.16 + userYaw + e * (portrait ? 0.1 : 0.3);
    rig.rotation.x = (sy - 0.5) * 0.05;

    // lights come up with the entrance
    back.intensity = 16 * intro; kick.intensity = 5 * intro;

    // camera
    const dBase = 3.25 * Math.max(portrait ? 1.22 : 1, 0.8 / camera.aspect);
    const dEx = portrait ? Math.max(dBase, 5.9) : dBase * 1.22;
    const dist = lerp(dBase, dEx, e) * lerp(0.5, 1, intro);
    lookAt.set(lerp(-0.26, portrait ? -0.1 : -0.2, e), lerp(0.08, portrait ? 0.2 : 0.1, e), 0);
    camera.position.copy(lookAt).addScaledVector(camDir, dist);
    camera.position.y += (sy - 0.5) * -0.12;
    camera.lookAt(lookAt);
    const ox = portrait ? 0 : lerp(-0.19, 0.04, e) * W;
    const oy = portrait ? lerp(camera.aspect > 0.6 ? 0.17 : 0.25, -0.04, e) * H : lerp(-0.02, -0.07, e) * H;
    camera.setViewOffset(W, H, ox, oy, W, H);
    camera.updateProjectionMatrix();

    renderer.render(scene, camera);

    // hotspots follow their parts
    const showAll = e > 0.86;
    pin.classList.toggle("show-tags", showAll);
    spots.forEach((s, i) => {
      const a = anchors[s.h.id];
      s.v.copy(a.at); a.group.localToWorld(s.v); s.v.project(camera);
      const x = (s.v.x * 0.5 + 0.5) * W, y = (-s.v.y * 0.5 + 0.5) * H;
      s.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      const side = showAll ? EX_SIDE[mode][s.h.id] : (x > W * 0.56 ? "left" : "right");
      if (s.side !== side) { s.el.classList.remove("left", "right", "up", "down"); s.el.classList.add(side); s.side = side; }
      const room = Math.round(side === "left" ? x - 34 : side === "right" ? W - x - 34 : Math.min(x, W - x) * 2 - 16);
      if (s.room !== room) { s.tag.style.maxWidth = Math.max(120, Math.min(250, room)) + "px"; s.room = room; }
      s.el.classList.toggle("on", time > 2.2 + i * 0.14 || reduce);
    });

    // copy layers
    pin.style.setProperty("--arrive", (1 - smooth(0.05, 0.22, p)).toFixed(3));
    pin.style.setProperty("--inspect", smooth(0.6, 0.78, p).toFixed(3));
    pin.classList.toggle("arrival-off", p > 0.22);
    pin.classList.toggle("inspect-on", p > 0.6);

    requestAnimationFrame(frame);
  }

  // first paint, then hand over
  renderer.compile(scene, camera);
  requestAnimationFrame((now) => { started = true; visible = true; frame(now); onReady && onReady(); });
  return { get progress() { return p; } };
}
