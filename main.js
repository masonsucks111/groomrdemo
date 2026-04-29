// main.js connects the game systems: renderer, world, player, enemies, chaos,
// missions, scoring, pointer lock, and the frame loop.
window.HH = window.HH || {};

const canvas = document.querySelector("#gameCanvas");
const ui = new HH.GameUI();

let renderer;
let scene;
let camera;
let world;
let player;
let effects;
let chaos;
let enemies = [];
let state;
let lastTime = 0;
let pointerLocked = false;

const input = {
  forward: false,
  back: false,
  left: false,
  right: false,
  sprint: false,
  crouch: false,
  jump: false,
  jumpPressed: false,
  mouseForward: false,
  mouseNudge: 0
};

function init() {
  if (!window.THREE) {
    ui.setChaos("Three.js did not load. Check the CDN connection, then reload.", true);
    return;
  }

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07101d, 28, 70);

  camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 120);
  scene.add(camera);

  world = new HH.GameWorld(scene);
  world.build();
  player = new HH.Player(scene, camera);
  effects = new HH.GameEffects(scene, camera);
  chaos = new HH.ChaosDirector(scene, world, ui, effects, () => spawnEnemy());

  state = createState();
  resetEnemies(3);
  bindInput();
  ui.onStart(startGame);
  ui.update(snapshot());
  ui.drawMinimap(minimapData());
  requestAnimationFrame(loop);
}

function createState() {
  return {
    mode: "menu",
    timeLeft: 300,
    elapsed: 0,
    score: 0,
    difficulty: 0,
    nextDifficultyAt: 70,
    caughtCooldown: 0,
    detection: 0,
    missions: [],
    missionIndex: 0
  };
}

function startGame() {
  effects.ensureAudio();
  effects.bell();
  state = createState();
  state.mode = "playing";
  state.missions = buildMissionRun();
  state.missionIndex = 0;
  resetInput();
  player.reset();
  resetEnemies(1);
  chaos.reset();
  setCurrentObjective();
  ui.hideMenus();
  ui.setPointerHint(false);
  ui.setChaos("Easy run started. Move the mouse to steer and drift forward.");
  canvas.requestPointerLock?.();
}

function bindInput() {
  window.addEventListener("resize", onResize);
  document.addEventListener("pointerlockchange", () => {
    pointerLocked = document.pointerLockElement === canvas;
    ui.setPointerHint(state?.mode === "playing" && !pointerLocked);
  });
  canvas.addEventListener("click", () => {
    if (state?.mode === "playing") canvas.requestPointerLock?.();
  });
  canvas.addEventListener("mousedown", (event) => {
    if (event.button === 0) input.mouseForward = true;
  });
  window.addEventListener("mouseup", (event) => {
    if (event.button === 0) input.mouseForward = false;
  });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  document.addEventListener("mousemove", (event) => {
    if (pointerLocked && state?.mode === "playing") {
      player.look(event.movementX, event.movementY);
      input.mouseNudge = Math.min(0.42, input.mouseNudge + (Math.abs(event.movementX) + Math.abs(event.movementY)) * 0.002);
    }
  });
  document.addEventListener("keydown", (event) => {
    setKey(event.code, true);
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
  });
  document.addEventListener("keyup", (event) => setKey(event.code, false));
}

function setKey(code, pressed) {
  if (code === "KeyW" || code === "ArrowUp") input.forward = pressed;
  if (code === "KeyS" || code === "ArrowDown") input.back = pressed;
  if (code === "KeyA" || code === "ArrowLeft") input.left = pressed;
  if (code === "KeyD" || code === "ArrowRight") input.right = pressed;
  if (code === "ShiftLeft" || code === "ShiftRight") input.sprint = pressed;
  if (code === "KeyC" || code === "ControlLeft" || code === "ControlRight") input.crouch = pressed;
  if (code === "Space") {
    if (pressed && !input.jump) input.jumpPressed = true;
    input.jump = pressed;
  }
}

function resetInput() {
  input.forward = false;
  input.back = false;
  input.left = false;
  input.right = false;
  input.sprint = false;
  input.crouch = false;
  input.jump = false;
  input.jumpPressed = false;
  input.mouseForward = false;
  input.mouseNudge = 0;
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function loop(time) {
  const dt = Math.min(0.045, (time - lastTime) / 1000 || 0);
  lastTime = time;

  if (state?.mode === "playing") updateGame(dt);
  player?.syncCamera();
  effects?.update(dt);
  renderer?.render(scene, camera);
  requestAnimationFrame(loop);
}

function updateGame(dt) {
  state.elapsed += dt;
  state.timeLeft -= dt;
  state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
  state.difficulty = state.elapsed / 42;

  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    finish(false, "The final bell rang before you escaped.");
    return;
  }

  const modifiers = chaos.update(dt, state, player);
  world.update(dt, modifiers);
  player.update(dt, input, world, effects, modifiers);
  input.jumpPressed = false;
  input.mouseNudge = Math.max(0, input.mouseNudge - dt);

  updateEnemies(dt, modifiers);
  updateMission(dt);
  updateProgression();

  state.score += Math.floor(dt * 7);
  ui.update(snapshot());
  ui.drawMinimap(minimapData());
}

