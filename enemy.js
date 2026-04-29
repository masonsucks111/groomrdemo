// Teacher enemies patrol random school nodes, detect the player with a vision cone,
// chase when they have line of sight, and search briefly after losing the player.
window.HH = window.HH || {};

window.HH.TeacherEnemy = class TeacherEnemy {
  constructor(scene, world, options = {}) {
    this.scene = scene;
    this.world = world;
    this.nodes = world.enemyNodes;
    this.spawn = options.spawn || this.randomNode();
    this.position = this.spawn.clone();
    this.radius = 0.44;
    this.baseSpeed = options.speed || 2.65;
    this.baseChaseSpeed = options.chaseSpeed || 5.4;
    this.baseRange = options.detectRange || 10.5;
    this.fov = Math.PI / 3.4;
    this.state = "patrol";
    this.memory = 0;
    this.alertCooldown = 0;
    this.lastKnown = this.position.clone();
    this.target = this.randomNode();
    this.color = options.color || 0xb73b42;
    this.group = new THREE.Group();
    this.buildModel();
    this.scene.add(this.group);
    this.sync();
  }

  buildModel() {
    const jacket = new THREE.MeshStandardMaterial({ color: this.color, roughness: 0.68, metalness: 0.02 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xc98d66, roughness: 0.55 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.82 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.08, 0.46), jacket);
    body.position.y = 1.0;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skin);
    head.position.y = 1.76;
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.46), dark);
    hair.position.y = 2.03;
    hair.castShadow = true;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.4, 0.045), dark);
    tie.position.set(0, 1.02, 0.26);

    this.visionCone = new THREE.Mesh(
      new THREE.ConeGeometry(3.6, 8.2, 28, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff4f57, transparent: true, opacity: 0.12, depthWrite: false })
    );
    this.visionCone.rotation.x = Math.PI / 2;
    this.visionCone.position.set(0, 0.15, 4.1);

    this.group.add(body, head, hair, tie, this.visionCone);
  }

  reset(spawn) {
    this.spawn = spawn || this.spawn;
    this.position.copy(this.spawn);
    this.state = "patrol";
    this.memory = 0;
    this.alertCooldown = 0;
    this.lastKnown.copy(this.position);
    this.target = this.randomNode();
    this.sync();
  }

  update(dt, player, effects, modifiers) {
    this.alertCooldown -= dt;
    const sight = this.checkSight(player, modifiers);
    const canSee = sight.visible;

    if (canSee) {
      this.lastKnown.copy(player.position);
      this.memory = 1.8;
      if (this.state !== "chase" && this.alertCooldown <= 0) {
        this.alertCooldown = 1.1;
        effects.enemyAlert(this.position);
      }
      this.state = "chase";
    } else if (this.state === "chase") {
      this.memory -= dt;
      if (this.memory <= 0) {
        this.state = "search";
        this.target = this.lastKnown.clone();
      }
    } else if (this.state === "search" && this.position.distanceTo(this.target) < 0.65) {
      this.state = "patrol";
      this.target = this.randomNode();
    }

    if (this.state === "chase") {
      this.moveToward(canSee ? player.position : this.lastKnown, this.baseChaseSpeed * modifiers.enemySpeed, dt);
      this.visionCone.material.opacity = 0.26;
    } else {
      if (this.position.distanceTo(this.target) < 0.75) this.target = this.randomNode();
      this.moveToward(this.target, this.baseSpeed * modifiers.enemySpeed, dt);
      this.visionCone.material.opacity = this.state === "search" ? 0.18 : 0.11;
    }

    this.sync();
    const catchDistance = this.position.distanceTo(player.position);
    return {
      caught: catchDistance < 0.74,
      seesPlayer: canSee,
      detection: Math.max(this.state === "chase" ? 0.65 : 0, sight.level),
      chasing: this.state === "chase"
    };
  }

  checkSight(player, modifiers) {
    const eye = player.position.clone();
    eye.y += player.eyeHeight * 0.75;
    const from = this.position.clone();
    from.y += 1.55;
    const toPlayer = eye.clone().sub(from);
    const distance = toPlayer.length();
    const hidden = this.world.isHidden(player);
    const stealth = hidden ? 0.22 : player.detectionScale;
    const range = this.baseRange * modifiers.visionRange * stealth;
    if (distance > range) return { visible: false, level: 0 };

    const flat = toPlayer.clone();
    flat.y = 0;
    const forward = new THREE.Vector3(Math.sin(this.group.rotation.y), 0, Math.cos(this.group.rotation.y));
    const angleOkay = this.state === "chase" || forward.dot(flat.normalize()) > Math.cos(this.fov / 2);
    if (!angleOkay || this.world.lineBlocked(from, eye)) return { visible: false, level: 0 };

    const level = THREE.MathUtils.clamp(1 - distance / range, 0.15, 1);
    return { visible: true, level };
  }

  moveToward(target, speed, dt) {
    const direction = target.clone().sub(this.position);
    direction.y = 0;
    if (direction.lengthSq() < 0.001) return;
    direction.normalize();
    const step = direction.multiplyScalar(speed * dt);
    this.moveAxis("x", step.x);
    this.moveAxis("z", step.z);
    this.group.rotation.y = Math.atan2(direction.x, direction.z);
  }

  moveAxis(axis, amount) {
    if (amount === 0) return;
    const next = this.position.clone();
    next[axis] += amount;
    if (!this.world.collides(next, this.radius, 1.8)) this.position[axis] = next[axis];
  }

  randomNode() {
    return this.nodes[Math.floor(Math.random() * this.nodes.length)].clone();
  }

  sync() {
    this.group.position.copy(this.position);
  }
};
