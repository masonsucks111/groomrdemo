// Player implements Minecraft-style first-person movement with smoothed mouse look,
// acceleration, deceleration, sprinting, crouching, jumping, gravity, and head-bob.
window.HH = window.HH || {};

window.HH.Player = class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.position = new THREE.Vector3(-24, 0, 0);
    this.velocity = new THREE.Vector3();
    this.radius = 0.42;
    this.height = 1.82;
    this.eyeHeight = 1.62;
    this.yaw = Math.PI / 2;
    this.pitch = 0;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;
    this.mouseSensitivity = 0.00175;
    this.walkSpeed = 4.8;
    this.sprintSpeed = 7.2;
    this.crouchSpeed = 2.8;
    this.acceleration = 34;
    this.airAcceleration = 12;
    this.friction = 17;
    this.gravity = 24;
    this.jumpStrength = 8.2;
    this.grounded = true;
    this.crouching = false;
    this.crouchAmount = 0;
    this.health = 100;
    this.stamina = 100;
    this.bobTime = 0;
    this.detectionScale = 1;
    this.makeGroundShadow();
    this.makeViewModel();
    this.syncCamera();
  }

  makeGroundShadow() {
    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.44, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.24, depthWrite: false })
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.012;
    this.scene.add(this.shadow);
  }

  makeViewModel() {
    const sleeve = new THREE.MeshStandardMaterial({ color: 0x2aa7a0, roughness: 0.74 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd8a178, roughness: 0.58 });
    const book = new THREE.MeshStandardMaterial({ color: 0x1d2a44, roughness: 0.55 });
    this.viewModel = new THREE.Group();

    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.58, 6, 10), sleeve);
    arm.position.set(0.35, -0.38, -0.56);
    arm.rotation.set(0.92, 0.04, -0.35);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 8), skin);
    hand.position.set(0.45, -0.58, -0.86);
    const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.06), book);
    notebook.position.set(-0.28, -0.44, -0.75);
    notebook.rotation.set(0.22, -0.34, 0.08);

    this.viewModel.add(arm, hand, notebook);
    this.camera.add(this.viewModel);
  }

  reset() {
    this.position.set(-24, 0, 0);
    this.velocity.set(0, 0, 0);
    this.yaw = Math.PI / 2;
    this.pitch = 0;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;
    this.grounded = true;
    this.crouching = false;
    this.crouchAmount = 0;
    this.health = 100;
    this.stamina = 100;
    this.bobTime = 0;
    this.syncCamera();
  }

  look(deltaX, deltaY) {
    this.targetYaw -= deltaX * this.mouseSensitivity;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - deltaY * this.mouseSensitivity * 0.86, -1.25, 1.16);
  }

  update(dt, input, world, effects, modifiers) {
    this.yaw = lerpAngle(this.yaw, this.targetYaw, 1 - Math.pow(0.0005, dt));
    this.pitch = THREE.MathUtils.lerp(this.pitch, this.targetPitch, 1 - Math.pow(0.0008, dt));

    this.crouching = input.crouch;
    this.crouchAmount = approach(this.crouchAmount, this.crouching ? 1 : 0, dt * 7);
    this.height = THREE.MathUtils.lerp(1.82, 1.18, this.crouchAmount);
    this.eyeHeight = THREE.MathUtils.lerp(1.62, 1.02, this.crouchAmount);

    const wish = this.getWishDirection(input, modifiers.reverseControls);
    const moving = wish.lengthSq() > 0;
    const sprinting = moving && input.sprint && !this.crouching && this.grounded && this.stamina > 1;
    const mouseNudgeSpeed = input.mouseNudge > 0 && !input.mouseForward && !input.forward ? 0.65 : 1;
    const baseSpeed = (this.crouching ? this.crouchSpeed : (sprinting ? this.sprintSpeed : this.walkSpeed)) * mouseNudgeSpeed;
    const targetSpeed = baseSpeed * modifiers.playerSpeed;
    const accel = this.grounded ? this.acceleration : this.airAcceleration;

    if (moving) {
      wish.normalize().multiplyScalar(targetSpeed);
      this.velocity.x = approach(this.velocity.x, wish.x, accel * dt);
      this.velocity.z = approach(this.velocity.z, wish.z, accel * dt);
    } else if (this.grounded) {
      this.velocity.x = approach(this.velocity.x, 0, this.friction * dt);
      this.velocity.z = approach(this.velocity.z, 0, this.friction * dt);
    }

    if (input.jumpPressed && this.grounded && !this.crouching) {
      this.velocity.y = this.jumpStrength;
      this.grounded = false;
      effects.jump();
    }

    this.velocity.y -= this.gravity * dt;
    this.moveAxis("x", this.velocity.x * dt, world);
    this.moveAxis("z", this.velocity.z * dt, world);
    this.position.y += this.velocity.y * dt;

    if (this.position.y <= 0) {
      this.position.y = 0;
      this.velocity.y = 0;
      this.grounded = true;
    }

    this.stamina += sprinting ? -27 * dt : (this.crouching ? 13 : 16) * dt;
    this.stamina = THREE.MathUtils.clamp(this.stamina, 0, 100);

    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (this.grounded && horizontalSpeed > 0.35) {
      this.bobTime += dt * horizontalSpeed * (this.crouching ? 0.62 : 1);
      effects.footstep(this.position, horizontalSpeed, this.crouching);
    }

    this.detectionScale = (this.crouching ? 0.46 : 1) * (sprinting ? 1.3 : 1);
    this.syncCamera();
  }

  getWishDirection(input, reverse) {
    const wish = new THREE.Vector3();
    const forward = new THREE.Vector3(Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, Math.sin(this.yaw));
    const sign = reverse ? -1 : 1;
    if (input.forward || input.mouseForward || input.mouseNudge > 0) wish.addScaledVector(forward, sign);
    if (input.back) wish.addScaledVector(forward, -sign);
    if (input.right) wish.addScaledVector(right, sign);
    if (input.left) wish.addScaledVector(right, -sign);
    return wish;
  }

  moveAxis(axis, amount, world) {
    if (amount === 0) return;
    const next = this.position.clone();
    next[axis] += amount;
    if (!world.collides(next, this.radius, this.height)) {
      this.position[axis] = next[axis];
    } else {
      this.velocity[axis] = 0;
    }
  }

  damage(amount) {
    this.health = Math.max(0, this.health - amount);
  }

  syncCamera() {
    const bob = this.grounded ? Math.sin(this.bobTime * 1.75) * 0.035 * (1 - this.crouchAmount * 0.5) : 0;
    this.camera.position.set(this.position.x, this.position.y + this.eyeHeight + bob, this.position.z);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
    this.shadow.position.x = this.position.x;
    this.shadow.position.z = this.position.z;
    this.viewModel.position.y = Math.sin(this.bobTime * 1.75) * 0.016;
    this.viewModel.position.x = Math.sin(this.bobTime * 0.92) * 0.01;
  }
};

function approach(current, target, delta) {
  if (current < target) return Math.min(current + delta, target);
  if (current > target) return Math.max(current - delta, target);
  return target;
}

function lerpAngle(a, b, t) {
  const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + delta * THREE.MathUtils.clamp(t, 0, 1);
}
