import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import type { CharmId } from "../charms";
import type { Materials } from "./materials";
import { NAMEPLATE_PATH } from "./nameplate";

// Every charm hangs from 0,0,0 and is about one unit tall, facing +z.

function shapesFrom(d: string) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  return paths.flatMap((path) => path.toShapes());
}

function slab(shape: THREE.Shape | THREE.Shape[], depth: number, bevel = 0.02, curveSegments = 24) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments,
  });
  geometry.translate(0, 0, -(depth - bevel * 2) / 2);
  return dome(geometry);
}

function heart(size: number, x = 0, y = 0) {
  const s = size;
  const shape = new THREE.Shape();
  shape.moveTo(x, y - 0.5 * s);
  shape.bezierCurveTo(x - 0.75 * s, y - 0.02 * s, x - 0.5 * s, y + 0.55 * s, x, y + 0.24 * s);
  shape.bezierCurveTo(x + 0.5 * s, y + 0.55 * s, x + 0.75 * s, y - 0.02 * s, x, y - 0.5 * s);
  return shape;
}

/** Leans the normals of flat faces outward, so they catch light like a polished, slightly domed surface. */
function dome(geometry: THREE.BufferGeometry, amount = 0.3) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const { position, normal } = geometry.attributes;
  const direction = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(normal.getZ(i)) < 0.98) continue;
    const u = ((position.getX(i) - min.x) / (max.x - min.x)) * 2 - 1;
    const v = ((position.getY(i) - min.y) / (max.y - min.y)) * 2 - 1;
    direction.set(u * amount * 0.7, v * amount, Math.sign(normal.getZ(i))).normalize();
    normal.setXYZ(i, direction.x, direction.y, direction.z);
  }
  return geometry;
}

const box = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, r);
const disc = (r: number, depth: number) => new THREE.CylinderGeometry(r, r, depth, 40).rotateX(Math.PI / 2);

function builder(materials: Materials) {
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, turn = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.z = turn;
    mesh.castShadow = material !== materials.glass;
    group.add(mesh);
    return mesh;
  };
  // Jump ring that joins the charm to the chain.
  add(new THREE.TorusGeometry(0.075, 0.018, 10, 28), materials.gold, 0, -0.06).rotation.y = Math.PI / 2;
  add(new THREE.TorusGeometry(0.05, 0.02, 10, 24), materials.gold, 0, -0.16);
  return { group, add };
}