function updateEnemies(dt, modifiers) {
  let detection = 0;
  enemies.forEach((enemy) => {
    const result = enemy.update(dt, player, effects, modifiers);
    detection = Math.max(detection, result.detection);
    if (result.caught && state.caughtCooldown <= 0) handleCaught();
  });
  state.detection = THREE.MathUtils.lerp(state.detection, detection, 1 - Math.pow(0.0003, dt));
}

function handleCaught() {
  state.caughtCooldown = 1.6;
  player.damage(10 + state.difficulty);
  player.position.set(-24, 0, 0);
  player.velocity.set(0, 0, 0);
  player.targetYaw = Math.PI / 2;
  player.yaw = player.targetYaw;
  player.syncCamera();
  state.score = Math.max(0, state.score - 90);
  ui.flashHit();
  ui.setChaos("Caught by a teacher. Health dropped and you were sent back.", true);
  effects.hit();
  if (player.health <= 0) finish(false, "You ran out of health in the hallway chaos.");
}

function updateMission() {
  const mission = currentMission();
  if (!mission) return;
  const distance = player.position.distanceTo(mission.position);
  if (distance <= mission.radius) completeMission();
}

function completeMission() {
  const mission = currentMission();
  state.score += mission.points + Math.ceil(state.timeLeft * 0.8);
  state.missionIndex += 1;
  effects.bell();

  if (state.missionIndex >= state.missions.length) {
    finish(true);
  } else {
    setCurrentObjective();
    ui.setChaos(`Objective complete. New task: ${currentMission().title}`);
  }
}

function updateProgression() {
  if (state.elapsed < state.nextDifficultyAt) return;
  state.nextDifficultyAt += Math.max(42, 76 - state.difficulty * 2);
  if (enemies.length < 3) spawnEnemy();
  state.score += 75;
  ui.setChaos("Difficulty increased: teachers are faster and chaos events tighten.", true);
}

function finish(won, reason = "") {
  state.mode = won ? "victory" : "gameover";
  document.exitPointerLock?.();
  world.clearObjective();
  const finalScore = state.score + (won ? Math.ceil(state.timeLeft * 8 + player.health * 4) : 0);
  state.score = finalScore;
  if (won) ui.showVictory(finalScore, state.timeLeft, chaos.eventsSurvived);
  else ui.showGameOver(reason, finalScore, state.missionIndex);
}

function buildMissionRun() {
  const classMission = randomFrom(world.missionAnchors.class);
  const lockerMission = randomFrom(world.missionAnchors.locker);
  const noteMission = randomFrom(world.missionAnchors.note);
  const detentionMission = randomFrom(world.missionAnchors.detention);
  const middle = shuffle([
    makeMission(lockerMission, "locker", 2.1, 360),
    makeMission(noteMission, "note", 2.15, 420)
  ]);
  return [
    makeMission(classMission, "class", 2.25, 300),
    ...middle,
    makeMission(detentionMission, "detention", 2.5, 620)
  ];
}

function makeMission(anchor, type, radius, points) {
  return {
    title: anchor.title,
    type,
    position: anchor.position.clone(),
    radius,
    points
  };
}

function setCurrentObjective() {
  const mission = currentMission();
  if (mission) world.setObjective(mission.position, mission.type);
}

function currentMission() {
  return state.missions[state.missionIndex];
}

function resetEnemies(count) {
  enemies.forEach((enemy) => scene.remove(enemy.group));
  enemies = [];
  for (let i = 0; i < count; i += 1) spawnEnemy();
}

function spawnEnemy() {
  const spawn = randomFrom(world.enemySpawns).clone();
  const hue = [0xb73b42, 0x3659c9, 0x7a4cc2, 0xb77032, 0x2e8a6a][enemies.length % 5];
  const enemy = new HH.TeacherEnemy(scene, world, {
    spawn,
    color: hue,
    speed: 2.05 + enemies.length * 0.03,
    chaseSpeed: 4.25 + enemies.length * 0.06,
    detectRange: 8.6 + enemies.length * 0.08
  });
  enemies.push(enemy);
}

function snapshot() {
  const mission = currentMission();
  return {
    timeLeft: state?.timeLeft ?? 240,
    score: state?.score ?? 0,
    missionText: mission ? mission.title : "All objectives complete",
    health: player?.health ?? 100,
    stamina: player?.stamina ?? 100,
    detection: state?.detection ?? 0
  };
}

function minimapData() {
  const map = world.getMinimapData();
  const mission = currentMission();
  return {
    ...map,
    player: {
      x: player.position.x,
      z: player.position.z,
      yaw: player.yaw
    },
    objective: mission ? { x: mission.position.x, z: mission.position.z } : null,
    enemies: enemies.map((enemy) => ({
      x: enemy.position.x,
      z: enemy.position.z,
      chasing: enemy.state === "chase"
    }))
  };
}

function randomFrom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

init();
