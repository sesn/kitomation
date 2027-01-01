import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// --- Constants (LDraw units: 1 stud = 20 LDU, 1 plate = 8 LDU, 1 brick = 24 LDU) ---
const STUD = 20;
const PLATE = 8;
const STUD_R = 6.0;
const STUD_H = 4.2;

// Dimensions & shapes for all 51 parts in Architect 3128
// LDraw convention: long axis is X (w), short axis is Z (d), origin is top surface (stud base).
const PART_SPECS = {
  "11153": { w: 4, d: 1, h: 2, shape: "slope", name: "Curved Slope 1×4" },
  "11212": { w: 3, d: 3, h: 1, shape: "plate", name: "Plate 3×3" },
  "11477": { w: 2, d: 1, h: 2, shape: "slope", name: "Curved Slope 1×2" },
  "15068": { w: 2, d: 2, h: 2, shape: "slope", name: "Curved Slope 2×2" },
  "16091": { w: 1, d: 1, h: 1, shape: "plate", name: "Panel / Bracket 1×1" },
  "2412b": { w: 2, d: 1, h: 1, shape: "grille", name: "Grille Tile 1×2" },
  "2431":  { w: 4, d: 1, h: 1, shape: "tile", name: "Tile 1×4" },
  "2456":  { w: 6, d: 2, h: 3, shape: "brick", name: "Brick 2×6" },
  "3004":  { w: 2, d: 1, h: 3, shape: "brick", name: "Brick 1×2" },
  "3005":  { w: 1, d: 1, h: 3, shape: "brick", name: "Brick 1×1" },
  "3020":  { w: 4, d: 2, h: 1, shape: "plate", name: "Plate 2×4" },
  "3021":  { w: 3, d: 2, h: 1, shape: "plate", name: "Plate 2×3" },
  "3022":  { w: 2, d: 2, h: 1, shape: "plate", name: "Plate 2×2" },
  "3023":  { w: 2, d: 1, h: 1, shape: "plate", name: "Plate 1×2" },
  "3024":  { w: 1, d: 1, h: 1, shape: "plate", name: "Plate 1×1" },
  "3031":  { w: 4, d: 4, h: 1, shape: "plate", name: "Plate 4×4" },
  "3032":  { w: 6, d: 4, h: 1, shape: "plate", name: "Plate 4×6" },
  "3036":  { w: 8, d: 6, h: 1, shape: "plate", name: "Plate 6×8" },
  "30414": { w: 4, d: 1, h: 3, shape: "brick", name: "Brick 1×4 w/ Studs" },
  "3070b": { w: 1, d: 1, h: 1, shape: "tile", name: "Tile 1×1" },
  "3460":  { w: 8, d: 1, h: 1, shape: "plate", name: "Plate 1×8" },
  "3622":  { w: 3, d: 1, h: 3, shape: "brick", name: "Brick 1×3" },
  "3666":  { w: 6, d: 1, h: 1, shape: "plate", name: "Plate 1×6" },
  "3700":  { w: 2, d: 1, h: 3, shape: "technic", name: "Axle Brick 1×2" },
  "3710":  { w: 4, d: 1, h: 1, shape: "plate", name: "Plate 1×4" },
  "3749":  { w: 1.6, d: 0.4, h: 0.4, shape: "axle", name: "Axle Pin" },
  "3795":  { w: 6, d: 2, h: 1, shape: "plate", name: "Plate 2×6" },
  "4079":  { w: 2, d: 2, h: 3, shape: "seat", name: "Seat 2×2" },
  "4176":  { w: 6, d: 2, h: 2, shape: "slope", name: "Slope 2×6" },
  "41769": { w: 4, d: 2, h: 1, shape: "wedge", name: "Wedge Plate 2×4 R" },
  "41770": { w: 4, d: 2, h: 1, shape: "wedge", name: "Wedge Plate 2×4 L" },
  "4282":  { w: 16, d: 2, h: 1, shape: "plate", name: "Plate 2×16" },
  "4286":  { w: 3, d: 1, h: 3, shape: "slope", name: "Slope 1×3" },
  "47753": { w: 4, d: 4, h: 3, shape: "slope", name: "Wedge Slope 4×4" },
  "4868b": { w: 2, d: 1, h: 2, shape: "round", name: "Jet Engine" },
  "4869":  { w: 2, d: 1, h: 2, shape: "round", name: "Engine Nozzle" },
  "50943": { w: 2, d: 2, h: 1, shape: "plate", name: "Slope Scoop 2×2" },
  "50950": { w: 3, d: 1, h: 2, shape: "slope", name: "Curved Slope 1×3" },
  "54200": { w: 1, d: 1, h: 2, shape: "slope", name: "Cheese Slope 1×1" },
  "55982": { w: 1.8, d: 1.8, h: 1.8, shape: "wheel", name: "Wheel Rim" },
  "60481": { w: 2, d: 1, h: 6, shape: "slope", name: "Slope 65° 2×1×2" },
  "60581": { w: 4, d: 1, h: 3, shape: "brick", name: "Panel 1×4×3" },
  "61409": { w: 2, d: 1, h: 2, shape: "grille", name: "Grille Slope 1×2" },
  "6141":  { w: 1, d: 1, h: 1, shape: "round", name: "Round Plate 1×1" },
  "62361": { w: 4, d: 2, h: 1, shape: "plate", name: "Mudguard Arch" },
  "62701": { w: 2, d: 2, h: 1, shape: "plate", name: "Engine Intake" },
  "63864": { w: 3, d: 1, h: 1, shape: "tile", name: "Tile 1×3" },
  "6541":  { w: 1, d: 1, h: 3, shape: "technic", name: "Technic Brick 1×1" },
  "85984": { w: 2, d: 1, h: 2, shape: "slope", name: "Slope 1×2" },
  "87580": { w: 2, d: 2, h: 1, shape: "jumper", name: "Jumper Plate 2×2" },
  "92402": { w: 2.8, d: 2.8, h: 2.2, shape: "tire", name: "Tire" },
};

// --- Sound Engine (Web Audio API) ---
let soundEnabled = true;
let audioCtx = null;
function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function playSnapSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.065);
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}
function playFanfare() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const now = ctx.currentTime + i * 0.1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  });
}
function playBoingSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.15);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.19);
}

