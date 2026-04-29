// events.js contains two systems:
// GameEffects handles sound, particles, and camera shake.
// ChaosDirector schedules and applies the chaos events that reshape each run.
window.HH = window.HH || {};

window.HH.GameEffects = class GameEffects {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.audio = null;
    this.particles = [];
    this.lastStep = 0;
    this.shakeTime = 0;
    this.shakePower = 0;
  }

  ensureAudio() {
    if (!this.audio) this.audio = new (window.AudioContext || window.webkitAudioContext)();
    if (this.audio.state === "suspended") this.audio.resume();
  }

  tone(freq, duration, type = "sine", gain = 0.06) {
    if (!this.audio) return;
    const osc = this.audio.createOscillator();
    const amp = this.audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, this.audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, this.audio.currentTime + duration);
    osc.connect(amp);
    amp.connect(this.audio.destination);
    osc.start();
    osc.stop(this.audio.currentTime + duration);
  }

  footstep(position, speed, crouching) {
    const now = performance.now();
    const delay = crouching ? 460 : Math.max(145, 330 - speed * 25);
    if (!this.audio || now - this.lastStep < delay) return;
    this.lastStep = now;
    this.tone(82 + Math.random() * 24, 0.05, "triangle", crouching ? 0.018 : 0.034);
    this.spawnDust(position, crouching ? 1 : 3);
  }

  jump() {
    this.tone(150, 0.07, "triangle", 0.035);
  }

  bell() {
    this.ensureAudio();
    this.tone(520, 0.22, "sine", 0.12);
    setTimeout(() => this.tone(700, 0.3, "sine", 0.1), 180);
  }

  alarm() {
    this.ensureAudio();
    this.tone(420, 0.18, "square", 0.09);
    setTimeout(() => this.tone(260, 0.18, "square", 0.08), 190);
    setTimeout(() => this.tone(420, 0.18, "square", 0.08), 390);
  }

  enemyAlert(position) {
    this.ensureAudio();
    this.tone(310, 0.08, "square", 0.05);
    setTimeout(() => this.tone(470, 0.08, "square", 0.045), 90);
    this.spawnAlertRing(position);
  }

  hit() {
    this.ensureAudio();
    this.shake(0.48, 0.46);
    this.tone(100, 0.22, "sawtooth", 0.12);
  }

  chaosBurst(position) {
    this.alarm();
    this.shake(0.28, 0.18);
    this.spawnSparks(position, 22);
  }

  shake(seconds, power) {
    this.shakeTime = seconds;
    this.shakePower = power;
  }

  spawnDust(position, count) {
    for (let i = 0; i < count; i += 1) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.06, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xcfc5ac, transparent: true, opacity: 0.42 })
      );
      mesh.position.set(position.x + rand(-0.32, 0.32), 0.08, position.z + rand(-0.32, 0.32));
      this.scene.add(mesh);
      this.particles.push({ mesh, life: 0.42, velocity: new THREE.Vector3(rand(-0.45, 0.45), rand(0.2, 0.62), rand(-0.45, 0.45)) });
    }
  }

  spawnSparks(position, count) {
    for (let i = 0; i < count; i += 1) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.055, 0.055),
        new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0xffd166 : 0xff4f57, transparent: true, opacity: 0.95 })
      );
      mesh.position.set(position.x + rand(-2, 2), rand(1.3, 3), position.z + rand(-2, 2));
      this.scene.add(mesh);
      this.particles.push({ mesh, life: rand(0.45, 0.9), velocity: new THREE.Vector3(rand(-1.8, 1.8), rand(-1.2, 0.25), rand(-1.8, 1.8)) });
    }
  }

  spawnAlertRing(position) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.025, 8, 44),
      new THREE.MeshBasicMaterial({ color: 0xff4f57, transparent: true, opacity: 0.92 })
    );
    ring.position.copy(position);
    ring.position.y = 2.15;
    ring.rotation.x = Math.PI / 2;
    this.scene.add(ring);
    this.particles.push({ mesh: ring, life: 0.72, velocity: new THREE.Vector3(0, 0.22, 0), scale: true });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.life -= dt;
      particle.mesh.position.addScaledVector(particle.velocity, dt);
      particle.mesh.material.opacity = Math.max(0, particle.life);
      if (particle.scale) particle.mesh.scale.addScalar(dt * 2.1);
      if (particle.life <= 0) {
        this.scene.remove(particle.mesh);
        particle.mesh.geometry.dispose();
        particle.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const amount = Math.max(0, this.shakeTime) * this.shakePower;
      this.camera.position.x += rand(-amount, amount);
      this.camera.position.y += rand(-amount * 0.45, amount * 0.45);
    }
  }
};

