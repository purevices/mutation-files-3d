// 3D subway station backdrop for the title and menu.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "./vendor/addons/utils/BufferGeometryUtils.js";

const presentation = document.getElementById("presentation");
const canvas = document.getElementById("station");
const menu = document.getElementById("menu");
const menuButtons = [...menu.querySelectorAll(".mode-button")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const RED = 0xe60012;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060606);
scene.fog = new THREE.Fog(0x060606, 18, 46);
const camera = new THREE.PerspectiveCamera(78, 1, .1, 120);

scene.add(new THREE.HemisphereLight(0xffffff, 0x303030, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(-3, 12, -4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = .025;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 40 });
scene.add(sun);
const platformFill = new THREE.DirectionalLight(0xffebdf, .75);
platformFill.position.set(2, 4, 7);
scene.add(platformFill);
const edgeMat = new THREE.LineBasicMaterial({ color: 0x050505 });

const flatMaterials = new Map();
const litMaterials = new Map();
const flat = (color) => {
  if (!flatMaterials.has(color)) flatMaterials.set(color, new THREE.MeshBasicMaterial({ color }));
  return flatMaterials.get(color);
};
const lit = (color) => {
  if (!litMaterials.has(color)) litMaterials.set(color, new THREE.MeshLambertMaterial({ color }));
  return litMaterials.get(color);
};
function box(w, h, d, material, x, y, z, parent = scene) {
  const geometry = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMat)); // ink outlines like the reference
  parent.add(mesh);
  return mesh;
}