// --- Confetti ---
function launchConfetti(count = 48) {
  const layer = document.getElementById("confetti-layer");
  const colors = ["#ff4d5a", "#ffca28", "#0099ff", "#22c55e", "#8b5cf6", "#ff7f11"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = `${30 + Math.random() * 40}%`;
    el.style.top = `${35 + Math.random() * 20}%`;
    el.style.background = colors[i % colors.length];
    el.style.setProperty("--dx", `${(Math.random() - 0.5) * 650}px`);
    el.style.setProperty("--dy", `${-220 + Math.random() * 540}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 720}deg`);
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1900);
  }
}

// --- Three.js Scene Setup ---
const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd8f3ff);
scene.fog = new THREE.Fog(0xd8f3ff, 900, 2600);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 10, 5000);
camera.position.set(280, 220, 320);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
  logarithmicDepthBuffer: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
container.appendChild(renderer.domElement);

// Single shared studio environment map (reused by main scene, manual & thumbnails!)
const pmrem = new THREE.PMREMGenerator(renderer);
const sharedEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = sharedEnvTex;
scene.environmentIntensity = 0.25;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 80;
controls.maxDistance = 1200;

// Balanced Studio Lighting (rich, saturated colors)
scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.65));
const sun = new THREE.DirectionalLight(0xfffdf7, 1.1);
sun.position.set(320, 540, 300);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 50;
sun.shadow.camera.far = 1600;
const d = 380;
sun.shadow.camera.left = -d;
sun.shadow.camera.right = d;
sun.shadow.camera.top = d;
sun.shadow.camera.bottom = -d;
scene.add(sun);

const rim = new THREE.DirectionalLight(0xcde7ff, 0.35);
rim.position.set(-280, 220, -240);
scene.add(rim);

// Toybox floor grid
const floorGeo = new THREE.CircleGeometry(900, 64);
const floorMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.9 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(900, 45, 0xbae6fd, 0xdbeafe);
grid.position.y = 0.5;
scene.add(grid);

const modelGroup = new THREE.Group();
scene.add(modelGroup);

// --- Brick Geometry Builder (shared GPU caches = identical quality, far less memory) ---
const studGeo = new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, 16);
const matCache = new Map();
const geoCache = new Map();
const edgeGeoCache = new Map();
const edgeMatCache = new Map();

function getCachedGeo(key, factory) {
  if (!geoCache.has(key)) geoCache.set(key, factory());
  return geoCache.get(key);
}
function getCachedEdgeGeo(key, sourceGeo) {
  if (!edgeGeoCache.has(key)) edgeGeoCache.set(key, new THREE.EdgesGeometry(sourceGeo));
  return edgeGeoCache.get(key);
}
function getEdgeMat(kind) {
  if (!edgeMatCache.has(kind)) {
    const cfg =
      kind === "ghost"
        ? { color: 0x15803d, opacity: 0.85 }
        : kind === "dark"
        ? { color: 0xffffff, opacity: 0.28 }
        : { color: 0x0f172a, opacity: 0.2 };
    edgeMatCache.set(kind, new THREE.LineBasicMaterial({ ...cfg, transparent: true }));
  }
  return edgeMatCache.get(kind);
}

function getMaterial(colorId, colors, isGhost = false) {
  const key = `${colorId}-${isGhost ? "g" : "s"}`;
  if (matCache.has(key)) return matCache.get(key);
  const info = colors[String(colorId)] || { hex: "#94a3b8", alpha: 1.0 };
  const baseColor = new THREE.Color(info.hex);
  const mat = isGhost
    ? new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.42,
        emissive: 0x16a34a,
        emissiveIntensity: 0.65,
      })
    : new THREE.MeshPhysicalMaterial({
        color: baseColor,
        roughness: info.alpha < 1 ? 0.08 : 0.28,
        metalness: colorId === 179 ? 0.65 : 0.02,
        clearcoat: info.alpha < 1 ? 0.85 : 0.35,
        clearcoatRoughness: info.alpha < 1 ? 0.08 : 0.2,
        transparent: info.alpha < 1,
        opacity: info.alpha,
      });
  matCache.set(key, mat);
  return mat;
}

