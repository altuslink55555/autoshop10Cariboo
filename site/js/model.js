// The hero assembly: a real three.js model of one wheel corner.
// Tire + rim, brake disc + caliper, oil cap + filter, undercarriage.
// Axle runs along X. +X is the outer face of the wheel.
import * as THREE from "three";

const AMBER = 0xd9823b;

function lathe(pts, seg = 96) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  g.rotateZ(-Math.PI / 2); // lathe axis Y -> world X
  return g;
}

function cylX(r, len, seg = 48, r2 = r) {
  const g = new THREE.CylinderGeometry(r2, r, len, seg);
  g.rotateZ(-Math.PI / 2);
  return g;
}

function bar(a, b, r, mat, seg = 16) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return m;
}

class Helix extends THREE.Curve {
  constructor(a, b, radius, turns) { super(); this.a = a; this.b = b; this.radius = radius; this.turns = turns;
    this.dir = b.clone().sub(a).normalize();
    this.u = new THREE.Vector3(0, 0, 1);
    this.v = new THREE.Vector3().crossVectors(this.dir, this.u).normalize();
  }
  getPoint(t, target = new THREE.Vector3()) {
    const ang = t * this.turns * Math.PI * 2;
    return target.copy(this.a).lerp(this.b, t)
      .addScaledVector(this.u, Math.cos(ang) * this.radius)
      .addScaledVector(this.v, Math.sin(ang) * this.radius);
  }
}