const models: Record<CharmId, (m: Materials) => THREE.Group> = {
  // HERmony: a crescent moon for the cycle, with a heart in its curve.
  hermony(m) {
    const { group, add } = builder(m);
    const moon = new THREE.Shape();
    moon.absarc(0, 0, 0.43, 0.6317, Math.PI * 2 - 0.6317, false);
    moon.absarc(0.177, 0, 0.306, Math.PI * 2 - 0.979, 0.979, true);
    add(slab(moon, 0.13, 0.02, 64), m.gold, 0.02, -0.6, 0, 0.35);
    add(slab(heart(0.27), 0.1, 0.03), m.rose, 0.16, -0.62, 0.01);
    add(new THREE.SphereGeometry(0.045, 20, 16), m.pearl, 0.33, -0.3, 0.02);
    return group;
  },
  // LifeOS: one key for everything.
  lifeos(m) {
    const { group, add } = builder(m);
    const bow = heart(0.56);
    bow.holes.push(heart(0.31, 0, 0.015));
    add(slab(bow, 0.11, 0.025), m.gold, 0, -0.38);
    add(slab(heart(0.27), 0.06, 0.015), m.blush, 0, -0.37);
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 20), m.gold, 0, -0.88);
    add(new THREE.TorusGeometry(0.052, 0.02, 10, 24).rotateX(Math.PI / 2), m.gold, 0, -0.69);
    add(box(0.17, 0.065, 0.07, 0.015), m.gold, 0.1, -1.08);
    add(box(0.12, 0.065, 0.07, 0.015), m.gold, 0.08, -0.96);
    return group;
  },
  // EcoLocal: an enamelled leaf.
  ecolocal(m) {
    const { group, add } = builder(m);
    const leaf = (s: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.45 * s);
      shape.bezierCurveTo(0.44 * s, 0.2 * s, 0.4 * s, -0.28 * s, 0, -0.46 * s);
      shape.bezierCurveTo(-0.4 * s, -0.28 * s, -0.44 * s, 0.2 * s, 0, 0.45 * s);
      return shape;
    };
    add(slab(leaf(1), 0.1, 0.03), m.gold, 0, -0.62);
    add(slab(leaf(0.83), 0.13, 0.02), m.leaf, 0, -0.62);
    add(box(0.022, 0.86, 0.155, 0.008), m.gold, 0, -0.66);
    for (const [y, length] of [[-0.5, 0.2], [-0.66, 0.23], [-0.81, 0.17]]) {
      for (const side of [-1, 1]) add(box(length, 0.018, 0.15, 0.006), m.gold, side * length * 0.42, y + 0.045, 0, side * 0.62);
    }
    add(new THREE.CylinderGeometry(0.022, 0.03, 0.14, 14), m.gold, 0, -1.12);
    return group;
  },
  // Zentry: a magnifier, for reading receipts.
  zentry(m) {
    const { group, add } = builder(m);
    add(new THREE.TorusGeometry(0.29, 0.05, 16, 56), m.gold, 0, -0.5);
    add(disc(0.27, 0.02), m.blush, 0, -0.5, -0.03);
    for (const [y, w] of [[-0.4, 0.26], [-0.49, 0.34], [-0.58, 0.2]]) add(box(w, 0.035, 0.03, 0.01), m.rose, (w - 0.34) / 2, y, 0);
    const lens = new THREE.SphereGeometry(0.29, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.3);
    add(lens, m.glass, 0, -0.5, 0.01);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 18), m.gold, 0, -0.87);
    add(new THREE.CapsuleGeometry(0.058, 0.22, 8, 20), m.rose, 0, -1.04);
    add(new THREE.SphereGeometry(0.045, 18, 12), m.gold, 0, -1.21);
    return group;
  },
  // Techno Library: a little book.
  library(m) {
    const { group, add } = builder(m);
    add(box(0.6, 0.76, 0.05, 0.02), m.rose, 0, -0.6, 0.095);
    add(box(0.6, 0.76, 0.05, 0.02), m.rose, 0, -0.6, -0.095);
    add(box(0.54, 0.69, 0.15, 0.01), m.pearl, 0.01, -0.6);
    add(box(0.07, 0.78, 0.25, 0.03), m.gold, -0.29, -0.6);
    add(slab(heart(0.27), 0.05, 0.015), m.gold, 0.03, -0.57, 0.125);
    for (const [x, y] of [[0.26, -0.26], [0.26, -0.94]]) add(box(0.1, 0.1, 0.07, 0.015), m.gold, x, y, 0.095);
    add(box(0.06, 0.2, 0.012, 0.004), m.gold, 0.12, -1.04, 0);
    return group;
  },
  // Photography.
  camera(m) {
    const { group, add } = builder(m);
    add(box(0.82, 0.56, 0.24, 0.07), m.gold, 0, -0.6);
    add(box(0.83, 0.3, 0.245, 0.05), m.rose, 0, -0.65);
    add(box(0.28, 0.13, 0.2, 0.03), m.gold, 0, -0.29);
    add(disc(0.21, 0.16), m.gold, 0, -0.63, 0.15);
    add(new THREE.TorusGeometry(0.19, 0.028, 12, 44), m.gold, 0, -0.63, 0.23);
    add(disc(0.165, 0.02), m.ink, 0, -0.63, 0.228);
    add(new THREE.SphereGeometry(0.035, 16, 12), m.blush, -0.05, -0.575, 0.235);
    add(disc(0.04, 0.03), m.blush, 0.3, -0.42, 0.12);
    add(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 20), m.gold, -0.28, -0.3);
    return group;
  },
  // Writing: a fountain pen nib.
  nib(m) {
    const { group, add } = builder(m);
    const nib = new THREE.Shape();
    nib.moveTo(-0.15, 0.3);
    nib.lineTo(0.15, 0.3);
    nib.bezierCurveTo(0.17, 0.12, 0.3, 0.02, 0.24, -0.14);
    nib.bezierCurveTo(0.17, -0.3, 0.05, -0.42, 0, -0.56);
    nib.bezierCurveTo(-0.05, -0.42, -0.17, -0.3, -0.24, -0.14);
    nib.bezierCurveTo(-0.3, 0.02, -0.17, 0.12, -0.15, 0.3);
    const hole = new THREE.Path();
    hole.absarc(0, -0.05, 0.055, 0, Math.PI * 2, true);
    nib.holes.push(hole);
    const geometry = slab(nib, 0.1, 0.03);
    add(geometry, m.gold, 0, -0.68);
    add(box(0.014, 0.42, 0.012, 0.004), m.ink, 0, -0.99, 0.05);
    add(new THREE.CylinderGeometry(0.16, 0.17, 0.2, 32), m.rose, 0, -0.32, -0.02);
    add(new THREE.TorusGeometry(0.168, 0.02, 10, 40).rotateX(Math.PI / 2), m.gold, 0, -0.41, -0.02);
    add(new THREE.TorusGeometry(0.16, 0.02, 10, 40).rotateX(Math.PI / 2), m.gold, 0, -0.225, -0.02);
    return group;
  },
  // City walks: a Kolkata tram.
  tram(m) {
    const { group, add } = builder(m);
    add(box(1, 0.5, 0.36, 0.06), m.blush, 0, -0.63);
    add(box(1.02, 0.17, 0.38, 0.04), m.rose, 0, -0.79);
    add(box(1.06, 0.07, 0.42, 0.03), m.gold, 0, -0.38);
    add(box(0.66, 0.08, 0.26, 0.03), m.gold, 0, -0.32);
    add(box(1.05, 0.035, 0.4, 0.012), m.gold, 0, -0.69);
    add(box(1.05, 0.05, 0.4, 0.02), m.gold, 0, -0.89);
    for (const x of [-0.36, -0.12, 0.12, 0.36]) {
      add(box(0.17, 0.19, 0.38, 0.03), m.gold, x, -0.545);
      add(box(0.125, 0.145, 0.395, 0.02), m.ink, x, -0.545);
    }
    for (const x of [-0.28, 0.28]) {
      add(disc(0.095, 0.38), m.gold, x, -0.95);
      add(disc(0.04, 0.4), m.ink, x, -0.95);
    }
    add(new THREE.SphereGeometry(0.045, 16, 12), m.pearl, 0.53, -0.79);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), m.gold, -0.2, -0.22, 0, 0.9);
    return group;
  },
  // Fashion, and the bow from her GitHub profile.
  bow(m) {
    const { group, add } = builder(m);
    for (const side of [-1, 1]) {
      const loop = new THREE.Shape();
      loop.moveTo(0, 0);
      loop.bezierCurveTo(side * 0.2, 0.32, side * 0.58, 0.36, side * 0.54, 0.04);
      loop.bezierCurveTo(side * 0.52, -0.26, side * 0.2, -0.2, 0, 0);
      const inner = new THREE.Path();
      inner.moveTo(side * 0.17, 0.05);
      inner.bezierCurveTo(side * 0.27, 0.2, side * 0.45, 0.22, side * 0.43, 0.05);
      inner.bezierCurveTo(side * 0.42, -0.1, side * 0.27, -0.08, side * 0.17, 0.05);
      loop.holes.push(inner);
      add(slab(loop, 0.13, 0.035), m.gold, 0, -0.42).rotation.y = side * 0.22;
      const fill = new THREE.Shape(inner.getPoints(20));
      add(slab(fill, 0.05, 0.01), m.rose, 0, -0.42).rotation.y = side * 0.22;
      const tail = new THREE.Shape();
      tail.moveTo(0, 0);
      tail.bezierCurveTo(side * 0.06, -0.2, side * 0.16, -0.34, side * 0.2, -0.62);
      tail.lineTo(side * 0.29, -0.52);
      tail.lineTo(side * 0.4, -0.56);
      tail.bezierCurveTo(side * 0.34, -0.3, side * 0.2, -0.12, 0, 0);
      add(slab(tail, 0.09, 0.025), m.gold, 0, -0.44);
    }
    add(new THREE.SphereGeometry(0.115, 28, 20).scale(1, 1.05, 0.85), m.pearl, 0, -0.42, 0.04);
    return group;
  },
};