function createBrickMesh(partObj, colors, isGhost = false) {
  const spec = PART_SPECS[partObj.part] || { w: 1, d: 2, h: 1, shape: "plate", name: partObj.part };
  const group = new THREE.Group();
  const mat = getMaterial(partObj.color, colors, isGhost);
  const isDark = partObj.color === 0;
  const edgeMat = getEdgeMat(isGhost ? "ghost" : isDark ? "dark" : "light");

  const w = spec.w * STUD - 0.8;
  const d = spec.d * STUD - 0.8;
  const h = spec.h * PLATE - 0.6;

  if (spec.shape === "tire") {
    const tireGeo = getCachedGeo(`tire-${w}-${h}`, () => new THREE.CylinderGeometry(w * 0.55, w * 0.55, h * 0.9, 24));
    const mesh = new THREE.Mesh(tireGeo, mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.castShadow = !isGhost;
    group.add(mesh);
  } else if (spec.shape === "wheel") {
    const wheelGeo = getCachedGeo(`wheel-${w}-${h}`, () => new THREE.CylinderGeometry(w * 0.46, w * 0.46, h * 0.85, 20));
    const mesh = new THREE.Mesh(wheelGeo, mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.castShadow = !isGhost;
    group.add(mesh);
  } else if (spec.shape === "round") {
    const cylGeo = getCachedGeo(`round-${w}-${h}`, () => new THREE.CylinderGeometry(w * 0.48, w * 0.48, h, 20));
    const mesh = new THREE.Mesh(cylGeo, mat);
    mesh.position.y = -h / 2;
    mesh.castShadow = !isGhost;
    group.add(mesh);
  } else if (spec.shape === "axle") {
    const axGeo = getCachedGeo(`axle-${d}`, () => new THREE.CylinderGeometry(3.2, 3.2, d, 12));
    const mesh = new THREE.Mesh(axGeo, mat);
    mesh.rotation.x = Math.PI / 2;
    group.add(mesh);
  } else {
    // Standard brick / plate / tile / grille / slope / wedge / seat
    // In LDraw, origin y=0 is the TOP surface (stud base); body extends down (-Y in Three.js).
    const boxKey = `box-${w}-${h}-${d}`;
    const bodyGeo = getCachedGeo(boxKey, () => new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(bodyGeo, mat);
    mesh.position.y = -h / 2;
    mesh.castShadow = !isGhost;
    mesh.receiveShadow = !isGhost;
    group.add(mesh);

    const wire = new THREE.LineSegments(getCachedEdgeGeo(boxKey, bodyGeo), edgeMat);
    wire.position.y = -h / 2;
    group.add(wire);

    // Add studs on top for bricks/plates/technic/jumper/wedge
    if (["brick", "plate", "technic", "wedge"].includes(spec.shape)) {
      const sxCount = Math.max(1, Math.round(spec.w));
      const szCount = Math.max(1, Math.round(spec.d));
      for (let ix = 0; ix < sxCount; ix++) {
        for (let iz = 0; iz < szCount; iz++) {
          const stud = new THREE.Mesh(studGeo, mat);
          stud.position.set(
            (ix - (sxCount - 1) / 2) * STUD,
            STUD_H / 2,
            (iz - (szCount - 1) / 2) * STUD
          );
          group.add(stud);
        }
      }
    } else if (spec.shape === "jumper") {
      const stud = new THREE.Mesh(studGeo, mat);
      stud.position.set(0, STUD_H / 2, 0);
      group.add(stud);
    } else if (spec.shape === "grille") {
      const barGeo = getCachedGeo(`grille-${d}`, () => new THREE.BoxGeometry(2.2, 1.5, d - 2));
      for (let i = -2; i <= 2; i++) {
        const bar = new THREE.Mesh(barGeo, mat);
        bar.position.set(i * 6.2, 0.7, 0);
        group.add(bar);
      }
    }
  }

  // Convert LDraw transform (Y-down) to Three.js (Y-up)
  const [x, y, z] = partObj.pos;
  const r = partObj.rot;
  const m = new THREE.Matrix4().set(
    r[0], -r[1],  r[2],  x,
   -r[3],  r[4], -r[5], -y,
    r[6], -r[7],  r[8],  z,
    0,     0,     0,     1
  );
  group.applyMatrix4(m);
  // Subtle inset matching the LDraw contact screen (eliminates coplanar z-fighting)
  if (!isGhost && (spec.shape === "slope" || spec.shape === "wedge")) {
    group.scale.multiplyScalar(0.992);
  }
  group.userData = { basePos: group.position.clone(), baseScale: group.scale.clone(), isGhost };
  return group;
}

// --- App State ---
let CATALOG = null;
let DATA = null;
let currentKitId = null;
let currentModel = null;
let currentStep = 1;
let mode = "guide"; // "guide" | "build"
let animStyle = "drop"; // "drop" | "fly" | "pop" | "spiral"
let isPlaying = false;
let playSpeed = 1;
let playTimer = null;
let exploded = false;
let stars = 0;
let buildMode = "click"; // "click" (default) | "search"
let pickedCorrectBrick = false;
let ghostMeshes = [];
const partThumbCache = new Map();
const placedMeshes = []; // array of arrays per step
const animations = []; // active brick animations

// --- UI Refs ---
const $ = (id) => document.getElementById(id);

function loadModel(model) {
  stopPlay();
  currentModel = model;
  currentStep = 1;
  exploded = false;
  $("btn-explode").classList.remove("active");
  $("celebrate-banner").classList.add("hidden");

  // Clear previous scene meshes
  while (modelGroup.children.length) modelGroup.remove(modelGroup.children[0]);
  placedMeshes.length = 0;
  ghostMeshes = [];
  animations.length = 0;

  // Build all step meshes (hidden until shown)
  model.steps.forEach((stepObj) => {
    const meshes = stepObj.parts.map((p) => {
      const m = createBrickMesh(p, DATA.colors, false);
      m.visible = false;
      modelGroup.add(m);
      return m;
    });
    placedMeshes.push(meshes);
  });

  // Center the model on the floor
  const fullBox = new THREE.Box3();
  placedMeshes.flat().forEach((m) => {
    m.visible = true;
    fullBox.expandByObject(m);
    m.visible = false;
  });
  const center = fullBox.getCenter(new THREE.Vector3());
  const minY = fullBox.min.y;
  modelGroup.position.set(-center.x, -minY + 1, -center.z);

  // Update UI
  $("model-emoji").textContent = model.emoji;
  $("model-name").textContent = model.name;
  $("step-slider").max = model.totalSteps;
  $("step-total").textContent = model.totalSteps;
  $("parts-title").textContent = `${model.emoji} ${model.name} Parts`;

  // Section jump pills
  const secWrap = $("section-pills");
  secWrap.innerHTML = "";
  model.sections.forEach((sec) => {
    const btn = document.createElement("button");
    btn.className = "section-jump";
    btn.textContent = sec.name;
    btn.onclick = () => goToStep(sec.startStep);
    secWrap.appendChild(btn);
  });

  // Parts drawer list
  const partsList = $("parts-list");
  partsList.innerHTML = "";
  model.inventory.forEach((item) => {
    const row = document.createElement("div");
    row.className = "part-row";
    const colorHex = findColorHexByName(item.colour);
    row.innerHTML = `
      <span class="swatch" style="background:${colorHex}"></span>
      <span>${item.name}</span>
      <span class="qty">×${item.qty}</span>
    `;
    partsList.appendChild(row);
  });

  // Mark active in gallery
  document.querySelectorAll(".model-card").forEach((c) => {
    c.classList.toggle("active", c.dataset.id === model.id);
  });

  resetCamera();
  goToStep(mode === "build" ? 0 : 1, false);
}

function findColorHexByName(name) {
  const lower = (name || "").toLowerCase();
  for (const c of Object.values(DATA.colors)) {
    if (c.name.toLowerCase() === lower) return c.hex;
  }
  return "#94a3b8";
}

function clearGhosts() {
  ghostMeshes.forEach((g) => modelGroup.remove(g));
  ghostMeshes = [];
}

function animateDropIn(mesh) {
  mesh.userData.animStart = performance.now();
  mesh.userData.animStyle = animStyle;
  mesh.userData.baseRot = mesh.userData.baseRot || mesh.rotation.clone();
  animations.push(mesh);
}

function goToStep(stepNum, withSound = true) {
  if (!currentModel) return;
  const maxStep = currentModel.totalSteps;
  const target = Math.max(0, Math.min(maxStep, stepNum));
  const prev = currentStep;
  currentStep = target;

  clearGhosts();

  // Clear any in-flight drop animations when scrubbing/jumping so bricks never look stuck floating
  if (Math.abs(target - prev) !== 1 || target < prev) {
    for (let i = animations.length - 1; i >= 0; i--) {
      const m = animations[i];
      m.position.copy(m.userData.basePos);
      m.scale.copy(m.userData.baseScale);
      if (m.userData.baseRot) m.rotation.copy(m.userData.baseRot);
    }
    animations.length = 0;
  }

  placedMeshes.forEach((stepMeshes, idx) => {
    const s = idx + 1;
    stepMeshes.forEach((m) => {
      const shouldShow = s <= currentStep;
      if (shouldShow && !m.visible && s > prev && target - prev === 1) {
        m.visible = true;
        animateDropIn(m);
      } else {
        m.visible = shouldShow;
        if (shouldShow && !exploded) {
          m.position.copy(m.userData.basePos);
          m.scale.copy(m.userData.baseScale);
        }
      }
    });
  });

  if (exploded) applyExplode();

  // Update readout
  const displayStep = Math.max(1, currentStep);
  const stepObj = currentModel.steps[Math.min(displayStep - 1, maxStep - 1)];
  $("step-current").textContent = currentStep;
  $("step-slider").value = Math.max(1, currentStep);
  $("progress-fill").style.width = `${(currentStep / maxStep) * 100}%`;
  $("section-chip").textContent = stepObj ? stepObj.section : "Done";
  $("part-counter").textContent = `Step ${currentStep} / ${maxStep}`;

  document.querySelectorAll(".section-jump").forEach((b) => {
    b.classList.toggle("active", stepObj && b.textContent === stepObj.section);
  });

  if (withSound && currentStep > prev) playSnapSound();

  // Virtual build tray & ghost preview
  if (mode === "build") {
    setupBuildTray();
  } else {
    $("build-tray").classList.add("hidden");
  }

  // Celebration when finished
  if (currentStep === maxStep && maxStep > 0 && prev < maxStep) {
    stars += 3;
    $("star-count").querySelector("span").textContent = stars;
    playFanfare();
    launchConfetti(70);
    $("celebrate-model").textContent = currentModel.name;
    $("celebrate-banner").classList.remove("hidden");
    stopPlay();
  }
}

function renderPartThumbDataUrl(partId, colorId) {
  const key = `${partId}-${colorId}`;
  if (partThumbCache.has(key)) return partThumbCache.get(key);
  const s = makeManualScene();
  const blackMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#334155"),
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
  });
  const studRimGeo = new THREE.EdgesGeometry(new THREE.CylinderGeometry(STUD_R, STUD_R, 0.1, 18));
  const rimDark = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
  const rimLight = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.25 });
  const mesh = makeManualBrickMesh(
    { part: partId, color: Number(colorId), pos: [0, 0, 0], rot: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
    blackMat, studRimGeo, rimDark, rimLight
  );
  s.add(mesh);
  mesh.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mesh);
  const camDir = new THREE.Vector3(-1, 0.72, 1.1).normalize();
  const cam = fitOrthoCameraToBox(box, 4 / 3, camDir, 1.25);
  const r = getManualRenderer(168, 126);
  r.render(s, cam);
  const url = r.domElement.toDataURL("image/png");
  partThumbCache.set(key, url);
  return url;
}