export function buildAssembly() {
  const mat = {
    rubber: new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.86, metalness: 0.0 }),
    tread: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.92, metalness: 0.0 }),
    rim: new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.28, metalness: 1.0, side: THREE.DoubleSide }),
    rimFace: new THREE.MeshStandardMaterial({ color: 0x8c8c88, roughness: 0.22, metalness: 1.0 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xa6a6a2, roughness: 0.32, metalness: 1.0 }),
    cast: new THREE.MeshStandardMaterial({ color: 0x2b2b2a, roughness: 0.62, metalness: 0.85 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.7, metalness: 0.6 }),
    caliper: new THREE.MeshStandardMaterial({ color: AMBER, roughness: 0.42, metalness: 0.35 }),
    amber: new THREE.MeshStandardMaterial({ color: AMBER, roughness: 0.35, metalness: 0.6, emissive: AMBER, emissiveIntensity: 0.25 }),
    boot: new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.9, metalness: 0 }),
  };

  const root = new THREE.Group();
  const wheel = new THREE.Group();   // tire + rim, spins about X
  const wheelSpin = new THREE.Group();
  wheel.add(wheelSpin);
  const brake = new THREE.Group();
  const oil = new THREE.Group();
  const under = new THREE.Group();
  root.add(under, oil, brake, wheel);

  /* ---------- tire ---------- */
  const tire = new THREE.Mesh(lathe([
    [0.224, -0.104], [0.236, -0.113], [0.262, -0.117], [0.296, -0.116], [0.317, -0.106],
    [0.327, -0.09], [0.33, -0.07], [0.33, 0.07], [0.327, 0.09], [0.317, 0.106],
    [0.296, 0.116], [0.262, 0.117], [0.236, 0.113], [0.224, 0.104],
  ], 128), mat.rubber);
  wheelSpin.add(tire);

  // tread blocks
  const rows = [-0.072, -0.036, 0, 0.036, 0.072], per = 72;
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.028, 0.009, 0.021), mat.tread, rows.length * per);
  const m4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), skew = new THREE.Matrix4();
  let n = 0;
  rows.forEach((x, ri) => {
    for (let i = 0; i < per; i++) {
      const a = ((i + (ri % 2) * 0.5) / per) * Math.PI * 2;
      rot.makeRotationX(a);
      skew.makeRotationY((ri < 2 ? 1 : ri > 2 ? -1 : 0) * 0.32);
      m4.multiplyMatrices(rot, skew);
      m4.setPosition(x, Math.cos(a) * 0.3305, Math.sin(a) * 0.3305);
      blocks.setMatrixAt(n++, m4);
    }
  });
  wheelSpin.add(blocks);

  // sidewall ridge rings
  for (const r of [0.252, 0.3]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0022, 8, 128), mat.tread);
    ring.rotation.y = Math.PI / 2; ring.position.x = r > 0.28 ? 0.1165 : 0.1168;
    wheelSpin.add(ring);
  }

  /* ---------- rim ---------- */
  wheelSpin.add(new THREE.Mesh(lathe([
    [0.222, -0.106], [0.232, -0.1], [0.218, -0.086], [0.204, -0.05], [0.204, 0.066],
    [0.214, 0.09], [0.232, 0.1], [0.222, 0.106],
  ], 96), mat.rim));
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.2215, 0.0075, 14, 128), mat.rimFace);
  lip.rotation.y = Math.PI / 2; lip.position.x = 0.1;
  wheelSpin.add(lip);

  // five twin spokes
  const spokeGeo = new THREE.BoxGeometry(0.02, 0.168, 0.022);
  const sp = spokeGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    if (sp.getY(i) < 0) { sp.setZ(i, sp.getZ(i) * 1.45); sp.setX(i, sp.getX(i) - 0.012); }
    else { sp.setX(i, sp.getX(i) + 0.016); }
  }
  spokeGeo.computeVertexNormals();
  for (let k = 0; k < 5; k++) {
    for (const off of [-0.2, 0.2]) {
      const a = (k / 5) * Math.PI * 2 + off;
      const holder = new THREE.Group();
      holder.rotation.x = a;
      const s = new THREE.Mesh(spokeGeo, mat.rimFace);
      s.position.set(0.07, 0.128, 0);
      holder.add(s);
      wheelSpin.add(holder);
    }
  }
  const hub = new THREE.Mesh(cylX(0.064, 0.03, 48, 0.056), mat.rimFace);
  hub.position.x = 0.064; wheelSpin.add(hub);
  const cap = new THREE.Mesh(cylX(0.027, 0.012, 32, 0.024), mat.dark);
  cap.position.x = 0.084; wheelSpin.add(cap);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0016, 8, 48), mat.amber);
  capRing.rotation.y = Math.PI / 2; capRing.position.x = 0.0895; wheelSpin.add(capRing);
  for (let k = 0; k < 5; k++) {
    const a = ((k + 0.5) / 5) * Math.PI * 2;
    const nut = new THREE.Mesh(cylX(0.0085, 0.02, 6), mat.steel);
    nut.position.set(0.084, Math.cos(a) * 0.044, Math.sin(a) * 0.044);
    wheelSpin.add(nut);
  }

  /* ---------- brake: drilled disc + hat + caliper ---------- */
  const discShape = new THREE.Shape();
  discShape.absarc(0, 0, 0.168, 0, Math.PI * 2, false);
  const bore = new THREE.Path(); bore.absarc(0, 0, 0.082, 0, Math.PI * 2, true);
  discShape.holes.push(bore);
  for (let k = 0; k < 14; k++) {
    for (let j = 0; j < 3; j++) {
      const a = (k / 14) * Math.PI * 2 + j * 0.13;
      const r = 0.1 + j * 0.024;
      const h = new THREE.Path(); h.absarc(Math.cos(a) * r, Math.sin(a) * r, 0.0048, 0, Math.PI * 2, true);
      discShape.holes.push(h);
    }
  }
  const discGeo = new THREE.ExtrudeGeometry(discShape, { depth: 0.024, bevelEnabled: false, curveSegments: 40 });
  discGeo.translate(0, 0, -0.012); discGeo.rotateY(Math.PI / 2);
  const disc = new THREE.Mesh(discGeo, mat.steel);
  brake.add(disc);
  const hat = new THREE.Mesh(cylX(0.086, 0.05, 48, 0.08), mat.cast);
  hat.position.x = 0.022; brake.add(hat);
  const a0 = Math.PI * 0.62, a1 = Math.PI * 0.98;
  const calShape = new THREE.Shape();
  calShape.absarc(0, 0, 0.192, a0, a1, false);
  calShape.absarc(0, 0, 0.098, a1, a0, true);
  const calGeo = new THREE.ExtrudeGeometry(calShape, { depth: 0.066, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 24 });
  calGeo.translate(0, 0, -0.033); calGeo.rotateY(Math.PI / 2);
  brake.add(new THREE.Mesh(calGeo, mat.caliper));
  // caliper bolts
  for (const a of [a0 + 0.14, a1 - 0.14]) {
    const bolt = new THREE.Mesh(cylX(0.009, 0.012, 6), mat.steel);
    bolt.position.set(0.044, Math.sin(a) * 0.145, -Math.cos(a) * 0.145);
    brake.add(bolt);
  }
  brake.position.x = -0.012;

  /* ---------- undercarriage ---------- */
  const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.085), mat.cast);
  knuckle.position.set(-0.075, -0.01, 0); under.add(knuckle);
  const axle = new THREE.Mesh(cylX(0.017, 0.5, 24), mat.steel);
  axle.position.set(-0.33, 0, 0); under.add(axle);
  const bootPts = [];
  for (let i = 0; i <= 14; i++) bootPts.push([0.026 + (i % 2 ? 0.016 : 0.004) + (1 - i / 14) * 0.012, -0.055 + i * (0.11 / 14)]);
  const boot = new THREE.Mesh(lathe(bootPts, 32), mat.boot);
  boot.position.x = -0.17; under.add(boot);
  // lower control arm (A-arm) + bushings
  under.add(bar([-0.075, -0.13, 0], [-0.52, -0.15, 0.17], 0.016, mat.cast));
  under.add(bar([-0.075, -0.13, 0], [-0.52, -0.15, -0.17], 0.016, mat.cast));
  under.add(bar([-0.34, -0.142, 0.1], [-0.34, -0.142, -0.1], 0.012, mat.cast));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 14), mat.steel);
  ball.position.set(-0.075, -0.13, 0); under.add(ball);
  // tie rod
  under.add(bar([-0.07, 0.01, -0.07], [-0.5, 0.03, -0.13], 0.008, mat.steel));
  // strut + coil spring
  const sA = new THREE.Vector3(-0.09, 0.09, 0), sB = new THREE.Vector3(-0.21, 0.54, 0);
  under.add(bar(sA.toArray(), sA.clone().lerp(sB, 0.55).toArray(), 0.024, mat.dark, 24));
  under.add(bar(sA.clone().lerp(sB, 0.5).toArray(), sB.toArray(), 0.011, mat.steel));
  const spring = new THREE.Mesh(new THREE.TubeGeometry(new Helix(sA.clone().lerp(sB, 0.42), sA.clone().lerp(sB, 0.97), 0.052, 5.5), 220, 0.0075, 10), mat.cast);
  under.add(spring);
  for (const t of [0.4, 0.99]) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.008, 32), mat.dark);
    seat.position.copy(sA).lerp(sB, t);
    seat.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sB.clone().sub(sA).normalize());
    under.add(seat);
  }
  // subframe rail + floor pan section
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.065, 0.62), mat.cast);
  rail.position.set(-0.54, -0.15, 0); under.add(rail);
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.62), mat.dark);
  pan.position.set(-0.72, -0.12, 0); under.add(pan);
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.022), mat.cast);
    rib.position.set(-0.72, -0.131, i * 0.125); under.add(rib);
  }

  /* ---------- oil: valve-cover section, filler cap, filter ---------- */
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.17), mat.cast);
  oil.add(cover);
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.012), mat.dark);
    fin.position.set(0, 0.029, i * 0.03 - 0.0); if (Math.abs(i) < 2 || true) oil.add(fin);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.03, 32), mat.dark);
  neck.position.set(0.045, 0.045, 0.02); oil.add(neck);
  const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.046, 0.022, 40), mat.dark);
  oilCap.position.set(0.045, 0.07, 0.02); oil.add(oilCap);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.02, 0.012), mat.dark);
    grip.position.set(0.045 + Math.cos(a) * 0.046, 0.07, 0.02 + Math.sin(a) * 0.046);
    grip.rotation.y = -a; oil.add(grip);
  }
  const capMark = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0022, 8, 40), mat.amber);
  capMark.rotation.x = Math.PI / 2; capMark.position.set(0.045, 0.082, 0.02); oil.add(capMark);
  const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.1, 40), mat.rimFace);
  filter.position.set(-0.06, -0.075, 0.03); oil.add(filter);
  const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.0445, 0.04, 0.028, 12), mat.dark);
  flute.position.set(-0.06, -0.135, 0.03); oil.add(flute);
  oil.position.set(-0.47, 0.2, 0.24);

  // contact shadow under the tire
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.85)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(-0.2, -0.345, 0);
  root.add(shadow);

  // anchor points for hotspots, in each part's local space
  const anchors = {
    tire: { group: wheel, at: new THREE.Vector3(0.1, 0.25, 0.2) },
    brake: { group: brake, at: new THREE.Vector3(0.03, 0.09, 0.135) },
    oil: { group: oil, at: new THREE.Vector3(0.045, 0.085, 0.02) },
    under: { group: under, at: new THREE.Vector3(-0.36, -0.14, 0.1) },
  };

  return { root, parts: { wheel, wheelSpin, brake, oil, under }, anchors, shadow };
}