export const buildCharm = (id: CharmId, materials: Materials) => models[id](materials);

/** Empty ring on the bracelet, waiting for a charm. */
export function buildEmptyRing(materials: Materials) {
  return builder(materials).group;
}

export const PLATE = {
  left: new THREE.Vector2(-0.41, 0.185),
  right: new THREE.Vector2(0.445, 0.085),
  // Points along the swash where charms can hang.
  hooks: {
    three: [new THREE.Vector2(-0.29, -0.104), new THREE.Vector2(0.1, -0.128), new THREE.Vector2(0.43, -0.085)],
    four: [new THREE.Vector2(-0.33, -0.1), new THREE.Vector2(-0.09, -0.125), new THREE.Vector2(0.15, -0.125), new THREE.Vector2(0.43, -0.085)],
  },
};

export function buildNameplate(width: number, materials: Materials) {
  const geometry = new THREE.ExtrudeGeometry(shapesFrom(NAMEPLATE_PATH), {
    depth: 14, bevelEnabled: true, bevelSize: 2.5, bevelThickness: 6, bevelSegments: 5, curveSegments: 14,
  });
  geometry.translate(0, 0, -7);
  dome(geometry, 0.24);
  geometry.scale(width / 1000, width / 1000, width / 1000);
  const group = new THREE.Group();
  const plate = new THREE.Mesh(geometry, materials.gold);
  plate.castShadow = true;
  group.add(plate);
  for (const point of [PLATE.left, PLATE.right]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(width * 0.013, width * 0.0035, 12, 32), materials.gold);
    ring.position.set(point.x * width, point.y * width, 0);
    ring.castShadow = true;
    group.add(ring);
  }
  return group;
}