function setupBuildTray() {
  const tray = $("build-tray");
  const trayItems = $("tray-items");
  pickedCorrectBrick = false;
  if (!currentModel || currentStep >= currentModel.totalSteps) {
    tray.classList.add("hidden");
    return;
  }
  tray.classList.remove("hidden");
  trayItems.innerHTML = "";

  const nextStepObj = currentModel.steps[currentStep];
  const targetPart = nextStepObj.parts[0];
  const targetSpec = PART_SPECS[targetPart.part] || { name: targetPart.part };
  const targetColor = DATA.colors[String(targetPart.color)] || { name: "Brick", hex: "#94a3b8" };

  // Add pulsing ghost meshes (bright immediately in Click mode, subtle in Search & Snap mode)
  nextStepObj.parts.forEach((p) => {
    const g = createBrickMesh(p, DATA.colors, true);
    g.traverse((c) => {
      if (c.isMesh && c.material) {
        c.material = c.material.clone();
        c.material.opacity = buildMode === "click" ? 0.52 : 0.2;
        c.material.emissiveIntensity = buildMode === "click" ? 0.85 : 0.25;
      }
    });
    modelGroup.add(g);
    ghostMeshes.push(g);
  });

  // Build the FULL Parts Board: every unique (part, color) in this model with REMAINING count!
  const remainingMap = new Map();
  for (let s = currentStep; s < currentModel.steps.length; s++) {
    currentModel.steps[s].parts.forEach((p) => {
      const key = `${p.part}|${p.color}`;
      const existing = remainingMap.get(key);
      if (existing) existing.qty += 1;
      else remainingMap.set(key, { part: p.part, color: p.color, qty: 1 });
    });
  }
  const boardPieces = Array.from(remainingMap.values()).sort((a, b) => {
    const an = (PART_SPECS[a.part]?.name || a.part);
    const bn = (PART_SPECS[b.part]?.name || b.part);
    return an.localeCompare(bn) || a.color - b.color;
  });

  const targetKey = `${targetPart.part}|${targetPart.color}`;
  $("tray-message").textContent =
    buildMode === "click"
      ? `Step ${currentStep + 1} · Click ${targetColor.name} ${targetSpec.name} or the green spot!`
      : `Step ${currentStep + 1} · ① Find & pick ${nextStepObj.parts.length}× ${targetColor.name} ${targetSpec.name} (${boardPieces.length} left)`;

  boardPieces.forEach((bp) => {
    const isCorrect = `${bp.part}|${bp.color}` === targetKey;
    const sp = PART_SPECS[bp.part] || { name: bp.part };
    const col = DATA.colors[String(bp.color)] || { name: "Brick", hex: "#94a3b8" };
    const btn = document.createElement("button");
    btn.className = "tray-card";
    if (isCorrect) btn.dataset.correct = "1";
    const thumbUrl = renderPartThumbDataUrl(bp.part, bp.color);
    btn.innerHTML = `
      <span class="tray-qty">×${bp.qty}</span>
      <img class="tray-thumb" src="${thumbUrl}" alt="${sp.name}" />
      <div style="text-align:left;line-height:1.15;">
        <div style="font-size:0.82rem;font-weight:700;">${sp.name}</div>
        <div style="font-size:0.7rem;color:#64748b;">${col.name}</div>
      </div>
    `;
    btn.onclick = () => {
      if (isCorrect) {
        if (buildMode === "click") {
          stars += 1;
          $("star-count").querySelector("span").textContent = stars;
          launchConfetti(14);
          goToStep(currentStep + 1, true);
          return;
        }
        pickedCorrectBrick = true;
        playSnapSound();
        document.querySelectorAll(".tray-card").forEach((c) => c.classList.remove("selected", "hint"));
        btn.classList.add("selected");
        $("tray-message").textContent = `✅ Picked ${col.name} ${sp.name}! ② Now click the glowing green spot on the board to snap it on!`;
        ghostMeshes.forEach((g) => {
          g.traverse((c) => {
            if (c.isMesh && c.material) {
              c.material.opacity = 0.58;
              c.material.emissiveIntensity = 0.95;
            }
          });
        });
      } else {
        playBoingSound();
        btn.style.borderColor = "#ff4d5a";
        setTimeout(() => { if (!btn.classList.contains("selected")) btn.style.borderColor = ""; }, 650);
        $("tray-message").textContent = `Not that one! Keep searching for ${targetColor.name} ${targetSpec.name} 🔍`;
      }
    };
    trayItems.appendChild(btn);
  });
}

