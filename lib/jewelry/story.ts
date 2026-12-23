import * as THREE from "three";
import type { CharmId } from "../charms";
import { addLights, createEnvironment, createMaterials, createVelvet, disposeScene } from "./materials";
import { buildCharm } from "./models";

const GAP = 17;
const VIEW_HEIGHT = 10;
const FOV = 28;

export type StoryStop = { charm: CharmId; velvet: string };

/** The chain dips under the weight of each charm and rises between them. */
const chainY = (x: number) => 3.35 - Math.cos((x / GAP) * Math.PI * 2) * 0.62;
const chainZ = (x: number) => Math.sin((x / GAP) * Math.PI) * 0.5;

/**
 * One long chain. Scrolling through `track` walks the camera along it, left to right, resting at each stop.
 * Throws when WebGL is not available.
 */
export function createStory(canvas: HTMLCanvasElement, track: HTMLElement, stops: StoryStop[], still: boolean, onMove: (place: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const environment = createEnvironment(renderer);
  scene.environment = environment.texture;
  const materials = createMaterials();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60);

  // Lights travel with the camera, so every charm is lit like the first.
  const rig = new THREE.Group();
  addLights(rig, 9);
  for (const light of [...rig.children]) if (light instanceof THREE.DirectionalLight) rig.add(light.target);
  scene.add(rig);

  const last = stops.length - 1;
  const length = last * GAP;
  const velvet = createVelvet(length + 44, 24, stops[0].velvet, 1100);
  velvet.position.set(length / 2, 0, -1.9);
  scene.add(velvet);
  const { color: velvetColor, sheenColor } = velvet.material as THREE.MeshPhysicalMaterial;
  const colors = stops.map((stop) => new THREE.Color(stop.velvet));

  // Chain.
  const linkLength = 0.27;
  const points: THREE.Vector3[] = [];
  for (let x = -16; x <= length + 16; ) {
    points.push(new THREE.Vector3(x, chainY(x), chainZ(x)));
    const slope = (chainY(x + 0.05) - chainY(x)) / 0.05;
    x += linkLength / Math.hypot(1, slope);
  }
  const link = new THREE.TorusGeometry(linkLength * 0.44, linkLength * 0.115, 8, 22);
  link.scale(1.62, 1, 1);
  const chain = new THREE.InstancedMesh(link, materials.gold, points.length - 1);
  chain.castShadow = true;
  chain.frustumCulled = false;
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const roll = new THREE.Quaternion();
  const X = new THREE.Vector3(1, 0, 0);
  const one = new THREE.Vector3(1, 1, 1);
  const direction = new THREE.Vector3();
  const middle = new THREE.Vector3();
  for (let i = 0; i < points.length - 1; i++) {
    direction.subVectors(points[i + 1], points[i]).normalize();
    middle.addVectors(points[i], points[i + 1]).multiplyScalar(0.5);
    quaternion.setFromUnitVectors(X, direction).multiply(roll.setFromAxisAngle(X, i % 2 ? 0.55 : -1));
    chain.setMatrixAt(i, matrix.compose(middle, quaternion, one));
  }
  scene.add(chain);

  // Pearls and small gold beads mark the way between chapters.
  const pearl = new THREE.SphereGeometry(0.19, 28, 20);
  const bead = new THREE.SphereGeometry(0.12, 24, 16);
  for (let i = 0; i < last; i++) {
    for (const [share, size] of [[0.4, 0], [0.45, 1], [0.5, 1], [0.55, 1], [0.6, 0]]) {
      const x = (i + share) * GAP;
      const mesh = new THREE.Mesh(size ? pearl : bead, size ? materials.pearl : materials.gold);
      mesh.position.set(x, chainY(x), chainZ(x));
      mesh.castShadow = true;
      scene.add(mesh);
    }
  }

  const charms = stops.map((stop, index) => {
    const hang = new THREE.Group();
    const x = index * GAP;
    hang.position.set(x, chainY(x), chainZ(x));
    const charm = buildCharm(stop.charm, materials);
    charm.scale.setScalar(stop.charm === "tram" || stop.charm === "bow" ? 4 : 4.4);
    hang.add(charm);
    scene.add(hang);
    return { hang, charm, angle: 0, sway: 0, yaw: -0.3, spin: 0 };
  });

  let frame = 0;
  let previous = 0;
  let visible = false;
  let place = 0;
  let wide = true;
  const color = new THREE.Color();

  /** How far along the chapters the scroll has come, as a fraction. */
  function progress() {
    const box = track.getBoundingClientRect();
    const t = (-box.top / Math.max(1, box.height - window.innerHeight)) * (last + 0.5) - 0.25;
    const clamped = THREE.MathUtils.clamp(t, 0, last);
    if (still) return Math.round(clamped);
    // Rest at each charm, then move quickly to the next.
    const whole = Math.floor(clamped);
    return whole + THREE.MathUtils.smootherstep(clamped - whole, 0.2, 0.8);
  }

  function draw() {
    const index = Math.min(Math.floor(place), last - 1);
    const share = place - index;
    // The words are on the left, so each charm comes to rest on the right.
    const x = place * GAP - (wide ? Math.min(3.4, camera.aspect * 1.8) : 0);
    // Lean in at each charm and pull back between them.
    const away = Math.sin(share * Math.PI) ** 2;
    const near = VIEW_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const y = wide ? 0.55 : -1.25;
    camera.position.set(x, y + away * 0.8, near * (wide ? 1 : 1.4) + away * 3.4);
    camera.lookAt(x, y + away * 0.5, 0);
    rig.position.x = x;
    velvetColor.copy(color.copy(colors[index]).lerp(colors[index + 1], share));
    sheenColor.copy(velvetColor).multiplyScalar(1.7);
    for (const { hang, charm, angle, yaw } of charms) {
      hang.rotation.z = angle;
      charm.rotation.y = yaw;
      hang.visible = Math.abs(hang.position.x - x) < 17;
    }
    onMove(place);
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    const before = place;
    place += (progress() - place) * (still ? 1 : 1 - Math.exp(-dt * 9));
    const speed = dt ? (place - before) / dt : 0;
    if (!still) {
      charms.forEach((item, index) => {
        // Charms trail behind as the chain is pulled along, then settle.
        item.sway += (-item.angle * 22 - item.sway * 1.6 - speed * 1.7) * dt;
        item.angle = THREE.MathUtils.clamp(item.angle + item.sway * dt, -0.6, 0.6);
        const rest = -0.25 + Math.sin(now / 1700 + index) * 0.32;
        item.spin += ((rest - item.yaw) * 7 - item.spin * 2.4 + speed * 5) * dt;
        item.yaw += item.spin * dt;
      });
    }
    draw();
  }
  function start() {
    if (frame || !visible) return;
    previous = performance.now();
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
    wide = clientWidth > 900;
    draw();
  }

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  const sizer = new ResizeObserver(resize);
  place = progress();
  resize();
  watcher.observe(canvas);
  sizer.observe(canvas);

  return {
    dispose() {
      stop();
      watcher.disconnect();
      sizer.disconnect();
      chain.dispose();
      disposeScene(scene);
      Object.values(materials).forEach((material) => material.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
