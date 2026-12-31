// Original educational props in metres. Not fabrication or clinical specifications.
export function buildAtlasEquipment(id, sheet, bodyBox, entry, C, bodyModel) {
  const { Group, Mesh, Geometry, Attribute, Box, Material, Vector, Box3 } = C;
  const g = new Group();
  g.name = 'atlas-context-equipment';
  const matte = new Material({ color: 0x426168, roughness: 0.72, metalness: 0.15 });
  const frame = new Material({ color: 0x738a8d, roughness: 0.42, metalness: 0.5 });
  const cushion = new Material({ color: 0x263e43, roughness: 0.94 });
  const rubber = new Material({ color: 0x1d292d, roughness: 0.96 });
  const accent = new Material({ color: 0x87b9b6, roughness: 0.5, metalness: 0.25 });
  const screen = new Material({
    color: 0x213c49,
    roughness: 0.4,
    emissive: 0x163c43,
    emissiveIntensity: 0.3,
  });
  const warning = new Material({ color: 0xb78948, roughness: 0.7 });
  const v = (a) => new Vector(...a);
  function mesh(geo, mat, name, p = [0, 0, 0]) {
    const m = new Mesh(geo, mat);
    m.name = name;
    m.position.set(...p);
    g.add(m);
    return m;
  }
  function box(name, x, y, z, w, h, d, m = matte) {
    return mesh(new Box(w, h, d), m, name, [x, y, z]);
  }
  function geom(vertices, indices) {
    const a = new Geometry();
    a.setAttribute('position', new Attribute(new Float32Array(vertices), 3));
    a.setIndex(indices);
    a.computeVertexNormals();
    return a;
  }
  function tube(name, A, B, r, m = frame, segments = 16) {
    const a = v(A),
      b = v(B),
      length = a.distanceTo(b);
    if (length < 0.0001) return;
    const p = [],
      idx = [];
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < segments; i++) {
        let t = (2 * Math.PI * i) / segments;
        p.push(r * Math.cos(t), (j - 0.5) * length, r * Math.sin(t));
      }
    for (let i = 0; i < segments; i++) {
      let k = (i + 1) % segments;
      idx.push(i, i + segments, k, k, i + segments, k + segments);
    }
    p.push(0, -length / 2, 0, 0, length / 2, 0);
    for (let i = 0; i < segments; i++) {
      let k = (i + 1) % segments;
      idx.push(segments * 2, i, k, segments * 2 + 1, k + segments, i + segments);
    }
    const o = mesh(geom(p, idx), m, name);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new Vector(0, 1, 0), b.sub(a).normalize());
    return o;
  }
  function ring(name, x, y, z, R, r, m = frame, N = 48, M = 10) {
    let p = [],
      idx = [];
    for (let i = 0; i < N; i++) {
      const a = (i * 2 * Math.PI) / N;
      for (let j = 0; j < M; j++) {
        const b = (j * 2 * Math.PI) / M;
        p.push(
          x + r * Math.sin(b),
          y + (R + r * Math.cos(b)) * Math.cos(a),
          z + (R + r * Math.cos(b)) * Math.sin(a),
        );
      }
    }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        let a = i * M + j,
          b = ((i + 1) % N) * M + j,
          c = ((i + 1) % N) * M + ((j + 1) % M),
          d = i * M + ((j + 1) % M);
        idx.push(a, b, d, b, c, d);
      }
    return mesh(geom(p, idx), m, name);
  }
  function wheel(name, x, y, z, r, thick = 0.025, spokes = false) {
    if (spokes) {
      ring(name + ' tire', x, y, z, r - thick / 2, thick / 2, rubber);
      ring(name + ' rim', x, y, z, r - thick - 0.006, 0.008, frame);
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI) / 10;
        tube(
          name + ' spoke',
          [x, y, z],
          [x, y + (r - thick - 0.012) * Math.cos(a), z + (r - thick - 0.012) * Math.sin(a)],
          0.0024,
          frame,
          8,
        );
      }
    } else tube(name, [x - thick / 2, y, z], [x + thick / 2, y, z], r, rubber, 28);
    tube(name + ' hub', [x - 0.027, y, z], [x + 0.027, y, z], spokes ? 0.028 : 0.022, accent);
  }
  const floor = bodyBox.min.y,
    points = entry.points || {};
  const surface = [];
  bodyModel?.traverse((o) => {
    if (o.isMesh) {
      const a = o.geometry.getAttribute('position');
      for (let i = 0; i < a.count; i++) {
        const p = new Vector().fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
        surface.push(p);
      }
    }
  });
  // Fit contact surfaces to the actual posed mesh, never to the camera or a generic image.
  function minSurface(test, fallback) {
    let y = Infinity;
    for (const p of surface) if (test(p)) y = Math.min(y, p.y);
    return Number.isFinite(y) ? y : fallback;
  }

  // Pose landmarks may precede the translation that puts the feet on the floor.
  const shift = points.floor
    ? bodyBox.min.y - points.floor[1]
    : points.headTop
      ? bodyBox.max.y - points.headTop[1]
      : 0;
  const seat = points['hip.R'] ? points['hip.R'][1] + shift - 0.101 : floor + 0.45;
  const wrist = points['wrist.R'] ? points['wrist.R'][1] + shift : floor + 1.12;
  // Select only the underside of the pelvis and proximal thighs. A resting
  // hand beside the chair or a calf near the front edge can be lower.
  function seatContact(y, z, dir) {
    return minSurface(
      (p) =>
        Math.abs(p.x) < 0.156 &&
        Math.abs(p.y - y) < 0.082 &&
        (p.z - z) * dir >= -0.195 &&
        (p.z - z) * dir <= 0.095,
      y,
    );
  }
  function armrest(s, x, seatY, back, front, padHeight) {
    const elbow = points[s < 0 ? 'elbow.R' : 'elbow.L'];
    const y = elbow ? elbow[1] + shift : seatY + 0.25;
    const top = minSurface(
      (p) => Math.abs(p.x - x) < 0.028 && p.z > back && p.z < front && Math.abs(p.y - y) < 0.095,
      y - 0.03,
    );
    tube('Arm support', [x, seatY - 0.03, back + 0.014], [x, top - padHeight / 2, back + 0.014], 0.013);
    box('Arm pad', x, top - padHeight / 2, (back + front) / 2, 0.056, padHeight, front - back, cushion);
  }
  function chair(y = seat, z = 0.11, dir = 1, arms = false) {
    const at = (a) => z + dir * a;
    if (id !== '06') y = seatContact(y, z, dir);
    box('Seat cushion', 0, y - 0.025, z, 0.47, 0.05, 0.43, cushion);
    box('Seat pan', 0, y - 0.059, z, 0.46, 0.022, 0.42, frame);
    for (let x of [-0.205, 0.205]) {
      tube('Front leg', [x, y - 0.068, at(0.18)], [x * 1.08, floor + 0.0014, at(0.2)], 0.019);
      tube(
        'Back leg and upright',
        [x, y + 0.37, at(-0.205)],
        [x * 1.08, floor + 0.0006, at(-0.22)],
        0.019,
      );
      tube('Side rail', [x, y - 0.065, at(-0.2)], [x, y - 0.065, at(0.18)], 0.012);
    }
    box('Back support', 0, y + 0.275, at(-0.22), 0.46, 0.22, 0.038, cushion);
    if (arms)
      for (const s of [-1, 1]) {
        if (id === '06') {
          const x = s * 0.243;
          tube('Arm support', [x, y, at(-0.13)], [x, y + 0.18, at(-0.13)], 0.014);
          box('Arm pad', x, y + 0.18, at(-0.015), 0.052, 0.035, 0.28, cushion);
        } else armrest(s, s * 0.232, y, at(-0.155), at(0.125), 0.035);
      }
  }
  function desk(y, z = 0.62, w = 0.98, d = 0.6, transparent = false) {
    // The worktop follows the lowest part of either hand over the desk.
    // Ignore the legs and the hand at the side in the standing reach pose.
    const lower = ['14', '14-reach'].includes(id) ? floor + 0.88 : seat + 0.22;
    y = minSurface((p) => Math.abs(p.z - z) <= d / 2 && Math.abs(p.x) < w / 2 && p.y > lower, y);
    const topMat = transparent
      ? new Material({
          color: 0x426168,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
          roughness: 0.8,
        })
      : matte;
    box('Work top', 0, y - 0.019, z, w, 0.038, d, topMat);
    for (const x of [-w / 2 + 0.065, w / 2 - 0.065])
      for (const q of [-d / 2 + 0.06, d / 2 - 0.06])
        box('Desk leg', x, (floor + y - 0.038) / 2, z + q, 0.048, y - 0.038 - floor, 0.048, frame);
    return y;
  }
  function monitor(x, y, z) {
    box('Display case', x, y + 0.2, z, 0.54, 0.32, 0.045, frame);
    box('Display surface', x, y + 0.2, z - 0.025, 0.51, 0.288, 0.007, screen);
    box('Display support', x, y + 0.065, z + 0.027, 0.045, 0.13, 0.04, frame);
    box('Display base', x, y + 0.009, z, 0.24, 0.018, 0.15, matte);
  }
  function wheelchair() {
    const y = seatContact(seat, 0.105, 1),
      ground = floor - 0.103,
      axleY = ground + 0.305,
      axZ = 0.012;
    box('Seat cushion', 0, y - 0.024, 0.105, 0.46, 0.048, 0.42, cushion);
    box('Seat sling', 0, y - 0.058, 0.105, 0.46, 0.024, 0.42, frame);
    box('Back upholstery', 0, y + 0.185, -0.114, 0.43, 0.36, 0.038, cushion);
    for (const s of [-1, 1]) {
      const x = s * 0.242,
        wx = s * 0.29;
      tube('Seat rail', [x, y - 0.057, -0.115], [x, y - 0.057, 0.31], 0.016);
      tube('Back cane', [x, y - 0.055, -0.13], [x, y + 0.39, -0.13], 0.015);
      tube('Push handle', [x, y + 0.39, -0.13], [x, y + 0.39, -0.24], 0.018, rubber);
      tube('Frame upright', [x, y - 0.057, -0.1], [x, axleY, -0.055], 0.017);
      tube('Lower frame', [x, axleY, -0.055], [x, ground + 0.125, 0.35], 0.017);
      tube('Caster mount', [x, y - 0.057, 0.29], [x, ground + 0.125, 0.35], 0.016);
      tube('Leg rest hanger', [s * 0.242, y - 0.07, 0.29], [s * 0.242, floor - 0.026, 0.455], 0.014);
      box('Footplate', s * 0.14, floor - 0.011, 0.512, 0.205, 0.022, 0.26, cushion);
      tube(
        'Footplate support',
        [s * 0.242, floor - 0.026, 0.455],
        [s * 0.14, floor - 0.026, 0.52],
        0.011,
      );
      armrest(s, x, y, -0.085, 0.215, 0.036);
      wheel('Rear wheel', wx, axleY, axZ, 0.305, 0.026, true);
      ring('Handrim', s * 0.327, axleY, axZ, 0.266, 0.009, accent);
      for (let a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI])
        tube(
          'Handrim mount',
          [wx, axleY + 0.266 * Math.cos(a), axZ + 0.266 * Math.sin(a)],
          [s * 0.327, axleY + 0.266 * Math.cos(a), axZ + 0.266 * Math.sin(a)],
          0.006,
          frame,
        );
      let cy = ground + 0.063;
      wheel('Front caster', s * 0.225, cy, 0.365, 0.063, 0.029);
      for (let xx of [s * 0.225 - 0.025, s * 0.225 + 0.025])
        tube('Caster fork', [xx, cy, 0.365], [s * 0.225, cy + 0.102, 0.365], 0.009, frame);
    }
    tube('Cross brace', [-0.24, y - 0.07, 0.16], [0.24, axleY, 0.16], 0.013);
    tube('Cross brace', [0.24, y - 0.07, 0.16], [-0.24, axleY, 0.16], 0.013);
  }
  function pushcart() {
    const z = (points['wrist.R']?.[2] ?? 0.43) + 0.089,
      radius = 0.02;
    // Fit a horizontal cylinder under both palms. For each vertex above its
    // footprint the circular cross-section gives an upper bound on its axis.
    let h = Infinity;
    for (const p of surface) {
      const dz = p.z - z;
      if (Math.abs(dz) < radius && Math.abs(p.x) < 0.264 && p.y > wrist - 0.12)
        h = Math.min(h, p.y - Math.sqrt(radius * radius - dz * dz));
    }
    if (!Number.isFinite(h)) h = wrist - 0.045;
    const center = z + 0.48;
    for (const q of [floor + 0.2, floor + 0.84]) box('Tray', 0, q, center, 0.52, 0.035, 0.69, matte);
    for (const x of [-0.225, 0.225])
      for (const end of [center - 0.3, center + 0.3]) {
        tube('Upright', [x, floor + 0.125, end], [x, floor + 0.84, end], 0.019);
        wheel('Cart caster', x, floor + 0.065, end, 0.065, 0.035);
      }
    for (const x of [-0.245, 0.245])
      tube('Push-handle upright', [x, floor + 0.84, center - 0.3], [x, h, z], 0.017);
    tube('Power grip', [-0.264, h, z], [0.264, h, z], radius, accent);
  }
  function reachGrip() {
    // The reaching hand is upright, with the thumb opposite the fingers.
    const z = (points['wrist.R']?.[2] ?? 0.525) + 0.071,
      radius = 0.016;
    let x = -Infinity;
    for (const p of surface) {
      const dz = p.z - z;
      if (Math.abs(dz) < radius && p.x < 0 && Math.abs(p.y - wrist) < 0.078)
        x = Math.max(x, p.x + Math.sqrt(radius * radius - dz * dz));
    }
    if (!Number.isFinite(x)) x = -0.16;
    tube('Power grip', [x, wrist - 0.078, z], [x, wrist + 0.078, z], radius, accent);
  }
  function doorway() {
    const width = 0.915,
      height = 2.04,
      z = 0.22;
    for (let x of [-width / 2 - 0.035, width / 2 + 0.035])
      box('Door jamb', x, floor + height / 2, z, 0.07, height, 0.125, frame);
    box('Door head', 0, floor + height + 0.035, z, width + 0.14, 0.07, 0.125, frame);
    box('Threshold reference', 0, floor - 0.008, z, width, 0.016, 0.125, matte);
  }
  function queue() {
    // seated operator faces negative z
    chair(floor + 0.423, 0.61, -1);
    const y = minSurface(
      (p) => p.z > 0.055 && p.z < 0.415 && Math.abs(p.x) < 0.56 && p.y > floor + 0.64,
      floor + 0.72,
    );
    box('Service counter top', 0, y - 0.026, 0.235, 1.12, 0.052, 0.36, matte);
    for (const x of [-0.5, 0.5])
      box('Counter side', x, (floor + y - 0.052) / 2, 0.235, 0.07, y - floor - 0.052, 0.36, frame);
    for (let x of [-0.46, 0.46])
      for (let z of [-0.49, -1.05, -1.61]) {
        tube('Queue stanchion', [x, floor + 0.02, z], [x, floor + 0.94, z], 0.018, frame);
        tube('Base', [x, floor + 0.012, z], [x, floor + 0.025, z], 0.11, rubber);
      }
    for (let x of [-0.46, 0.46])
      tube('Queue belt', [x, floor + 0.88, -0.49], [x, floor + 0.88, -1.61], 0.012, accent);
  }

  // Distinct educational props for the new topical sheets, using the true posed
  // body box to avoid intersections. These props are schematic, not a new source
  // of anthropometric dimensions.
  const pg = entry.paneroGuide ?? 0;
  const beside = bodyBox.max.x + 0.18;
  function isolatedBlock(name, w, h, d, z = 0.1, x0 = beside) {
    box(name, x0 + w / 2, floor + h / 2, z, w, h, d, matte);
  }
  function bed(h = 0.45, drawer = false) {
    const w = 0.95,
      d = 1.95,
      x = beside + w / 2,
      z = 0.45;
    box('Bed frame', x, floor + h - 0.085, z, w, 0.07, d, frame);
    box('Mattress', x, floor + h - 0.025, z, w - 0.035, 0.07, d - 0.035, cushion);
    box('Headboard', x, floor + h + 0.2, z + d / 2 - 0.02, w, 0.48, 0.038, matte);
    for (let xx of [x - w / 2 + 0.07, x + w / 2 - 0.07])
      for (let zz of [z - d / 2 + 0.09, z + d / 2 - 0.09])
        box('Bed leg', xx, (floor + floor + h - 0.12) / 2, zz, 0.05, h - 0.12, 0.05, frame);
    if (drawer)
      box('Partly open under-bed drawer', beside - 0.035, floor + 0.13, z, 0.2, 0.18, 0.6, accent);
  }
  if (sheet === '11B') {
    bed(pg === 2 ? 0.61 : 0.406, pg === 0);
  } else if (sheet === '12A' || sheet === '12B') {
    if (['05', '15', '16'].includes(id)) {
      chair();
      desk(Math.min(wrist - 0.028, floor + 0.75), 0.65, 0.96, 0.58);
    } else {
      if (id === '04') chair();
      isolatedBlock('Dining table study', 0.8, 0.74, 0.8, 0.5);
    }
  } else if (sheet === '13A' || sheet === '13B') {
    if (id === '21' || id === '04') chair();
    if (sheet === '13B' && pg === 0) {
      const aisle = 1.219,
        w = 0.6;
      for (const sg of [-1, 1]) {
        let x = sg * (aisle / 2 + w / 2);
        box('Base cabinet', x, floor + 0.435, 0.15, w, 0.87, 1.25, matte);
        box('Worktop', x, floor + 0.894, 0.15, w + 0.025, 0.04, 1.28, frame);
      }
    } else {
      const h = sheet === '13A' && pg === 1 ? 0.813 : 0.914;
      if (id === '15') {
        chair();
        desk(Math.min(wrist - 0.015, floor + h), 0.76, 1, 0.61);
      } else {
        isolatedBlock(
          pg === 2 && sheet === '13B' ? 'Basin cabinet' : 'Counter cabinet',
          0.6,
          h - 0.035,
          0.76,
          0.42,
        );
        box('Countertop', beside + 0.3, floor + h - 0.017, 0.42, 0.63, 0.034, 0.8, frame);
        if (sheet === '13B' && pg === 1)
          box('Open appliance front', beside + 0.28, floor + 0.11, -0.04, 0.52, 0.04, 0.3, accent);
        if (sheet === '13B' && pg === 2)
          box('Basin reference', beside + 0.3, floor + h + 0.025, 0.42, 0.47, 0.05, 0.32, cushion);
      }
    }
  } else if (sheet === '14A' || sheet === '14B') {
    if (id === '08') pushcart();
    else if (id === '17') queue();
    else if (sheet === '14B' && pg === 2) bed(0.61, false);
    else if (sheet === '14B' && pg === 4) {
      isolatedBlock('Equipment reference', 0.5, 0.73, 0.55, 0.48);
    } else {
      if (['04', '05', '15'].includes(id)) chair();
      if (id === '05' || id === '15') desk(wrist - 0.035, 0.65, 0.8, 0.58);
      isolatedBlock('Service counter', 0.62, 0.9, 0.96, 0.38);
      box('Counter top', beside + 0.31, floor + 0.91, 0.38, 0.66, 0.035, 1.0, frame);
    }
  } else if (sheet === '15A') {
    chair();
    const y = desk(Math.min(wrist - 0.035, floor + 0.74), 0.73, 0.99, 0.65);
    monitor(0, y, 0.97);
  } else if (sheet === '15B') {
    chair(seat, 0.11, 1, id === '05');
    box('Viewing screen', 0, floor + 1.3, 2.05, 1.35, 0.76, 0.045, screen);
    for (const xx of [-0.7, 0.7])
      box('Screen support', xx, floor + 0.65, 2.06, 0.045, 1.3, 0.045, frame);
  } else
    switch (id) {
      case '04':
        chair();
        break;
      case '05':
        chair();
        desk(Math.min(wrist - 0.028, floor + 0.75), 0.65, 0.96, 0.58);
        break;
      case '06':
        chair(floor + 0.45, -0.145, 1, true);
        break;
      case '07':
        wheelchair();
        break;
      case '08':
        pushcart();
        break;
      case '09': {
        box('Machine base', 0, -0.106, 0.18, 0.19, 0.09, 0.16, matte);
        box('Hinge block', 0, -0.06, 0.185, 0.16, 0.07, 0.08, frame);
        tube('Hinge pin', [-0.095, -0.025, 0.185], [0.095, -0.025, 0.185], 0.018, accent);
        let b = box('Moving cover', 0, 0.038, 0.257, 0.16, 0.023, 0.2, frame);
        b.rotation.x = -0.69;
        break;
      }
      case '10': {
        const cy = -0.077,
          cz = 0.012;
        tube('Control handle', [-0.066, cy, cz], [0.066, cy, cz], 0.02, accent);
        tube('Single control stem', [0, cy - 0.02, cz], [0, -0.146, cz], 0.009, frame);
        box('Control base', 0, -0.155, cz, 0.15, 0.018, 0.105, matte);
        break;
      }
      case '10-foot': {
        const y = floor - 0.018;
        box('Pedal mounting plate', 0, y - 0.028, 0.02, 0.14, 0.02, 0.27, matte);
        box('Pedal', 0, y + 0.006, 0.04, 0.1, 0.018, 0.22, accent);
        tube('Pedal hinge', [-0.06, y - 0.013, -0.058], [0.06, y - 0.013, -0.058], 0.01, frame);
        break;
      }
      case '11':
        monitor(0, -0.24, 0.63);
        break;
      case '14':
        desk(Math.min(wrist - 0.05, floor + 1.1), 0.63, 1.0, 0.6);
        break;
      case '14-reach':
        desk(floor + 1.03, 0.59, 0.95, 0.58);
        break;
      case '15':
        chair();
        desk(Math.min(wrist - 0.035, floor + 0.76), 0.65, 1.05, 0.6);
        break;
      case '16':
        chair();
        desk(Math.min(wrist - 0.035, floor + 0.9), 0.68, 1.12, 0.69, true);
        break;
      case '17':
        queue();
        break;
      case '18':
      case '18-reach':
        doorway();
        break;
      case '19':
        if (sheet !== '09B') {
          chair();
          desk(wrist - 0.035, 0.65, 1.05, 0.6);
        }
        break;
      case '21':
        chair();
        break;
      case '22':
      case '23':
        chair();
        if (id === '23') reachGrip();
        break;
      case '28':
        {
          const top =
            minSurface(
              (p) => p.x > -0.34 && p.x < -0.08 && p.z > 0.425 && p.z < 0.6 && p.y > floor + 0.8,
              wrist - 0.03,
            ) - 0.018;
          box('Hot surface', -0.205, top - 0.06, 0.51, 0.24, 0.12, 0.17, warning);
          for (let z of [0.47, 0.51, 0.55])
            box('Surface relief', -0.205, top + 0.004, z, 0.18, 0.008, 0.009, frame);
        }
        break;
      case '29':
        box('Electrical enclosure', -0.205, wrist - 0.04, 0.64, 0.23, 0.22, 0.12, matte);
        box('Insulated control panel', -0.205, wrist - 0.04, 0.575, 0.19, 0.17, 0.014, cushion);
        tube(
          'Isolated control knob',
          [-0.205, wrist - 0.02, 0.554],
          [-0.205, wrist - 0.02, 0.575],
          0.019,
          warning,
        );
        break;
    }
  // Use no extra props for body-only anthropometry and detailed head/hand/foot measurement, or the dedicated light laboratory.
  if (!g.children.length) {
    for (let m of [matte, frame, cushion, rubber, accent, screen, warning]) m.dispose();
    return null;
  }
  g.updateMatrixWorld(true);
  // Optional geometry QA: detect body surface vertices entering equipment, excluding the 2 mm contact tolerance.
  if (new URLSearchParams(location.search).has('qa')) {
    const hits = [];
    for (const o of g.children) {
      o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox;
      const wb = new Box3().setFromObject(o, true);
      const inv = o.matrixWorld.clone().invert();
      let count = 0;
      for (const p of surface) {
        if (!wb.containsPoint(p)) continue;
        const q = p.clone().applyMatrix4(inv);
        if (
          q.x > b.min.x + 0.002 &&
          q.x < b.max.x - 0.002 &&
          q.y > b.min.y + 0.002 &&
          q.y < b.max.y - 0.002 &&
          q.z > b.min.z + 0.002 &&
          q.z < b.max.z - 0.002
        ) {
          if (
            o.geometry.type === 'BoxGeometry' ||
            (o.geometry.index &&
              o.geometry.getAttribute('position').count <= 58 &&
              Math.hypot(q.x, q.z) < b.max.x - 0.002)
          )
            count++;
        }
      }
      if (count) hits.push([o.name, count]);
    }
    window.atlasEquipmentQA = { id, hits };
  }
  return g;
}