function applyExplode() {
  placedMeshes.flat().forEach((m) => {
    if (!m.visible) return;
    if (exploded) {
      m.position.copy(m.userData.basePos).multiplyScalar(1.45);
    } else {
      m.position.copy(m.userData.basePos);
    }
  });
}

function startPlay() {
  if (!currentModel) return;
  if (currentStep >= currentModel.totalSteps) goToStep(1, false);
  isPlaying = true;
  $("btn-play").textContent = "⏸ Pause";
  $("btn-play").classList.add("playing");
  const tick = () => {
    if (!isPlaying) return;
    if (currentStep < currentModel.totalSteps) {
      goToStep(currentStep + 1, true);
      playTimer = setTimeout(tick, Math.round(750 / playSpeed));
    } else {
      stopPlay();
    }
  };
  playTimer = setTimeout(tick, 300);
}

function stopPlay() {
  isPlaying = false;
  clearTimeout(playTimer);
  $("btn-play").textContent = "▶ Play";
  $("btn-play").classList.remove("playing");
}

function resetCamera() {
  camera.position.set(290, 210, 320);
  controls.target.set(0, 60, 0);
  controls.update();
}

function setMode(newMode) {
  mode = newMode;
  $("mode-guide").classList.toggle("active", mode === "guide");
  $("mode-build").classList.toggle("active", mode === "build");
  stopPlay();
  if (mode === "build") {
    goToStep(Math.min(currentStep, currentModel ? currentModel.totalSteps - 1 : 0), false);
  } else {
    clearGhosts();
    $("build-tray").classList.add("hidden");
    goToStep(Math.max(1, currentStep), false);
  }
}

// --- Animation Loop ---
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function animate(now) {
  requestAnimationFrame(animate);
  controls.update();

  // Pluggable brick animations
  for (let i = animations.length - 1; i >= 0; i--) {
    const m = animations[i];
    const style = m.userData.animStyle || "drop";
    const t = Math.min(1, (now - m.userData.animStart) / 420);
    const e = easeOutBack(t);
    const bp = m.userData.basePos;
    const br = m.userData.baseRot;

    if (style === "fly") {
      m.position.set(bp.x + (1 - e) * 160, bp.y + (1 - e) * 80, bp.z);
      m.scale.set(1, 1, 1);
      m.rotation.set(br.x, br.y + (1 - e) * 0.6, br.z);
    } else if (style === "pop") {
      m.position.copy(bp);
      const s = Math.max(0.01, e);
      m.scale.set(s, s, s);
      m.rotation.copy(br);
    } else if (style === "spiral") {
      m.position.set(bp.x, bp.y + (1 - e) * 120, bp.z);
      m.scale.set(1, 1, 1);
      m.rotation.set(br.x, br.y + (1 - t) * Math.PI * 2, br.z);
    } else {
      m.position.set(bp.x, bp.y + (1 - e) * 110, bp.z);
      const s = 1 + (1 - t) * 0.12;
      m.scale.set(s, 1 / s, s);
      m.rotation.copy(br);
    }

    if (t >= 1) {
      m.position.copy(bp);
      m.scale.copy(m.userData.baseScale);
      if (br) m.rotation.copy(br);
      animations.splice(i, 1);
    }
  }

  // Pulse ghost meshes in Virtual Build mode
  if (ghostMeshes.length) {
    const pulse = 1 + Math.sin(now * 0.008) * 0.04;
    ghostMeshes.forEach((g) => {
      g.scale.set(pulse, pulse, pulse);
    });
  }

  renderer.render(scene, camera);
}

