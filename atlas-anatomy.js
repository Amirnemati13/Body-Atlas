// Non-destructive corrective rig for the atlas. All measurements below are metres.
// The GLBs are baked meshes, with an identical vertex order on every full body.
// Bind weights in the original T pose, even for poses where a hand touches a leg.
// Never choose a limb by a cutting plane through the posed mesh.
const ease = (lo, hi, x) => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};
const bell = (x, at, radius) => Math.exp(-(((x - at) / radius) ** 2));
const radians = Math.PI / 180;
let rest;
export function bindAtlasSkin(reference) {
  rest = reference;
}

// A single-axis joint with a partial influence uses a partial rotation. Blending
// two positions instead would pinch the inside of the elbow at high angles.
export function jointTurn(point, pivot, axis, angle) {
  const i = axis === 'x' ? 1 : axis === 'y' ? 2 : 0,
    j = (i + 1) % 3;
  const a = point[i] - pivot[i],
    b = point[j] - pivot[j];
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const out = point.slice();
  out[i] = pivot[i] + c * a - s * b;
  out[j] = pivot[j] + s * a + c * b;
  return out;
}

// Blend two *rotated* poses in the frame of the upper arm, not two straight
// lines in world space. This keeps the elbow on an arc while the inner
// deltoid and clavicle meet the torso smoothly at both ends of the sweep.
export function abductShoulder(point, index, points, degrees) {
  const j = index * 4;
  const u = rest[j],
    v = rest[j + 1],
    side = u > 0 ? 1 : -1;
  const blend = ease(0.065, 0.157, Math.abs(u)) * ease(1.145, 1.32, v);
  if (!blend || !degrees) return point;
  const pivot = points[side > 0 ? 'shoulder.L' : 'shoulder.R'];
  const target = [u, v, rest[j + 2]];
  const t = degrees / 90;
  const rotation = side * radians * ease(0.146, 0.295, Math.abs(u));
  const from = jointTurn(point, pivot, 'z', degrees * rotation);
  const to = jointTurn(target, [side * 0.182, 1.364, 0.018], 'z', (degrees - 90) * rotation);
  return point.map((n, k) => n + blend * (from[k] * (1 - t) + to[k] * t - n));
}

// Each source already contains the task-specific gross motion. Correctives add
// shoulder descent, spinal balance, resting elbow flexion and forearm rotation.
//                          shoulder   chest lean   elbow   pronation   head
const adjustments = {
  '01': [0.019, 0.004, 8, -17, 0],
  '02': [0.019, 0.004, 8, -17, 0],
  '03': [0.01, 0.004, 5, 8, 0],
  '04': [0.013, 0.01, 0, 0, 3],
  '05': [0.014, 0.016, 0, 0, 6],
  '06': [0.014, 0.008, 5, 5, -9],
  '07': [0.012, 0.008, 0, 0, 3],
  '08': [0.009, 0.018, 0, 0, -4],
  14: [0.014, 0.013, 0, 0, 5],
  '14-reach': [0.009, 0.023, 0, 0, 7],
  15: [0.014, 0.019, 0, 0, 5],
  16: [0.01, 0.031, 0, 0, 7],
  18: [0.017, 0.004, 6, -15, 0],
  '18-reach': [0.009, 0.019, 0, 0, 1],
  19: [0.012, 0.016, 0, 0, 4],
  20: [0.002, 0.003, 0, 0, 0],
  21: [0.012, -0.005, 0, 0, -5],
  22: [0.012, 0.01, 0, 0, 1],
  23: [0.012, 0.012, 0, 0, 3],
  24: [0.012, 0.006, 0, 0, 2],
  25: [0.012, 0.006, 0, 0, 2],
  26: [0.012, 0.006, 0, 0, 2],
  27: [0.015, 0.003, 3, 9, 0],
  28: [0.012, 0.013, 0, 0, 6],
  29: [0.012, 0.01, 0, 0, 4],
};
const reaches = new Set(['21', '22', '23']);
const straight = new Set([
  '01',
  '02',
  '14',
  '14-reach',
  '18',
  '18-reach',
  '20',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
]);

