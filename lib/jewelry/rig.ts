import * as THREE from "three";
import type { CharmId } from "../charms";
import { addLights, createEnvironment, createMaterials, createVelvet, disposeScene } from "./materials";
import { PLATE, buildCharm, buildEmptyRing, buildNameplate } from "./models";

const VIEW_HEIGHT = 10;
const FOV = 26;
const STEP = 1 / 120;
const GRAVITY = -26;
const ITERATIONS = 10;

type Particle = {
  p: THREE.Vector3;
  prev: THREE.Vector3;
  w: number;
  /** Longest reach from a fixed anchor. Keeps the chain from stretching like elastic. */
  leash?: { anchor: THREE.Vector3; length: number };
};
type Stick = { a: Particle; b: Particle; length: number };
type Pendant = {
  id: CharmId | null;
  hook: Particle;
  bob: Particle;
  group: THREE.Group;
  yaw: number;
  spin: number;
};

export type RigOptions = {
  kind: "necklace" | "bracelet";
  charms: CharmId[];
  collected?: CharmId[];
  still: boolean;
  onPick?: (id: CharmId) => void;
  onHover?: (id: CharmId | null) => void;
  onReady?: () => void;
};

export type Rig = {
  collect: (ids: CharmId[]) => void;
  picture: () => Promise<Blob | null>;
  dispose: () => void;
};