// --- Wire Up Events ---
function wireEvents() {
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  $("btn-first").onclick = () => { stopPlay(); goToStep(1, false); };
  $("btn-prev").onclick = () => { stopPlay(); goToStep(currentStep - 1, false); };
  $("btn-next").onclick = () => { stopPlay(); goToStep(currentStep + 1, true); };
  $("btn-last").onclick = () => { stopPlay(); goToStep(currentModel.totalSteps, true); };
  $("btn-play").onclick = () => (isPlaying ? stopPlay() : startPlay());

  $("step-slider").oninput = (e) => {
    stopPlay();
    goToStep(parseInt(e.target.value, 10), false);
  };

  document.querySelectorAll(".anim-btn").forEach((btn) => {
    btn.onclick = () => {
      animStyle = btn.dataset.anim;
      document.querySelectorAll(".anim-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    };
  });

  document.querySelectorAll(".speed-btn").forEach((btn) => {
    btn.onclick = () => {
      playSpeed = parseFloat(btn.dataset.speed);
      document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    };
  });

  $("mode-guide").onclick = () => setMode("guide");
  $("mode-build").onclick = () => setMode("build");
  $("mode-2d").onclick = () => openManual2D();
  $("btn-close-manual").onclick = () => $("manual-overlay").classList.add("hidden");
  $("btn-print-manual").onclick = () => printFullGuide();

  $("build-opt-click").onclick = () => {
    buildMode = "click";
    $("build-opt-click").classList.add("active");
    $("build-opt-search").classList.remove("active");
    if (mode === "build") { clearGhosts(); setupBuildTray(); }
  };
  $("build-opt-search").onclick = () => {
    buildMode = "search";
    $("build-opt-search").classList.add("active");
    $("build-opt-click").classList.remove("active");
    if (mode === "build") { clearGhosts(); setupBuildTray(); }
  };

  $("btn-hint").onclick = () => {
    const right = document.querySelector('.tray-card[data-correct="1"]');
    if (right) {
      right.classList.add("hint");
      right.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  $("btn-sound").onclick = () => {
    soundEnabled = !soundEnabled;
    $("btn-sound").textContent = soundEnabled ? "🔊" : "🔇";
  };

  // Light / Dark theme toggle (synced with 3D scene!)
  const applyTheme = (t) => {
    document.documentElement.dataset.theme = t;
    $("btn-theme").textContent = t === "dark" ? "☀️" : "🌙";
    const isDark = t === "dark";
    scene.background.setHex(isDark ? 0x0f172a : 0xd8f3ff);
    scene.fog.color.setHex(isDark ? 0x0f172a : 0xd8f3ff);
    floorMat.color.setHex(isDark ? 0x1e293b : 0xf4f9ff);
    grid.material.color.setHex(isDark ? 0x334155 : 0xdbeafe);
    localStorage.setItem("kitomation-theme", t);
  };
  applyTheme(localStorage.getItem("kitomation-theme") || "light");
  $("btn-theme").onclick = () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  };

  $("btn-reset-cam").onclick = resetCamera;
  $("btn-autorotate").onclick = () => {
    controls.autoRotate = !controls.autoRotate;
    $("btn-autorotate").classList.toggle("active", controls.autoRotate);
  };
  $("btn-explode").onclick = () => {
    exploded = !exploded;
    $("btn-explode").classList.toggle("active", exploded);
    applyExplode();
  };

  $("btn-gallery").onclick = () => $("gallery-overlay").classList.remove("hidden");
  $("btn-home").onclick = () => $("gallery-overlay").classList.remove("hidden");
  $("btn-close-gallery").onclick = () => $("gallery-overlay").classList.add("hidden");

  $("btn-parts").onclick = () => $("parts-drawer").classList.toggle("hidden");
  $("btn-close-parts").onclick = () => $("parts-drawer").classList.add("hidden");

  const closeCelebrate = () => $("celebrate-banner").classList.add("hidden");
  $("btn-close-celebrate").onclick = closeCelebrate;
  $("btn-view-model").onclick = () => {
    closeCelebrate();
    controls.autoRotate = true;
    $("btn-autorotate").classList.add("active");
  };
  $("celebrate-banner").addEventListener("click", (e) => {
    if (e.target.id === "celebrate-banner") closeCelebrate();
  });

  $("btn-replay").onclick = () => {
    closeCelebrate();
    goToStep(mode === "build" ? 0 : 1, false);
  };
  $("btn-next-model").onclick = () => {
    $("celebrate-banner").classList.add("hidden");
    const idx = DATA.models.findIndex((m) => m.id === currentModel.id);
    const next = DATA.models[(idx + 1) % DATA.models.length];
    loadModel(next);
  };

  // Click ghost in 3D canvas to snap
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (mode !== "build" || !ghostMeshes.length) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(ghostMeshes, true);
    if (hits.length > 0) {
      if (buildMode === "search" && !pickedCorrectBrick) {
        playBoingSound();
        $("tray-message").textContent = "First ① pick the right brick from the tray below! 👇";
        return;
      }
      stars += 1;
      $("star-count").querySelector("span").textContent = stars;
      launchConfetti(16);
      goToStep(currentStep + 1, true);
    }
  });
}

// --- Official-Style Interactive Building Instructions Renderer ---
// Powers both:
//   1. Booklet View: 1 big step per page with giant numeral, white 3D piece callout box & full-size render
//   2. Grid Overview: All steps as crisp 3D orthographic snapshots
let manualRenderer = null;
let manualRenderToken = 0;
let manualState = null;

function getManualRenderer(w = 1100, h = 680) {
  if (!manualRenderer) {
    manualRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    manualRenderer.setPixelRatio(1);
    manualRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    manualRenderer.toneMappingExposure = 0.96;
  }
  manualRenderer.setSize(w, h);
  return manualRenderer;
}

function fitOrthoCameraToBox(box, aspect, camDir, pad = 1.12) {
  const center = box.getCenter(new THREE.Vector3());
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  orthoCam.position.copy(center).addScaledVector(camDir, 1000);
  orthoCam.lookAt(center);
  orthoCam.updateMatrixWorld(true);
  const corners = [
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.min.x, box.min.y, box.max.z),
    new THREE.Vector3(box.min.x, box.max.y, box.min.z),
    new THREE.Vector3(box.min.x, box.max.y, box.max.z),
    new THREE.Vector3(box.max.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.min.y, box.max.z),
    new THREE.Vector3(box.max.x, box.max.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z),
  ];
  const invView = orthoCam.matrixWorldInverse;
  let vxMin = Infinity, vxMax = -Infinity, vyMin = Infinity, vyMax = -Infinity;
  corners.forEach((c) => {
    const v = c.clone().applyMatrix4(invView);
    vxMin = Math.min(vxMin, v.x); vxMax = Math.max(vxMax, v.x);
    vyMin = Math.min(vyMin, v.y); vyMax = Math.max(vyMax, v.y);
  });
  const fitW = Math.max(10, (vxMax - vxMin) * pad);
  const fitH = Math.max(10, (vyMax - vyMin) * pad);
  const viewH = Math.max(fitH, fitW / aspect);
  const viewW = viewH * aspect;
  orthoCam.left = -viewW / 2;
  orthoCam.right = viewW / 2;
  orthoCam.top = viewH / 2;
  orthoCam.bottom = -viewH / 2;
  orthoCam.updateProjectionMatrix();
  return orthoCam;
}

function makeManualScene() {
  const s = new THREE.Scene();
  s.environment = sharedEnvTex;
  s.environmentIntensity = 0.42;
  s.add(new THREE.HemisphereLight(0xffffff, 0xdbeafe, 0.95));
  const key = new THREE.DirectionalLight(0xfffdf7, 1.45);
  key.position.set(220, 480, 260);
  s.add(key);
  const fill = new THREE.DirectionalLight(0xdbeafe, 0.65);
  fill.position.set(-280, 220, -200);
  s.add(fill);
  return s;
}

function makeManualBrickMesh(p, blackMat, studRimGeo, rimDark, rimLight) {
  const m = createBrickMesh(p, DATA.colors, false);
  const isDark = p.color === 0;
  const rimMat = isDark ? rimDark : rimLight;
  m.traverse((child) => {
    if (child.isMesh && isDark) child.material = blackMat;
    if (child.isMesh && child.geometry === studGeo) {
      const rim = new THREE.LineSegments(studRimGeo, rimMat);
      rim.position.y = STUD_H / 2 + 0.15;
      child.add(rim);
    }
  });
  return m;
}