// Keep separate batches for each train car and each section of the station so they can still be culled.
function batchBoxes(parent, castShadow = false) {
  const sections = new Map();
  for (const mesh of [...parent.children]) {
    if (mesh.geometry?.type !== "BoxGeometry") continue;
    const section = parent === scene ? Math.floor(mesh.position.x / 12) : 0;
    if (!sections.has(section)) sections.set(section, { surfaces: new Map(), outlines: [] });
    const { surfaces, outlines } = sections.get(section);
    if (!surfaces.has(mesh.material)) surfaces.set(mesh.material, []);
    mesh.updateMatrix();
    surfaces.get(mesh.material).push(mesh.geometry.applyMatrix4(mesh.matrix));
    outlines.push(mesh.children[0].geometry.applyMatrix4(mesh.matrix));
    parent.remove(mesh);
  }
  for (const { surfaces, outlines } of sections.values()) {
    for (const [material, geometries] of surfaces) {
      const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    const edges = new THREE.LineSegments(mergeGeometries(outlines), edgeMat);
    edges.matrixAutoUpdate = false;
    parent.add(edges);
  }
}
function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

// ---- Station shell: checker floor, platform edge, tracks, walls, ceiling, lights ----
const LENGTH = 80;
const floorTex = canvasTexture(128, 128, (g, w) => {
  g.fillStyle = "#3a3a3a"; g.fillRect(0, 0, w, w);
  g.fillStyle = "#262626"; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2);
  g.strokeStyle = "#151515"; g.lineWidth = 3; g.strokeRect(0, 0, w, w);
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(LENGTH / 2.4, 12 / 2.4);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(LENGTH, 12), new THREE.MeshLambertMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, 0, -1);
floor.receiveShadow = true;
scene.add(floor);

box(LENGTH, .02, .45, flat(RED), 0, .011, 4.6);          // red edge line
box(LENGTH, .3, .25, lit(0xd8d8d8), 0, -.15, 5.05);      // platform lip
box(LENGTH, .1, 9, lit(0x161616), 0, -1.3, 9.5);         // track bed
for (const z of [6.2, 7.6, 10.2, 11.6]) box(LENGTH, .12, .12, lit(0x8a8a8a), 0, -1.15, z);
box(LENGTH, 7, .3, lit(0x2c2c2c), 0, 2.5, -7);            // back wall
box(LENGTH, .6, .32, flat(RED), 0, .3, -6.95);            // wall stripe
box(LENGTH, .25, .32, flat(RED), 0, 1.1, -6.95);
box(LENGTH, .3, 24, lit(0x111111), 0, 5.6, 2);            // ceiling
box(LENGTH, 7, .3, lit(0x232323), 0, 2.5, 14);            // far wall across the tracks
box(LENGTH, .5, .32, flat(RED), 0, 1.6, 13.8);
for (let x = -36; x <= 36; x += 6) {
  box(.9, 5.5, .9, lit(0x5a5a5a), x, 2.75, -4.6);          // pillars
  box(1, .25, 1, flat(RED), x, .12, -4.6);
  for (const z of [-2, 2.4, 9]) {                           // fluorescent tubes, slightly skewed like the reference
    const tube = box(2.4, .08, .3, flat(0xffffff), x + 1.5, 5.35, z);
    tube.rotation.y = .25;
  }
}

// ---- Billboard: red/white rings + the current menu word, redrawn while visible ----
const board = document.createElement("canvas");
board.width = 1024; board.height = 512;
const boardCtx = board.getContext("2d");
const boardTex = new THREE.CanvasTexture(board);
boardTex.colorSpace = THREE.SRGBColorSpace;
const billboard = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: boardTex }));
billboard.position.set(0, 3, -6.8);
scene.add(billboard);
box(11.4, 5.9, .2, lit(0xe8e8e8), 0, 3, -6.92);
let boardWord = "MUTATION";
let boardTime = 0;
let lastBoardTime;
let lastBoardWord;
function drawBoard(t) {
  const g = boardCtx, w = board.width, h = board.height;
  g.fillStyle = "#e60012"; g.fillRect(0, 0, w, h);
  const step = 46, shift = (t * 40) % (step * 2);
  for (let r = 760 + shift; r > 0; r -= step) {
    g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    g.fillStyle = Math.round((r - shift) / step) % 2 ? "#e60012" : "#fffaf2";
    g.fill();
  }
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(-.12);
  const size = Math.min(230, 1500 / boardWord.length);
  g.font = `900 ${size}px "Passion One", Impact, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = size * .22; g.strokeStyle = "#090909"; g.strokeText(boardWord, 0, 0);
  g.fillStyle = "#fffaf2"; g.fillText(boardWord, 0, 0);
  g.restore();
  boardTex.needsUpdate = true;
}
billboard.onBeforeRender = () => {
  if (boardTime === lastBoardTime && boardWord === lastBoardWord) return;
  drawBoard(boardTime);
  lastBoardTime = boardTime;
  lastBoardWord = boardWord;
};
document.fonts.load('900 100px "Passion One"').then(() => {
  lastBoardWord = undefined;
  requestStationFrame();
});

// ---- Departure board with a live clock ----
const clockCanvas = document.createElement("canvas");
clockCanvas.width = 256; clockCanvas.height = 96;
const clockTex = new THREE.CanvasTexture(clockCanvas);
clockTex.colorSpace = THREE.SRGBColorSpace;
const clock = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .9), new THREE.MeshBasicMaterial({ map: clockTex }));
clock.position.set(8, 4.3, 1.5);
clock.rotation.y = -.5;
scene.add(clock);
box(.06, .8, .06, lit(0x444444), 8, 5.1, 1.5);
let lastClockLabel;
function drawClock() {
  const label = new Date().toTimeString().slice(0, 5);
  if (label === lastClockLabel) return;
  lastClockLabel = label;
  const g = clockCanvas.getContext("2d");
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, 256, 96);
  g.fillStyle = "#e60012"; g.fillRect(0, 0, 256, 22);
  g.font = "bold 16px monospace"; g.fillStyle = "#fffaf2"; g.fillText("NEXT  DNA LINE", 10, 16);
  g.font = "bold 50px monospace"; g.fillStyle = "#39ff6a";
  g.fillText(label, 18, 78);
  g.fillStyle = "#e60012"; g.fillText("M", 200, 78);
  clockTex.needsUpdate = true;
  requestStationFrame();
}

// ---- Red benches ----
const benchRed = flat(0xc8000f);
for (const [x, z, rot] of [[9, -3, 0], [14, -3, 0], [-14, -3, 0], [20, 1, -Math.PI / 2]]) {
  const bench = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    box(.8, .12, .7, benchRed, i * .9, .55, 0, bench);
    box(.8, .9, .12, benchRed, i * .9, 1, -.32, bench).rotation.x = -.15;
  }
  box(3.6, .5, .1, lit(0x222222), 1.35, .27, 0, bench);
  bench.position.set(x, 0, z);
  bench.rotation.y = rot;
  batchBoxes(bench);
  scene.add(bench);
}

// ---- Trains: white cars, red stripe, dark windows ----
function makeTrain(cars) {
  const train = new THREE.Group();
  const body = lit(0xe6e6e6), dark = flat(0x111111), roof = lit(0x9a9a9a);
  for (let c = 0; c < cars; c++) {
    const car = new THREE.Group();
    car.position.x = c * 13.2;
    box(13, 3.3, 3, body, 0, 1.65, 0, car);
    box(13.02, .45, 3.02, flat(RED), 0, 1.1, 0, car);
    box(13.02, .12, 3.02, flat(RED), 0, 2.65, 0, car);
    box(12.6, .3, 2.6, roof, 0, 3.4, 0, car);
    for (let w = -5; w <= 5; w += 2.5) {
      box(1.6, 1, 3.04, dark, w, 2.05, 0, car);
    }
    for (const d of [-3.75, 3.75]) box(1.2, 2.4, 3.05, lit(0xbdbdbd), d, 1.6, 0, car);
    batchBoxes(car);
    train.add(car);
  }
  // rounded-ish nose so the end reads as a cab
  const nose = box(.8, 3.1, 2.8, body, -6.9, 1.6, 0, train);
  box(.82, .9, 2.2, dark, -6.92, 2.2, 0, train);
  nose.scale.set(1, 1, 1);
  batchBoxes(train);
  scene.add(train);
  return train;
}
const parked = makeTrain(3);
parked.position.set(-30, -1.1, 6.9);
const passing = makeTrain(4);
passing.position.set(60, -1.1, 10.9);
const passSpeed = 22, passLength = 4 * 13.2;

// Platform barriers (people lean / sit on them, like the reference)
for (const x of [-7, 3, 15]) {
  const barrier = new THREE.Group();
  box(2.6, .08, .08, lit(0xe0e0e0), 0, 1, 0, barrier);
  box(2.6, .08, .08, lit(0xe0e0e0), 0, .5, 0, barrier);
  for (const bx of [-1.25, 1.25]) box(.08, 1.05, .08, lit(0xe0e0e0), bx, .52, 0, barrier);
  box(2.4, .25, .03, flat(RED), 0, .75, 0, barrier);
  barrier.position.set(x, 0, 4.2);
  batchBoxes(barrier, true);
  scene.add(barrier);
}
batchBoxes(scene);

// ---- One model per character, with a dedicated shot for each menu option ----
const loader = new GLTFLoader();
const mixers = [];
const characterModels = new Map();

// [file, x, z, facing, size]
const CAST = [
  ["ren", -8, 0, .23, 1],
  ["ann", 0, -1.25, .38, .95],
  ["akechi", 8, -.25, .2, 1]
];

function prepare(model) {
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.frustumCulled = false; // skinned bounds go stale while animating
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      if (material.map) {
        material.map.anisotropy = anisotropy;
        material.map.magFilter = THREE.LinearFilter;
        material.map.needsUpdate = true;
      }
    }
  });
}
// scale so the posed model is `height` tall and stands on y = 0
// The files are already in metres with feet at y = 0, so only a size tweak is applied.
// (Box3.setFromObject misreads these rigs and lifted everyone off the floor.)
function fit(model, size) {
  model.scale.multiplyScalar(size);
  const holder = new THREE.Group();
  holder.add(model);
  return holder;
}

const load = (name) => new Promise((resolve, reject) => loader.load(`models/${name}.glb`, resolve, undefined, reject));
Promise.all(["ren", "ann", "akechi", "morgana"].map(load)).then(([ren, ann, akechi, morgana]) => {
  const sources = { ren, ann, akechi };
  for (const [name, x, z, face, size] of CAST) {
    const model = sources[name].scene;
    prepare(model);
    const mixer = new THREE.AnimationMixer(model);
    const clip = sources[name].animations[0];
    if (clip) {
      const action = mixer.clipAction(clip).play();
      action.time = Math.random() * clip.duration; // nobody breathes in sync
      action.timeScale = .85 + Math.random() * .3;
      mixer.update(0);
    }
    const holder = fit(model, size);
    holder.position.set(x, 0, z);
    holder.rotation.y = face;
    characterModels.set(name, holder);
    if (clip) mixers.push({ mixer, holder });
    scene.add(holder);
  }
  // the cat sits up on the departure board, like the reference
  prepare(morgana.scene);
  const cat = fit(morgana.scene, .025); // this file is ~40x too big
  cat.position.set(8, 4.75, 1.5);
  cat.rotation.y = -.5;
  characterModels.set("morgana", cat);
  scene.add(cat);
  retarget();
}).catch((error) => console.error("Station models failed to load", error));

function animateCast(dt) {
  for (const { mixer, holder } of mixers) {
    if (holder.visible) mixer.update(dt);
  }
}

// ---- Camera shots: title wide, one per menu item ----
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const characterShot = ([, x, z]) => ({ pos: v(x + 1.25, 1.32, z + 3.5), look: v(x - 1.05, 1.02, z) });
const shots = {
  title: { pos: v(-10.5, 1.4, 2.6), look: v(4, 1.7, .2) },
  menu: CAST.map(characterShot)
};
const words = ["STORY", "ENERGIZER", "CREDITS"];
const target = { pos: shots.title.pos.clone(), look: shots.title.look.clone() };
const current = { pos: target.pos.clone(), look: target.look.clone() };
let stationFrame = 0;
let lastFrameTime;
let elapsed = 0;

function requestStationFrame() {
  if (!stationFrame && !canvas.hidden && !document.hidden) {
    stationFrame = requestAnimationFrame(frame);
  }
}

function syncStationFrames() {
  if (canvas.hidden || document.hidden) {
    cancelAnimationFrame(stationFrame);
    stationFrame = 0;
    lastFrameTime = undefined;
    return;
  }
  drawClock();
  requestStationFrame();
}

function retarget() {
  const mode = presentation.dataset.mode;
  let selectedCharacter = null;
  let shot = shots.title;
  boardWord = "MUTATION";
  if (mode === "menu") {
    const index = Math.max(0, menuButtons.findIndex(button => button.hasAttribute("data-current")));
    selectedCharacter = CAST[index][0];
    boardWord = words[index];
    shot = shots.menu[index];
  }
  for (const [name, model] of characterModels) {
    model.visible = selectedCharacter === null || name === selectedCharacter;
  }
  target.pos.copy(shot.pos);
  target.look.copy(shot.look);
  canvas.hidden = !["title", "menu"].includes(mode);
  syncStationFrames();
}
new MutationObserver(retarget).observe(presentation, { attributes: true, subtree: true, attributeFilter: ["data-mode", "data-current"] });
retarget();
current.pos.copy(target.pos); current.look.copy(target.look);

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, 2880 / innerWidth, 1620 / innerHeight));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  requestStationFrame();
}
addEventListener("resize", resize);
resize();
document.addEventListener("visibilitychange", syncStationFrames);
reducedMotion.addEventListener("change", () => {
  lastFrameTime = undefined;
  requestStationFrame();
});
setInterval(() => {
  if (!canvas.hidden && !document.hidden) drawClock();
}, 10000);

function frame(time) {
  stationFrame = 0;
  if (canvas.hidden || document.hidden) return;
  const dt = lastFrameTime === undefined ? 0 : Math.min((time - lastFrameTime) / 1000, .1);
  lastFrameTime = time;
  const still = reducedMotion.matches;
  const isMenu = presentation.dataset.mode === "menu";

  // ease toward the shot; snap when motion is reduced
  const k = still ? 1 : 1 - Math.exp(-dt * (isMenu ? 5.4 : 3.2));
  current.pos.lerp(target.pos, k);
  current.look.lerp(target.look, k);
  camera.position.copy(current.pos);
  const fov = isMenu ? (camera.aspect < 1 ? 64 : 47) : 78;
  camera.fov = THREE.MathUtils.lerp(camera.fov, fov, k);
  camera.updateProjectionMatrix();
  const t = elapsed;
  if (!still) {
    const mx = parseFloat(menu.style.getPropertyValue("--mx")) || 0;
    const my = parseFloat(menu.style.getPropertyValue("--my")) || 0;
    const drift = isMenu ? .28 : 1;
    camera.position.x += (Math.sin(t * .23) * .6 + mx * .8) * drift;
    camera.position.y += (Math.sin(t * .37) * .12 - my * .4) * drift;
    camera.position.z += Math.cos(t * .19) * .3 * drift;
  }
  camera.lookAt(current.look);
  if (!still) camera.rotation.z += Math.sin(t * .31) * .015;

  if (!still) {
    animateCast(dt);
    passing.position.x -= passSpeed * dt;
    if (passing.position.x < -LENGTH / 2 - passLength - 10) passing.position.x = LENGTH / 2 + 30;
    boardTime = t;
    elapsed += dt;
  }
  renderer.render(scene, camera);
  if (!still) requestStationFrame();
}
