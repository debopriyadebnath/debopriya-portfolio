import * as THREE from "three";
import type { CharmId } from "../charms";
import { addLights, createEnvironment, createMaterials, createVelvet, disposeScene } from "./materials";
import { buildCharm } from "./models";

export type Showcase = { show: (id: CharmId) => void; dispose: () => void };

/** One charm, up close, that you can turn with your hand. */
export function createShowcase(canvas: HTMLCanvasElement, first: CharmId, still: boolean): Showcase {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const environment = createEnvironment(renderer);
  scene.environment = environment.texture;
  const materials = createMaterials();
  addLights(scene, 5);
  const velvet = createVelvet(14, 10, "#6d1240");
  velvet.position.z = -1.7;
  scene.add(velvet);
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 40);

  const swing = new THREE.Group();
  swing.position.y = 2.6;
  scene.add(swing);
  const turner = new THREE.Group();
  turner.position.y = -0.95;
  turner.scale.setScalar(3.1);
  swing.add(turner);
  // The short length of chain it hangs from.
  const link = new THREE.TorusGeometry(0.075, 0.02, 10, 26);
  link.scale(1, 1.55, 1);
  for (let i = 0; i < 9; i++) {
    const mesh = new THREE.Mesh(link, materials.gold);
    mesh.position.y = -0.86 + i * 0.185;
    mesh.rotation.y = i % 2 ? 0.7 : -0.8;
    mesh.castShadow = true;
    swing.add(mesh);
  }

  let charm: THREE.Group | null = null;
  let turn = still ? -0.35 : -2.6;
  let speed = 0;
  let angle = 0;
  let sway = 0;
  let drop = 0;
  let grabbed: number | null = null;
  let frame = 0;
  let last = 0;
  let visible = false;

  function clear() {
    if (!charm) return;
    turner.remove(charm);
    charm.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    charm = null;
  }
  function draw() {
    turner.rotation.y = turn;
    swing.rotation.z = angle;
    swing.position.y = 2.6 + drop;
    renderer.render(scene, camera);
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (grabbed === null) {
      // Come round to a three-quarter view, then idle gently.
      const rest = -0.3 + (still ? 0 : Math.sin(now / 1900) * 0.38);
      const away = Math.atan2(Math.sin(rest - turn), Math.cos(rest - turn));
      speed += (away * 7 - speed * 2.6) * dt;
      turn += speed * dt;
    }
    sway += (-angle * 26 - sway * 1.3) * dt;
    angle += sway * dt;
    drop += -drop * Math.min(1, dt * 7);
    draw();
  }
  function start() {
    if (frame || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function show(id: CharmId) {
    clear();
    charm = buildCharm(id, materials);
    turner.add(charm);
    if (!still) {
      drop = 3.2;
      turn = -2.8;
      speed = 0;
      sway = 0.9;
    }
    draw();
  }
  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.position.z = 14 * Math.max(1, 0.85 / camera.aspect);
    camera.updateProjectionMatrix();
    draw();
  }

  function onDown(event: PointerEvent) {
    grabbed = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    start();
  }
  function onMove(event: PointerEvent) {
    if (grabbed === null) return;
    const moved = event.clientX - grabbed;
    grabbed = event.clientX;
    turn += moved * 0.012;
    speed = moved * 0.5;
    if (!still) sway += moved * 0.004;
  }
  const onUp = () => { grabbed = null; };
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  const sizer = new ResizeObserver(resize);

  show(first);
  resize();
  watcher.observe(canvas);
  sizer.observe(canvas);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  return {
    show,
    dispose() {
      stop();
      watcher.disconnect();
      sizer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      disposeScene(scene);
      Object.values(materials).forEach((material) => material.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