function renderBookletPage(stepIdx) {
  if (!manualState) return;
  const total = currentModel.steps.length;
  const idx = Math.max(0, Math.min(total - 1, stepIdx));
  manualState.pageIdx = idx;

  const stepObj = currentModel.steps[idx];
  const p0 = stepObj.parts[0];
  const spec = PART_SPECS[p0.part] || { name: p0.part };
  const col = DATA.colors[String(p0.color)] || { name: "Brick", hex: "#94a3b8" };

  $("booklet-step-num").textContent = stepObj.step;
  $("booklet-section").textContent = stepObj.section;
  $("booklet-part-qty").textContent = `${stepObj.parts.length}×`;
  $("booklet-part-name").textContent = spec.name;
  $("booklet-part-color").textContent = col.name;
  $("booklet-page-label").textContent = `${idx + 1} / ${total}`;
  $("booklet-progress-fill").style.width = `${((idx + 1) / total) * 100}%`;

  // Render full-page 3D step image (crisp 1100x680)
  const { mScene, stepGroups, fullCam, orangeEdgeMat, blackMat, studRimGeo, rimDark, rimLight } = manualState;
  stepGroups.forEach((g, i) => {
    g.visible = i <= idx;
    g.traverse((obj) => {
      if (obj.isLineSegments && obj.userData.isBrickEdge) {
        obj.material = i === idx ? orangeEdgeMat : obj.userData.origMat;
      }
    });
  });
  const rMain = getManualRenderer(1100, 680);
  rMain.render(mScene, fullCam);
  $("booklet-main-img").src = rMain.domElement.toDataURL("image/png");

  // Render isolated 3D thumbnail of the required brick for the white callout box
  const partScene = makeManualScene();
  const isolatedPart = { part: p0.part, color: p0.color, pos: [0, 0, 0], rot: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
  const partMesh = makeManualBrickMesh(isolatedPart, blackMat, studRimGeo, rimDark, rimLight);
  partScene.add(partMesh);
  partMesh.updateMatrixWorld(true);
  const partBox = new THREE.Box3().setFromObject(partMesh);
  const camDir = new THREE.Vector3(-1, 0.72, 1.1).normalize();
  const partCam = fitOrthoCameraToBox(partBox, 4 / 3, camDir, 1.28);
  const rThumb = getManualRenderer(280, 210);
  rThumb.render(partScene, partCam);
  $("booklet-part-img").src = rThumb.domElement.toDataURL("image/png");
}

function openManual2D() {
  if (!currentModel) return;
  stopPlay();
  const token = ++manualRenderToken;
  $("manual-title").textContent = `📄 ${currentModel.emoji} ${currentModel.name} — Building Instructions`;
  $("manual-overlay").classList.remove("hidden");

  const blackMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#334155"),
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
  });
  const studRimGeo = new THREE.EdgesGeometry(new THREE.CylinderGeometry(STUD_R, STUD_R, 0.1, 18));
  const rimDark = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
  const rimLight = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.25 });
  const orangeEdgeMat = new THREE.LineBasicMaterial({ color: 0xf97316, linewidth: 2 });

  const mScene = makeManualScene();
  const root = new THREE.Group();
  mScene.add(root);

  const stepGroups = currentModel.steps.map((stepObj) => {
    const g = new THREE.Group();
    stepObj.parts.forEach((p) => {
      const m = makeManualBrickMesh(p, blackMat, studRimGeo, rimDark, rimLight);
      m.traverse((obj) => {
        if (obj.isLineSegments && obj.geometry !== studRimGeo) {
          obj.userData.isBrickEdge = true;
          obj.userData.origMat = obj.material;
        }
      });
      g.add(m);
    });
    root.add(g);
    return g;
  });

  root.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(root);
  const camDir = new THREE.Vector3(-1, 0.78, 1.05).normalize();
  const fullCam = fitOrthoCameraToBox(fullBox, 1100 / 680, camDir, 1.12);

  manualState = {
    pageIdx: Math.max(0, currentStep - 1),
    mScene, stepGroups, fullCam, orangeEdgeMat, blackMat, studRimGeo, rimDark, rimLight,
  };

  // Switch between Booklet & Grid views
  const showBooklet = () => {
    $("btn-manual-booklet").classList.add("active");
    $("btn-manual-grid").classList.remove("active");
    $("manual-booklet").classList.remove("hidden");
    $("manual-grid").classList.add("hidden");
    renderBookletPage(manualState.pageIdx);
  };

  const showGrid = () => {
    $("btn-manual-grid").classList.add("active");
    $("btn-manual-booklet").classList.remove("active");
    $("manual-booklet").classList.add("hidden");
    const gridEl = $("manual-grid");
    gridEl.classList.remove("hidden");
    if (gridEl.dataset.modelId === currentModel.id && gridEl.children.length) return;
    gridEl.dataset.modelId = currentModel.id;
    gridEl.innerHTML = "";

    const cards = currentModel.steps.map((stepObj, sIdx) => {
      const p0 = stepObj.parts[0];
      const spec = PART_SPECS[p0.part] || { name: p0.part };
      const col = DATA.colors[String(p0.color)] || { name: "Brick", hex: "#94a3b8" };
      const card = document.createElement("div");
      card.className = "manual-card";
      card.innerHTML = `
        <div class="manual-card-head">
          <div style="display:flex;align-items:baseline;gap:6px;">
            <span class="manual-step-num">${stepObj.step}</span>
            <span style="font-size:0.7rem;font-weight:800;color:var(--muted);">${stepObj.section}</span>
          </div>
          <span class="manual-part-badge"><i style="background:${col.hex}"></i>${spec.name}</span>
        </div>
        <img class="manual-shot" alt="Step ${stepObj.step}" />
      `;
      card.onclick = () => {
        manualState.pageIdx = sIdx;
        showBooklet();
      };
      gridEl.appendChild(card);
      return card.querySelector("img");
    });

    const gridCam = fitOrthoCameraToBox(fullBox, 780 / 480, camDir, 1.08);
    const rGrid = getManualRenderer(780, 480);
    stepGroups.forEach((g) => (g.visible = false));
    let idx = 0;
    function renderChunk() {
      if (token !== manualRenderToken) return;
      const end = Math.min(idx + 4, stepGroups.length);
      for (; idx < end; idx++) {
        if (idx > 0) {
          stepGroups[idx - 1].traverse((obj) => {
            if (obj.isLineSegments && obj.userData.isBrickEdge) obj.material = obj.userData.origMat;
          });
        }
        const g = stepGroups[idx];
        g.visible = true;
        g.traverse((obj) => {
          if (obj.isLineSegments && obj.userData.isBrickEdge) obj.material = orangeEdgeMat;
        });
        rGrid.render(mScene, gridCam);
        cards[idx].src = rGrid.domElement.toDataURL("image/png");
      }
      if (idx < stepGroups.length) requestAnimationFrame(renderChunk);
    }
    requestAnimationFrame(renderChunk);
  };

  $("btn-manual-booklet").onclick = showBooklet;
  $("btn-manual-grid").onclick = showGrid;
  $("btn-booklet-prev").onclick = () => renderBookletPage(manualState.pageIdx - 1);
  $("btn-booklet-next").onclick = () => renderBookletPage(manualState.pageIdx + 1);
  $("btn-booklet-open-3d").onclick = () => {
    manualRenderToken++;
    $("manual-overlay").classList.add("hidden");
    goToStep(manualState.pageIdx + 1, true);
  };

  showBooklet();
}