// Use the shared local T-pose chart to distinguish the arm, clavicle and head.
function correct(x, y, z, u, v, context) {
  const { id, points, settings, size, face, offset } = context;
  const [drop, lean, bend, twist, nod] = settings;
  const sign = u < 0 ? -1 : 1,
    side = sign > 0 ? '.L' : '.R';
  const a = Math.abs(u);
  const arm = ease(0.145, 0.265, a) * ease(1.19, 1.31, v);
  const upper = ease(0.92, 1.35, v);
  const head = ease(1.446, 1.515, v);
  const shoulder = ease(0.06, 0.219, a) * ease(1.16, 1.36, v);
  const free = id === '21' && u < 0 ? -0.009 : drop;
  let p = [x, y, z];

  if (head > 0) {
    const neck = [face[0], face[1] - 0.233 * size, face[2] - 0.032 * size];
    if (nod) p = jointTurn(p, neck, 'x', nod * head * radians);
    p[0] += (x - face[0]) * 0.045 * head;
    p[1] -= 0.008 * size * head * Math.max(0, (face[1] - y) / (0.22 * size));
  }
  // Shoulder slope and scapular glide fade before a hand contacts a worktop.
  const reach = ease(0.27, 0.69, a);
  const fixed = id === '20' || (reaches.has(id) && u < 0);
  const carry = fixed ? 1 - reach : 1 - reach * (bend ? 0.23 : 1);
  p[1] -= size * free * shoulder * carry;
  p[2] += size * (lean * upper * (1 - arm * reach) - 0.006 * bell(v, 1.13, 0.115) * (1 - arm));
  const narrow = fixed ? 0.004 : 0.013;
  p[0] -= size * sign * narrow * shoulder * carry;
  // Broad, smooth redistribution around the torso preserves the original
  // sagittal profile, keeping a subtle waist and a full rib cage.
  const trunk = (1 - arm) * (1 - head);
  p[0] += x * trunk * (0.045 * bell(v, 1.29, 0.105) + 0.038 * bell(v, 0.92, 0.12));
  if (arm > 0 && bend) {
    const elbow = points['elbow' + side] || [sign * 0.22 * size, 1.122 * size + offset, 0.023 * size];
    const wrist = points['wrist' + side] || [sign * 0.232 * size, 0.86 * size + offset, 0.028 * size];
    const forearm = ease(0.37, 0.493, a);
    // Distribute twist before wrist flexion and keep the palm rigid.
    p = jointTurn(p, wrist, 'y', sign * twist * radians * ease(0.462, 0.694, a));
    p = jointTurn(p, elbow, 'x', -bend * radians * forearm);
    p[1] += size * (0.014 * ease(0.52, 0.87, a) - 0.012 * bell(a, 0.423, 0.093));
    p[2] -= size * 0.013 * bell(a, 0.42, 0.18);
    p[0] += sign * size * 0.01 * bell(a, 0.373, 0.15);
    // Soft flexion of the distal digits, with the knuckles following the palm.
    p[0] -= sign * size * 0.016 * ease(0.794, 0.9, a);
    p[1] += size * 0.005 * ease(0.826, 0.89, a);
  }
  // The old neutral stance has an almost parallel lower leg and an abrupt
  // ballooning at the calf. Taper around its axis, not around the world origin.
  if (v < 0.87 && straight.has(id)) {
    const ankle = points['ankle' + side],
      knee = points['knee' + side];
    if (ankle && knee) {
      const t = ease(0.07, 0.51, v);
      const axis = ankle[0] + (knee[0] - ankle[0]) * t;
      p[0] -= (x - axis) * (0.17 * bell(v, 0.355, 0.12) + 0.04 * bell(v, 0.62, 0.11));
      const stance = id === '01' || id === '02' ? 0.013 : 0.005;
      p[0] -= sign * stance * (1 - ease(0.5, 0.82, v)) * ease(0.015, 0.07, a);
      p[2] += 0.008 * bell(v, 0.5, 0.125);
      if ((id === '01' || id === '02') && v < 0.2) {
        p = jointTurn(p, ankle, 'y', sign * 8 * radians * (1 - ease(0.08, 0.2, v)));
      }
    }
  }
  return p;
}

const chart = {
  shoulder: [0.182, 1.365],
  elbow: [0.432, 1.375],
  wrist: [0.69, 1.375],
  fingertip: [0.89, 1.37],
  thumbtip: [0.79, 1.416],
  indexTip: [0.87, 1.39],
  hip: [0.106, 0.9],
  knee: [0.15, 0.5],
  ankle: [0.19, 0.07],
  heel: [0.19, 0.02],
  toe: [0.19, 0.02],
  forefoot: [0.19, 0.02],
  headTop: [0, 1.714],
};
const originals = new WeakMap();
let seatedBase;
function posedMesh(gltf) {
  let result;
  gltf.scene.traverse((m) => {
    if (m.isMesh) result = m;
  });
  return result;
}

// Seated overhead, thumb and grip reaches share a supporting arm and stable
// lower-body posture. Reuse the source pelvis, legs and resting arm by index.
function sit(mesh, points, bases, entries) {
  const body = mesh.geometry.attributes.position;
  const [seat, lap] = bases;
  const a = seat.geometry.attributes.position,
    b = lap.geometry.attributes.position;
  const base = originals.get(entries['15']) || entries['15'].points;
  const arm = originals.get(entries['04']) || entries['04'].points;
  const floorShift = base.floor[1] - 0.002;
  const lapShift = arm['hip.L'][1] - (points['hip.L'][1] - floorShift);
  mesh.position.y = -floorShift;
  for (let i = 0; i < body.count; i++) {
    const x = rest[4 * i],
      y = rest[4 * i + 1];
    const lower = 1 - ease(0.91, 1.085, y);
    const left = ease(0.182, 0.316, x) * ease(1.19, 1.31, y);
    const weight = 1 - lower - left;
    body.setXYZ(
      i,
      body.getX(i) * weight + a.getX(i) * lower + b.getX(i) * left,
      body.getY(i) * weight +
        (a.getY(i) + seat.position.y + floorShift) * lower +
        (b.getY(i) + lap.position.y + floorShift - lapShift) * left,
      body.getZ(i) * weight + a.getZ(i) * lower + b.getZ(i) * left,
    );
  }
  for (const key in points) {
    if (!Array.isArray(points[key])) continue;
    if (/^(hip|knee|ankle|toe|heel|forefoot)\./.test(key)) {
      if (base[key]) points[key] = base[key].slice();
    } else if (/^(elbow|wrist|fingertip)\.L/.test(key)) {
      points[key] = arm[key].slice();
      points[key][1] += floorShift - lapShift;
    }
  }
  points.floor = [0, floorShift + 0.002, 0];
}