window.HH.ChaosDirector = class ChaosDirector {
  constructor(scene, world, ui, effects, spawnEnemy) {
    this.scene = scene;
    this.world = world;
    this.ui = ui;
    this.effects = effects;
    this.spawnEnemy = spawnEnemy;
    this.reset();
  }

  reset() {
    this.timer = rand(38, 58);
    this.active = {
      fireDrill: 0,
      lightsOut: 0,
      lockdown: 0,
      speedBoost: 0,
      reverse: 0,
      fog: 0
    };
    this.eventsSurvived = 0;
    this.lastCountdown = null;
    this.ui.setChaos("Chaos stable... for now.");
    this.world.setFireDrill(false);
  }

  update(dt, state, player) {
    this.timer -= dt;
    Object.keys(this.active).forEach((key) => {
      this.active[key] = Math.max(0, this.active[key] - dt);
    });

    if (this.timer <= 0) this.trigger(state, player);

    const modifiers = {
      playerSpeed: this.active.speedBoost > 0 ? 1.45 : 1,
      enemySpeed: 0.78 + state.difficulty * 0.035 + (this.active.fireDrill > 0 ? 0.15 : 0) + (this.active.lockdown > 0 ? 0.07 : 0),
      visionRange: 0.82 + state.difficulty * 0.025 + (this.active.lightsOut > 0 ? -0.25 : 0) + (this.active.lockdown > 0 ? 0.1 : 0),
      reverseControls: this.active.reverse > 0,
      darkness: this.active.lightsOut > 0,
      emergency: this.active.fireDrill > 0,
      foggy: this.active.fog > 0
    };

    if (modifiers.foggy) {
      this.scene.fog.near = 4;
      this.scene.fog.far = 22;
    } else if (modifiers.darkness) {
      this.scene.fog.near = 8;
      this.scene.fog.far = 30;
    } else {
      this.scene.fog.near = 28;
      this.scene.fog.far = 70;
    }

    const countdown = Math.ceil(this.timer);
    if (!this.anyActive() && countdown <= 5 && countdown !== this.lastCountdown) {
      this.lastCountdown = countdown;
      this.ui.setChaos(`Next chaos event in ${countdown}s.`);
    }
    this.world.setFireDrill(this.active.fireDrill > 0);
    return modifiers;
  }

  trigger(state, player) {
    const events = ["fireDrill", "lightsOut", "lockdown", "speedBoost", "reverse", "fog"];
    const pick = events[Math.floor(Math.random() * events.length)];
    this.eventsSurvived += 1;
    this.timer = rand(34, Math.max(38, 58 - state.difficulty));
    this.effects.chaosBurst(player.position);

    if (pick === "fireDrill") {
      this.active.fireDrill = 12;
      this.ui.setChaos("FIRE DRILL: alarms blare, emergency lights flash, doors swing open.", true);
      this.effects.alarm();
    }
    if (pick === "lightsOut") {
      this.active.lightsOut = 11;
      this.ui.setChaos("LIGHTS OUT: visibility drops. Hide, listen, and move carefully.", true);
    }
    if (pick === "lockdown") {
      this.active.lockdown = 14;
      this.ui.setChaos("HALL MONITOR LOCKDOWN: teachers are more alert for a moment.", true);
      if (state.difficulty > 1.2) this.spawnEnemy();
    }
    if (pick === "speedBoost") {
      this.active.speedBoost = 15;
      this.ui.setChaos("SPEED BOOST: caffeine courage. You move faster for a short burst.", true);
    }
    if (pick === "reverse") {
      this.active.reverse = 5;
      this.ui.setChaos("REVERSE CONTROLS: hallway chaos scrambled your instincts.", true);
    }
    if (pick === "fog") {
      this.active.fog = 12;
      this.ui.setChaos("FOG ROLL-IN: the hallway fills with thick smoke.", true);
    }
  }

  anyActive() {
    return Object.values(this.active).some((time) => time > 0);
  }
};

function rand(min, max) {
  return min + Math.random() * (max - min);
}