// Render & print the COMPLETE multi-page building guide (ALL steps, 4 per page)
async function printFullGuide() {
  if (!currentModel || !manualState) return;
  const btn = $("btn-print-manual");
  const origLabel = btn.textContent;
  btn.disabled = true;

  let containerEl = $("print-booklet");
  if (!containerEl) {
    containerEl = document.createElement("div");
    containerEl.id = "print-booklet";
    document.querySelector(".manual-modal").appendChild(containerEl);
  }
  containerEl.innerHTML = "";

  const { mScene, stepGroups, orangeEdgeMat } = manualState;
  const root = stepGroups[0]?.parent;
  root.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(root);
  const camDir = new THREE.Vector3(-1, 0.78, 1.05).normalize();
  const printCam = fitOrthoCameraToBox(fullBox, 780 / 480, camDir, 1.08);
  const rPrint = getManualRenderer(780, 480);

  stepGroups.forEach((g) => {
    g.visible = false;
    g.traverse((obj) => {
      if (obj.isLineSegments && obj.userData.isBrickEdge) obj.material = obj.userData.origMat;
    });
  });

  const total = currentModel.steps.length;
  for (let i = 0; i < total; i++) {
    if (i > 0) {
      stepGroups[i - 1].traverse((obj) => {
        if (obj.isLineSegments && obj.userData.isBrickEdge) obj.material = obj.userData.origMat;
      });
    }
    const g = stepGroups[i];
    g.visible = true;
    g.traverse((obj) => {
      if (obj.isLineSegments && obj.userData.isBrickEdge) obj.material = orangeEdgeMat;
    });
    rPrint.render(mScene, printCam);
    const stepImg = rPrint.domElement.toDataURL("image/png");

    const stepObj = currentModel.steps[i];
    const p0 = stepObj.parts[0];
    const spec = PART_SPECS[p0.part] || { name: p0.part };
    const col = DATA.colors[String(p0.color)] || { name: "Brick" };
    const thumb = renderPartThumbDataUrl(p0.part, p0.color);

    const card = document.createElement("div");
    card.className = "print-step-card";
    card.innerHTML = `
      <div class="print-step-head">
        <div>
          <span class="print-step-num">${stepObj.step}</span>
          <span style="font-size:0.68rem;font-weight:800;color:#0369a1;margin-left:5px;">${stepObj.section}</span>
        </div>
        <div class="print-part-pill">
          <img src="${thumb}" alt="${spec.name}" />
          <span>${stepObj.parts.length}× ${spec.name} · ${col.name}</span>
        </div>
      </div>
      <img class="print-step-img" src="${stepImg}" alt="Step ${stepObj.step}" />
    `;
    containerEl.appendChild(card);

    if (i % 6 === 0) {
      btn.textContent = `⏳ ${i + 1} / ${total}`;
      await new Promise((r) => requestAnimationFrame(r));
    }
  }

  btn.textContent = origLabel;
  btn.disabled = false;
  window.print();
}

// Keyboard arrows flip booklet pages when Manual is open
window.addEventListener("keydown", (e) => {
  if (!manualState || $("manual-overlay").classList.contains("hidden")) return;
  if ($("manual-booklet").classList.contains("hidden")) return;
  if (e.key === "ArrowRight") renderBookletPage(manualState.pageIdx + 1);
  if (e.key === "ArrowLeft") renderBookletPage(manualState.pageIdx - 1);
  if (e.key === "Escape") $("manual-overlay").classList.add("hidden");
});

// --- Kit Loader & Bootstrap ---
async function loadKit(kitMeta) {
  const res = await fetch(kitMeta.dataUrl);
  DATA = await res.json();
  currentKitId = kitMeta.id;
  $("gallery-kit-desc").textContent = `${kitMeta.emoji} ${kitMeta.name} — ${kitMeta.description || `${kitMeta.modelCount} models`}`;
  document.querySelectorAll(".kit-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.id === kitMeta.id);
  });

  const gridEl = $("gallery-grid");
  gridEl.innerHTML = "";
  DATA.models.forEach((m) => {
    const card = document.createElement("div");
    card.className = "model-card";
    card.dataset.id = m.id;
    card.innerHTML = `
      <div class="emoji">${m.emoji}</div>
      <div class="title">${m.name}</div>
      <div class="stats">${m.totalSteps} steps · ${m.totalParts} bricks</div>
    `;
    card.onclick = () => {
      $("gallery-overlay").classList.add("hidden");
      loadModel(m);
    };
    gridEl.appendChild(card);
  });

  const requestedModel = new URLSearchParams(window.location.search).get("model");
  const initialModel = DATA.models.find((m) => m.id === requestedModel) || DATA.models[0];
  loadModel(initialModel);
}

async function init() {
  const res = await fetch("kits.json");
  CATALOG = await res.json();

  const tabsEl = $("kit-tabs");
  tabsEl.innerHTML = "";
  CATALOG.kits.forEach((k) => {
    const tab = document.createElement("button");
    tab.className = "kit-tab";
    tab.dataset.id = k.id;
    tab.textContent = `${k.emoji} ${k.name} (${k.modelCount})`;
    tab.onclick = () => loadKit(k);
    tabsEl.appendChild(tab);
  });

  wireEvents();
  const requestedKit = new URLSearchParams(window.location.search).get("kit");
  const initialKit = CATALOG.kits.find((k) => k.id === requestedKit) || CATALOG.kits[0];
  await loadKit(initialKit);
  animate(performance.now());
}

init().catch((err) => {
  console.error("Failed to load Kitomation catalog:", err);
  alert("Could not load kits.json. Run python3 scripts/build_data.py and refresh!");
});