/** Verlet chain with a nameplate and charms. Throws when WebGL is not available. */
export function createRig(canvas: HTMLCanvasElement, options: RigOptions): Rig {
  const { kind, still } = options;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const environment = createEnvironment(renderer);
  scene.environment = environment.texture;
  const materials = createMaterials();
  addLights(scene, 11);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = VIEW_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  let stage = new THREE.Group();
  let particles: Particle[] = [];
  let sticks: Stick[] = [];
  let pendants: Pendant[] = [];
  let chain: Particle[][] = [];
  let links: THREE.InstancedMesh | null = null;
  let plate: { group: THREE.Group; left: Particle; right: Particle; low: Particle; width: number } | null = null;
  let collected = new Set(options.collected ?? []);
  let unit = 1;
  let viewWidth = 0;
  let linkSize = 0.17;

  const particle = (x: number, y: number, z: number, w: number): Particle => {
    const item = { p: new THREE.Vector3(x, y, z), prev: new THREE.Vector3(x, y, z), w };
    particles.push(item);
    return item;
  };
  const tie = (a: Particle, b: Particle, length = a.p.distanceTo(b.p)) => sticks.push({ a, b, length });

  /** A run of chain from a fixed anchor to `end`, with `slack` as a share of its length. */
  function run(anchor: THREE.Vector3, end: Particle, linkLength: number, slack: number) {
    const total = anchor.distanceTo(end.p) * (1 + slack);
    const count = Math.max(4, Math.round(total / linkLength));
    const length = total / count;
    const nodes = [particle(anchor.x, anchor.y, anchor.z, 0)];
    for (let i = 1; i < count; i++) {
      const point = anchor.clone().lerp(end.p, i / count);
      const node = particle(point.x, point.y, point.z, 1);
      node.leash = { anchor: anchor.clone(), length: length * i };
      nodes.push(node);
    }
    nodes.push(end);
    if (end.w > 0) end.leash = { anchor: anchor.clone(), length: total };
    for (let i = 0; i < count; i++) tie(nodes[i], nodes[i + 1], length);
    chain.push(nodes);
    return nodes;
  }

  function hang(id: CharmId | null, hook: Particle) {
    const size = unit * (id === "tram" || id === "camera" ? 0.94 : 1.06);
    const bob = particle(hook.p.x, hook.p.y - size * 0.7, hook.p.z, 0.22);
    tie(hook, bob);
    const group = id ? buildCharm(id, materials) : buildEmptyRing(materials);
    group.scale.setScalar(size);
    group.traverse((child) => { child.userData.charm = id; });
    stage.add(group);
    pendants.push({ id, hook, bob, group, yaw: 0, spin: 0 });
  }

  /** Lets the chain out or in until the nameplate hangs straight, at the height it was drawn. */
  function level(height: number) {
    const { left, right } = plate!;
    const angle = Math.atan2(right.p.y - left.p.y, right.p.x - left.p.x);
    const wanted = Math.atan2(PLATE.right.y - PLATE.left.y, PLATE.right.x - PLATE.left.x);
    const rise = height - (left.p.y + right.p.y) / 2;
    chain.forEach((nodes, side) => {
      const tilt = (angle - wanted) * 0.1 * (side ? 1 : -1);
      const change = 1 + THREE.MathUtils.clamp(tilt - rise * 0.012, -0.004, 0.004);
      const run = new Set(nodes);
      for (const stick of sticks) if (run.has(stick.a) && run.has(stick.b)) stick.length *= change;
      for (const { leash } of nodes) if (leash) leash.length *= change;
    });
  }

  /** Slides the whole piece sideways so the nameplate sits in the middle. */
  function centre() {
    const { left, right } = plate!;
    const offset = (left.p.x + right.p.x) / 2 - ((PLATE.left.x + PLATE.right.x) / 2) * plate!.width;
    for (const { p, prev, leash } of particles) {
      p.x -= offset;
      prev.x -= offset;
      if (leash) leash.anchor.x -= offset;
    }
  }

  function clearStage() {
    scene.remove(stage);
    stage.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    links?.dispose();
    stage = new THREE.Group();
    particles = [];
    sticks = [];
    pendants = [];
    chain = [];
    plate = null;
    links = null;
  }

  function build() {
    clearStage();
    scene.add(stage);
    const width = viewWidth;
    const top = VIEW_HEIGHT / 2;
    const narrow = width < 8;

    const velvet = createVelvet(width * 1.5 + 4, VIEW_HEIGHT * 1.5, kind === "necklace" ? "#5e1038" : "#3d0c30");
    velvet.position.z = -1.5;
    (velvet.material as THREE.Material).name = "velvet";
    stage.add(velvet);

    if (kind === "necklace") {
      unit = narrow ? 0.86 : Math.min(1.34, width * 0.082);
      const plateWidth = Math.min(width * (narrow ? 0.88 : 0.53), 9);
      const y = narrow ? 1.75 : 1.15;
      const at = (point: THREE.Vector2, w: number) => particle(point.x * plateWidth, y + point.y * plateWidth, 0, w);
      const left = at(PLATE.left, 0.12);
      const right = at(PLATE.right, 0.12);
      const low = at(new THREE.Vector2(0, -0.13), 0.12);
      tie(left, right);
      tie(left, low);
      tie(right, low);
      const group = buildNameplate(plateWidth, materials);
      stage.add(group);
      plate = { group, left, right, low, width: plateWidth };

      const linkLength = narrow ? 0.13 : 0.17;
      const reach = narrow ? width * 0.47 : width * 0.56;
      // The left ring is higher than the right one. Raising that end of the chain by the same amount keeps both
      // sides mirror images, so the nameplate hangs level.
      const raise = left.p.y - right.p.y;
      const leftRun = run(new THREE.Vector3(-reach, top + 0.3 + raise, 0), left, linkLength, 0.035);
      const rightRun = run(new THREE.Vector3(reach, top + 0.3, 0), right, linkLength, 0.035);

      // Hooks on the swash are rigid with the plate: tied to all three of its particles.
      const hooks = PLATE.hooks[narrow ? "four" : "three"].map((point) => {
        const hook = at(point, 1);
        tie(hook, left);
        tie(hook, right);
        tie(hook, low);
        return hook;
      });
      const along = (nodes: Particle[], t: number) => nodes[Math.round((nodes.length - 1) * t)];
      const spots = narrow
        ? hooks
        : [
            ...[0.3, 0.54, 0.77].map((t) => along(leftRun, t)),
            ...hooks,
            ...[0.86, 0.67, 0.48].map((t) => along(rightRun, t)),
          ];
      options.charms.slice(0, spots.length).forEach((id, index) => hang(id, spots[index]));
    } else {
      unit = Math.min(1.5, width * (narrow ? 0.155 : 0.084));
      const reach = width * (narrow ? 0.58 : 0.53);
      const linkLength = narrow ? 0.13 : 0.19;
      // On a phone the bracelet goes round twice, so every charm has room.
      const half = Math.ceil(options.charms.length / 2);
      const rows = narrow
        ? [
            { ids: options.charms.slice(0, half), from: 1.3, to: -0.6, start: 0.2 },
            { ids: options.charms.slice(half), from: -1.7, to: -3.3, start: 0.23 },
          ]
        : [{ ids: options.charms, from: top - 0.7, to: 0.3, start: 0.13 }];
      for (const { ids, from, to, start } of rows) {
        const end = particle(0, to, 0, 1);
        const leftRun = run(new THREE.Vector3(-reach, from, 0), end, linkLength, 0.05);
        const rightRun = run(new THREE.Vector3(reach, from, 0), end, linkLength, 0.05);
        const nodes = [...leftRun, ...rightRun.slice(0, -1).reverse()];
        ids.forEach((id, index) => {
          const t = start + ((1 - start * 2) * index) / (ids.length - 1);
          hang(collected.has(id) ? id : null, nodes[Math.round((nodes.length - 1) * t)]);
        });
      }
    }

    const count = chain.reduce((sum, nodes) => sum + nodes.length - 1, 0);
    linkSize = sticks.find((stick) => stick.a === chain[0][0])?.length ?? 0.17;
    const link = new THREE.TorusGeometry(linkSize * 0.44, linkSize * 0.115, 8, 22);
    link.scale(1.62, 1, 1);
    links = new THREE.InstancedMesh(link, materials.gold, count);
    links.castShadow = true;
    links.frustumCulled = false;
    stage.add(links);

    // Settle first, so the piece starts where it will come to rest.
    const height = plate ? (plate.left.p.y + plate.right.p.y) / 2 : 0;
    for (let i = 0; i < 900; i++) {
      step(0.96);
      if (plate && i % 5 === 0 && i < 800) level(height);
    }
    if (plate) centre();
    for (const pendant of pendants) {
      pendant.yaw = 0;
      pendant.spin = 0;
    }
    if (!still) {
      // Then lift it out of view and let it drop in.
      const lift = kind === "necklace" ? 7 : 3.5;
      for (const item of particles) {
        if (item.w === 0) continue;
        item.p.y += lift;
        item.p.z += 0.3;
        item.prev.copy(item.p);
      }
    }
    pose();
  }

  // ---- physics ----
  const delta = new THREE.Vector3();
  let held: { bob: Particle; target: THREE.Vector3 } | null = null;

  function step(damping: number) {
    for (const item of particles) {
      if (item.w === 0) continue;
      delta.subVectors(item.p, item.prev).multiplyScalar(damping).clampLength(0, 0.32);
      item.prev.copy(item.p);
      item.p.add(delta);
      item.p.y += GRAVITY * STEP * STEP;
      item.p.z -= item.p.z * 0.0012;
    }
    if (held) held.bob.p.lerp(held.target, 0.22);
    for (let n = 0; n < ITERATIONS; n++) {
      for (const { a, b, length } of sticks) {
        delta.subVectors(b.p, a.p);
        const distance = delta.length() || 1e-6;
        delta.multiplyScalar((distance - length) / distance / (a.w + b.w || 1));
        a.p.addScaledVector(delta, a.w);
        b.p.addScaledVector(delta, -b.w);
      }
      for (const { p, leash, w } of particles) {
        if (!leash || w === 0) continue;
        delta.subVectors(p, leash.anchor);
        const distance = delta.length();
        if (distance > leash.length) p.copy(leash.anchor).addScaledVector(delta, leash.length / distance);
      }
    }
    // Rest against the velvet, never pass through it.
    for (const item of particles) if (item.p.z < -0.7) item.p.z = -0.7;
    // Charms jostle instead of overlapping.
    for (let i = 0; i < pendants.length; i++) {
      for (let j = i + 1; j < pendants.length; j++) {
        const a = pendants[i].bob;
        const b = pendants[j].bob;
        delta.subVectors(b.p, a.p);
        const distance = delta.length() || 1e-6;
        const gap = unit * 0.7;
        if (distance < gap) {
          delta.multiplyScalar(((gap - distance) / distance) * 0.3);
          a.p.sub(delta);
          b.p.add(delta);
        }
      }
    }
    for (const pendant of pendants) {
      const drift = pendant.bob.p.x - pendant.bob.prev.x;
      pendant.spin += drift * 0.05 - (pendant.yaw + 0.25) * 0.0005;
      pendant.spin *= 0.985;
      pendant.yaw += pendant.spin;
    }
  }

  // ---- drawing ----
  const xAxis = new THREE.Vector3();
  const yAxis = new THREE.Vector3();
  const zAxis = new THREE.Vector3();
  const basis = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const roll = new THREE.Quaternion();
  const scale = new THREE.Vector3(1, 1, 1);
  const middle = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);
  const Z = new THREE.Vector3(0, 0, 1);

  function pose() {
    let index = 0;
    for (const nodes of chain) {
      for (let i = 0; i < nodes.length - 1; i++) {
        xAxis.subVectors(nodes[i + 1].p, nodes[i].p);
        scale.setX(xAxis.length() / linkSize);
        xAxis.normalize();
        middle.addVectors(nodes[i].p, nodes[i + 1].p).multiplyScalar(0.5);
        quaternion.setFromUnitVectors(X, xAxis).multiply(roll.setFromAxisAngle(X, i % 2 ? 0.55 : -1.0));
        links!.setMatrixAt(index++, basis.compose(middle, quaternion, scale));
      }
    }
    links!.instanceMatrix.needsUpdate = true;

    if (plate) {
      const { left, right, low, group, width } = plate;
      xAxis.subVectors(right.p, left.p).normalize();
      middle.addVectors(left.p, right.p).multiplyScalar(0.5);
      yAxis.subVectors(middle, low.p);
      yAxis.addScaledVector(xAxis, -yAxis.dot(xAxis)).normalize();
      zAxis.crossVectors(xAxis, yAxis);
      quaternion.setFromRotationMatrix(basis.makeBasis(xAxis, yAxis, zAxis));
      // The two rings sit at different heights, so undo the angle between them.
      const lean = Math.atan2(PLATE.right.y - PLATE.left.y, PLATE.right.x - PLATE.left.x);
      group.quaternion.copy(quaternion).multiply(roll.setFromAxisAngle(Z, -lean));
      middle.set((PLATE.left.x + PLATE.right.x) / 2, (PLATE.left.y + PLATE.right.y) / 2, 0).multiplyScalar(width);
      group.position.addVectors(left.p, right.p).multiplyScalar(0.5).sub(middle.applyQuaternion(group.quaternion));
    }

    for (const { hook, bob, group, yaw } of pendants) {
      yAxis.subVectors(hook.p, bob.p).normalize();
      group.position.copy(hook.p);
      group.quaternion.setFromUnitVectors(Y, yAxis).multiply(roll.setFromAxisAngle(Y, yaw));
    }
  }

  const draw = () => renderer.render(scene, camera);

  // ---- loop ----
  let frame = 0;
  let last = 0;
  let debt = 0;
  let visible = true;
  let restless = 0;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = Math.min((now - last) / 1000, 0.05);
    last = now;
    debt += elapsed;
    while (debt >= STEP) {
      step(0.9965);
      debt -= STEP;
    }
    pose();
    draw();
    // With reduced motion the piece only moves while someone is holding it, then comes to rest.
    if (still && !held && now > restless) stop();
  }
  function start() {
    if (frame || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    const next = VIEW_HEIGHT * camera.aspect;
    // Phone browser bars change the height a little on scroll. That is not worth a rebuild.
    if (Math.abs(next - viewWidth) / next > 0.12) {
      viewWidth = next;
      build();
    }
    draw();
  }

  // ---- hands ----
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const plane = new THREE.Plane(Z, 0);
  const point = new THREE.Vector3();
  const lastPoint = new THREE.Vector3();
  let pressed: { x: number; y: number; pendant: Pendant } | null = null;
  let hovered: CharmId | null = null;

  function aim(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(plane, point);
  }
  /** Nearest charm to the pointer. Forgiving, because these are small, swinging targets. */
  function under() {
    let best: Pendant | null = null;
    let nearest = unit * 0.62;
    for (const pendant of pendants) {
      const distance = Math.hypot(pendant.bob.p.x - point.x, pendant.bob.p.y - point.y);
      if (distance < nearest) {
        nearest = distance;
        best = pendant;
      }
    }
    return best;
  }
  function setHovered(id: CharmId | null) {
    if (id === hovered) return;
    hovered = id;
    options.onHover?.(id);
  }

  function onDown(event: PointerEvent) {
    aim(event);
    const pendant = under();
    if (!pendant) return;
    pressed = { x: event.clientX, y: event.clientY, pendant };
    held = { bob: pendant.bob, target: point.clone() };
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
    start();
  }
  function onMove(event: PointerEvent) {
    lastPoint.copy(point);
    aim(event);
    if (held) {
      held.target.set(point.x, point.y, 0.5);
      return;
    }
    const pendant = under();
    canvas.style.cursor = pendant ? "grab" : "";
    setHovered(pendant?.id ?? null);
    if (still || event.pointerType !== "mouse") return;
    // Brushing past a charm sets it swinging.
    delta.subVectors(point, lastPoint).clampLength(0, 0.5);
    for (const { bob } of pendants) {
      const distance = Math.hypot(bob.p.x - point.x, bob.p.y - point.y);
      if (distance < unit * 0.8) {
        bob.prev.x -= delta.x * 0.06;
        bob.prev.y -= delta.y * 0.03;
      }
    }
  }
  function onUp(event: PointerEvent) {
    if (pressed && event.type === "pointerup") {
      const moved = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y);
      if (moved < 7 && pressed.pendant.id) options.onPick?.(pressed.pendant.id);
    }
    pressed = null;
    held = null;
    restless = performance.now() + 2500;
    canvas.style.cursor = "";
  }
  const onLeave = () => setHovered(null);
  // A finger on a charm drags it. A finger anywhere else scrolls the page.
  function onTouch(event: TouchEvent) {
    if (held) event.preventDefault();
  }

  let scrollY = window.scrollY;
  function onScroll() {
    const moved = THREE.MathUtils.clamp(window.scrollY - scrollY, -60, 60);
    scrollY = window.scrollY;
    if (still || !visible) return;
    for (const { bob } of pendants) bob.prev.y -= moved * 0.0007;
  }
  const onVisibility = () => (document.hidden ? stop() : still || start());

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) stop();
    else if (!still) start();
  });
  const sizer = new ResizeObserver(resize);

  resize();
  watcher.observe(canvas);
  sizer.observe(canvas);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("touchmove", onTouch, { passive: false });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  options.onReady?.();

  return {
    collect(ids) {
      const next = new Set(ids);
      options.charms.forEach((id, index) => {
        const pendant = pendants[index];
        if (!pendant || (pendant.id !== null) === next.has(id)) return;
        const group = next.has(id) ? buildCharm(id, materials) : buildEmptyRing(materials);
        group.scale.copy(pendant.group.scale);
        stage.remove(pendant.group);
        pendant.group.traverse((object) => {
          if (object instanceof THREE.Mesh) object.geometry.dispose();
        });
        stage.add(group);
        pendant.group = group;
        pendant.id = next.has(id) ? id : null;
        if (!still) {
          pendant.bob.prev.y += 0.14;
          pendant.spin = 0.1;
        }
      });
      collected = next;
      pose();
      draw();
    },
    picture() {
      draw();
      return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    },
    dispose() {
      stop();
      watcher.disconnect();
      sizer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("touchmove", onTouch);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      clearStage();
      disposeScene(scene);
      Object.values(materials).forEach((material) => material.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
