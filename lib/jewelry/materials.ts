import * as THREE from "three";

export type Materials = ReturnType<typeof createMaterials>;

/** Soft boxes in a dark rose room. Gold only looks like gold when it has something to reflect. */
export function createEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const geometry = new THREE.BoxGeometry();
  const materials: THREE.Material[] = [];
  const add = (color: string, power: number, position: number[], scale: number[], side: THREE.Side = THREE.FrontSide) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side });
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.fromArray(position);
    mesh.scale.fromArray(scale);
    room.add(mesh);
  };
  add("#4a1a26", 1, [0, 0, 0], [20, 20, 20], THREE.BackSide);
  add("#fff1d8", 9, [0, 9, 3], [9, 0.3, 4]);
  add("#ffe2c4", 7, [-9, 3, 4], [0.3, 7, 3]);
  add("#ffc2d2", 5, [9, 0, 5], [0.3, 8, 2]);
  // The wall behind the viewer, in bands. Flat faces look straight at it.
  add("#ffb765", 1.5, [0, 4.5, 9.6], [18, 5, 0.2]);
  add("#fff3dc", 4.2, [0, 1.6, 9.5], [18, 1.5, 0.2]);
  add("#ffa851", 1.05, [0, -1.2, 9.6], [18, 4.2, 0.2]);
  add("#e8743a", 0.6, [0, -6, 9.6], [18, 5.4, 0.2]);
  add("#ff9db6", 1.6, [0, -9, 4], [10, 0.3, 5]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  geometry.dispose();
  materials.forEach((material) => material.dispose());
  return target;
}

export function createMaterials() {
  const enamel = (color: string) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.55 });
  return {
    gold: new THREE.MeshStandardMaterial({ color: "#f0b04a", metalness: 1, roughness: 0.2 }),
    satinGold: new THREE.MeshStandardMaterial({ color: "#e3a244", metalness: 1, roughness: 0.42 }),
    rose: enamel("#cf2f62"),
    blush: enamel("#ffc2d0"),
    leaf: enamel("#2f7f52"),
    ink: enamel("#38102a"),
    pearl: new THREE.MeshPhysicalMaterial({
      color: "#fff1ea", roughness: 0.22, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color("#ffc4d4"), envMapIntensity: 0.7,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#ffe6ee", roughness: 0.03, transparent: true, opacity: 0.28, clearcoat: 1, depthWrite: false,
    }),
  };
}

/** A draped velvet backdrop. */
export function createVelvet(width: number, height: number, color: string, folds = 200) {
  const geometry = new THREE.PlaneGeometry(width, height, folds, 24);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const lean = x + y * 0.09 + Math.sin(y * 0.35) * 0.18;
    position.setZ(i, Math.sin(lean * 1.7) * 0.34 + Math.sin(lean * 3.7 + 1.2) * 0.13 + Math.sin(lean * 0.45) * 0.3);
  }
  geometry.computeVertexNormals();
  const material = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.95, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color("#a3255a"), envMapIntensity: 0.12,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function addLights(scene: THREE.Object3D, reach: number) {
  const key = new THREE.DirectionalLight("#ffe9cf", 2.6);
  key.position.set(-4, 6, 15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 34 });
  const fill = new THREE.DirectionalLight("#ff8fb0", 0.7);
  fill.position.set(8, -2, 6);
  scene.add(key, fill);
}

export function disposeScene(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    [object.material].flat().forEach((material: THREE.Material) => material.dispose());
  });
}