// Restore a single smooth normal across duplicated UV seam vertices without
// welding indices or disturbing the existing motion and dimensional guides.
const seamCache = new WeakMap();
export function smoothSurface(geo) {
  const p = geo.attributes.position;
  let seams = seamCache.get(geo);
  if (!seams) {
    const groups = new Map();
    for (let i = 0; i < p.count; i++) {
      const key =
        Math.round(p.getX(i) * 1e6) +
        ',' +
        Math.round(p.getY(i) * 1e6) +
        ',' +
        Math.round(p.getZ(i) * 1e6);
      const group = groups.get(key);
      if (group) group.push(i);
      else groups.set(key, [i]);
    }
    seams = [...groups.values()].filter((g) => g.length > 1);
    seamCache.set(geo, seams);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  const n = geo.attributes.normal;
  for (const group of seams) {
    let x = 0,
      y = 0,
      z = 0;
    for (const i of group) {
      x += n.getX(i);
      y += n.getY(i);
      z += n.getZ(i);
    }
    const m = Math.hypot(x, y, z) || 1;
    for (const i of group) n.setXYZ(i, x / m, y / m, z / m);
  }
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
}

export async function poseAtlasModel(gltf, id, entries, load) {
  const entry = entries[id];
  if (!entry || !rest) return gltf;
  if (!originals.has(entry)) originals.set(entry, structuredClone(entry.points || {}));
  const points = structuredClone(originals.get(entry));
  if (reaches.has(id)) {
    seatedBase ??= Promise.all(['15', '04'].map(async (key) => posedMesh(await load(key))));
    sit(posedMesh(gltf), points, await seatedBase, entries);
  }
  const floor = points.floor ? points.floor[1] - 0.002 : 0;
  for (const p of Object.values(points)) if (Array.isArray(p) && p.length === 3) p[1] -= floor;
  const seen = new Set();
  gltf.scene.traverse((mesh) => {
    if (!mesh.isMesh || seen.has(mesh.geometry)) return;
    seen.add(mesh.geometry);
    const geo = mesh.geometry,
      pos = geo.attributes.position;
    // Close-up studies use the authored cut edges and original measuring surface.
    if (pos.count * 4 !== rest.length) return;
    const key = id === '17' ? (/operator/i.test(mesh.name) ? '15' : '18') : id;
    if (!adjustments[key]) return;
    geo.computeBoundingBox();
    const offset = mesh.position.y;
    const top = geo.boundingBox.max.y + offset;
    const size = id === '03' ? top / 1.72 : 1;
    const face = points.headTop || [0, top, 0.057 * size];
    const context = { id: key, settings: adjustments[key], points, size, face, offset };
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z] = correct(
        pos.getX(i),
        pos.getY(i) + offset,
        pos.getZ(i),
        rest[4 * i],
        rest[4 * i + 1],
        context,
      );
      pos.setXYZ(i, x, y - offset, z);
    }
    smoothSurface(geo);
    if (entry.points && points.floor) {
      const updated = {};
      for (const [name, point] of Object.entries(points)) {
        const [part, side] = name.split('.');
        const coords = chart[part];
        updated[name] = coords
          ? correct(...point, side === 'R' ? -coords[0] : coords[0], coords[1], context)
          : point;
      }
      entry.points = updated;
    }
  });
  return gltf;
}

export function flexWeight(i, kind) {
  const x = rest[4 * i],
    y = rest[4 * i + 1];
  if (kind === 'elbow') return ease(0.369, 0.49, x);
  if (kind === 'wrist') return ease(0.653, 0.72, -x);
  if (kind === 'ankle') return x > 0 ? 1 - ease(0.035, 0.124, y) : 0;
  if (kind === 'kneeSeat' || kind === 'kneeStanding') return 1 - ease(0.436, 0.568, y);
  if (kind.startsWith('neck')) {
    // The bind pose has outstretched arms. Wrists and fingers share the
    // height of the neck, so only the central column can follow the head.
    const lateral = Math.abs(x);
    if (lateral >= 0.1 || y <= 1.42) return 0;
    if (y >= 1.51) return 1;
    const shoulder = ease(0.043, 0.093, lateral) * (1 - ease(1.458, 1.505, y));
    const neck = ease(1.42, 1.51, y) * (1 - shoulder);
    // Blend at the nape, while keeping the chin rigid with the rest of the face.
    const chin = ease(0.078, 0.105, rest[4 * i + 2]) * ease(1.466, 1.485, y);
    return Math.max(neck, chin);
  }
  return 0;
}
