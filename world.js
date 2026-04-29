// World builds the school, owns collision geometry, and exposes map data for
// player movement, enemy line-of-sight, hiding, chaos lighting, and the minimap.
window.HH = window.HH || {};

window.HH.GameWorld = class GameWorld {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.hideables = [];
    this.hallways = [
      { x: 0, z: 0, halfX: 28, halfZ: 3.4 },
      { x: 0, z: 0, halfX: 3.4, halfZ: 28 },
      { x: -15, z: 0, halfX: 3, halfZ: 28 },
      { x: 15, z: 0, halfX: 3, halfZ: 28 }
    ];
    this.enemyNodes = [
      new THREE.Vector3(-22, 0, 0), new THREE.Vector3(-15, 0, -21),
      new THREE.Vector3(-15, 0, 21), new THREE.Vector3(0, 0, -22),
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 22),
      new THREE.Vector3(15, 0, -21), new THREE.Vector3(15, 0, 21),
      new THREE.Vector3(24, 0, 0), new THREE.Vector3(-8, 0, 0),
      new THREE.Vector3(8, 0, 0)
    ];
    this.enemySpawns = [
      new THREE.Vector3(-22, 0, 0), new THREE.Vector3(22, 0, 0),
      new THREE.Vector3(0, 0, -22), new THREE.Vector3(0, 0, 22),
      new THREE.Vector3(15, 0, 18)
    ];
    this.missionAnchors = {
      class: [
        { title: "Reach Math Class", position: new THREE.Vector3(0, 0, -14.2) },
        { title: "Reach Science Class", position: new THREE.Vector3(-15, 0, -14.2) },
        { title: "Reach Music Class", position: new THREE.Vector3(15, 0, -14.2) }
      ],
      locker: [
        { title: "Find homework in the blue lockers", position: new THREE.Vector3(-7.5, 0, -4.25) },
        { title: "Grab your project from the center lockers", position: new THREE.Vector3(2.6, 0, 4.25) }
      ],
      note: [
        { title: "Deliver the note to the office", position: new THREE.Vector3(22.6, 0, 0) },
        { title: "Deliver the hall pass to the library", position: new THREE.Vector3(0, 0, 14.25) }
      ],
      detention: [
        { title: "Escape detention through the south hall", position: new THREE.Vector3(15, 0, 21.2) },
        { title: "Slip out past the art room", position: new THREE.Vector3(-15, 0, 21.2) }
      ]
    };
    this.roomLights = [];
    this.emergencyLights = [];
    this.doors = [];
    this.objectiveGroup = null;
    this.time = 0;
  }

  build() {
    this.makeMaterials();
    this.addLighting();
    this.addSky();
    this.addFloor();
    this.addSchoolShell();
    this.addRooms();
    this.addHallwayProps();
    this.addEmergencyLights();
  }

  makeMaterials() {
    this.materials = {
      floor: new THREE.MeshStandardMaterial({ map: makeTileTexture("#abb7c1", "#dbe4ea"), roughness: 0.58, metalness: 0.02 }),
      wall: new THREE.MeshStandardMaterial({ map: makeWallTexture(), roughness: 0.86 }),
      trim: new THREE.MeshStandardMaterial({ color: 0x314154, roughness: 0.72 }),
      door: new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.68 }),
      locker: new THREE.MeshStandardMaterial({ map: makeLockerTexture(), roughness: 0.45, metalness: 0.36 }),
      bench: new THREE.MeshStandardMaterial({ color: 0x223044, roughness: 0.75 }),
      poster: new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x9bdcff, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.52 }),
      glowRed: new THREE.MeshBasicMaterial({ color: 0xff3344 }),
      objective: new THREE.MeshBasicMaterial({ color: 0x54d6ff, transparent: true, opacity: 0.64 })
    };
  }

  addLighting() {
    this.ambient = new THREE.AmbientLight(0x9eb4d1, 1.15);
    this.scene.add(this.ambient);

    this.sun = new THREE.DirectionalLight(0xffffff, 2.4);
    this.sun.position.set(-16, 28, 14);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -36;
    this.sun.shadow.camera.right = 36;
    this.sun.shadow.camera.top = 36;
    this.sun.shadow.camera.bottom = -36;
    this.scene.add(this.sun);

    for (let x of [-15, 0, 15]) {
      for (let z of [-18, -9, 0, 9, 18]) {
        const light = new THREE.PointLight(0xffefc0, 0.72, 9.5);
        light.position.set(x, 3.1, z);
        this.scene.add(light);
        this.roomLights.push(light);

        const panel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.05, 0.75), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
        panel.position.set(x, 3.26, z);
        this.scene.add(panel);
      }
    }
  }

  addSky() {
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 512;
    textureCanvas.height = 512;
    const ctx = textureCanvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#4e75a2");
    grad.addColorStop(0.6, "#1a2638");
    grad.addColorStop(1, "#07101d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 120; i += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.18 + Math.random() * 0.45})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 210, 2, 2);
    }

    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(95, 32, 16), new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide }));
    this.scene.add(sky);
  }

  addFloor() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), this.materials.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  addSchoolShell() {
    this.addBlock(0, -29, 58, 3.4, 0.6, this.materials.wall);
    this.addBlock(0, 29, 58, 3.4, 0.6, this.materials.wall);
    this.addBlock(-29, 0, 0.6, 3.4, 58, this.materials.wall);
    this.addBlock(29, 0, 0.6, 3.4, 58, this.materials.wall);
  }

  addRooms() {
    this.addRoom(-15, -18, 10, 10, 1, "SCIENCE");
    this.addRoom(0, -18, 10, 10, 1, "MATH");
    this.addRoom(15, -18, 10, 10, 1, "MUSIC");
    this.addRoom(-15, 18, 10, 10, -1, "ART");
    this.addRoom(0, 18, 10, 10, -1, "LIBRARY");
    this.addRoom(15, 18, 10, 10, -1, "DETENTION");
  }

  addRoom(x, z, width, depth, frontDir, label) {
    const backZ = z - frontDir * depth / 2;
    const frontZ = z + frontDir * depth / 2;
    const gap = 2.5;
    this.addBlock(x, backZ, width, 3.2, 0.42, this.materials.wall);
    this.addBlock(x - width / 2, z, 0.42, 3.2, depth, this.materials.wall);
    this.addBlock(x + width / 2, z, 0.42, 3.2, depth, this.materials.wall);
    this.addBlock(x - (width + gap) / 4, frontZ, (width - gap) / 2, 3.2, 0.42, this.materials.wall);
    this.addBlock(x + (width + gap) / 4, frontZ, (width - gap) / 2, 3.2, 0.42, this.materials.wall);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.12), this.materials.door);
    door.position.set(x - 0.72, 1.1, frontZ + frontDir * 0.1);
    door.rotation.y = frontDir > 0 ? 0.24 : Math.PI - 0.24;
    door.castShadow = true;
    this.scene.add(door);
    this.doors.push({ mesh: door, baseRotation: door.rotation.y, openRotation: door.rotation.y + frontDir * 1.1 });

    const sign = makeTextSprite(label, "#101928", "#f8fbff");
    sign.position.set(x, 2.58, frontZ + frontDir * 0.32);
    this.scene.add(sign);

    const rug = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.025, depth - 1.2), new THREE.MeshStandardMaterial({ color: 0x223044, roughness: 0.9 }));
    rug.position.set(x, 0.018, z);
    this.scene.add(rug);
  }

  addHallwayProps() {
    for (let x = -25; x <= 25; x += 2.1) {
      if (Math.abs(x) > 4) this.addLocker(x, -4.05);
      if (Math.abs(x) > 4) this.addLocker(x, 4.05);
    }

    [
      [-23.5, -10], [-23.5, 9], [23.5, -9], [23.5, 10],
      [-7.5, 8.2], [7.5, -8.2], [0, 11.7], [0, -11.7]
    ].forEach(([x, z]) => this.addBench(x, z));

    [
      [-2.4, -23.5], [2.4, 23.5], [-18.3, 0], [18.3, 0]
    ].forEach(([x, z]) => this.addPoster(x, z));
  }

  addLocker(x, z) {
    const locker = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.1, 0.36), this.materials.locker);
    locker.position.set(x, 1.05, z);
    locker.castShadow = true;
    locker.receiveShadow = true;
    this.scene.add(locker);
    const collider = this.addCollider(x, z, 0.43, 0.18, 2.1, true);
    this.hideables.push(collider);
  }

  addBench(x, z) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3, 0.42, 0.82), this.materials.bench);
    bench.position.set(x, 0.45, z);
    bench.castShadow = true;
    this.scene.add(bench);
    const collider = this.addCollider(x, z, 1.5, 0.41, 0.75, true);
    this.hideables.push(collider);
  }

  addPoster(x, z) {
    const poster = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.04), this.materials.poster);
    poster.position.set(x, 1.9, z);
    poster.castShadow = true;
    this.scene.add(poster);
  }

  addEmergencyLights() {
    const spots = [[-26, -26], [26, -26], [-26, 26], [26, 26], [0, 0], [-15, 0], [15, 0]];
    spots.forEach(([x, z]) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), this.materials.glowRed);
      bulb.position.set(x, 2.85, z);
      this.scene.add(bulb);
      const light = new THREE.PointLight(0xff3344, 0, 9);
      light.position.set(x, 2.65, z);
      this.scene.add(light);
      this.emergencyLights.push({ bulb, light });
    });
  }

  addBlock(x, z, width, height, depth, material, options = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, height / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    if (!options.noCollision) this.addCollider(x, z, width / 2, depth / 2, height, options.hideable);
    return mesh;
  }

  addCollider(x, z, halfX, halfZ, height = 3.2, hideable = false) {
    const collider = { x, z, halfX, halfZ, height, hideable };
    this.colliders.push(collider);
    return collider;
  }

  collides(position, radius, playerHeight = 1.8) {
    return this.colliders.some((box) => {
      if (position.y > box.height + 0.08 || position.y + playerHeight < 0) return false;
      const closestX = THREE.MathUtils.clamp(position.x, box.x - box.halfX, box.x + box.halfX);
      const closestZ = THREE.MathUtils.clamp(position.z, box.z - box.halfZ, box.z + box.halfZ);
      const dx = position.x - closestX;
      const dz = position.z - closestZ;
      return dx * dx + dz * dz < radius * radius;
    });
  }

  lineBlocked(start, end) {
    const distance = start.distanceTo(end);
    const steps = Math.max(2, Math.ceil(distance / 0.55));
    for (let i = 1; i < steps; i += 1) {
      const point = start.clone().lerp(end, i / steps);
      if (this.collides(point, 0.12, 1.6)) return true;
    }
    return false;
  }

  isHidden(player) {
    if (!player.crouching) return false;
    return this.hideables.some((box) => {
      const dx = player.position.x - box.x;
      const dz = player.position.z - box.z;
      return dx * dx + dz * dz < 2.4;
    });
  }

  setObjective(position, kind = "default") {
    if (!this.objectiveGroup) {
      this.objectiveGroup = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.045, 10, 64), this.materials.objective);
      ring.rotation.x = Math.PI / 2;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 2.2, 18), this.materials.objective);
      beam.position.y = 1.1;
      this.objectiveGroup.add(ring, beam);
      this.scene.add(this.objectiveGroup);
    }
    this.objectiveGroup.position.copy(position);
    this.objectiveGroup.children[0].material.color.set(kind === "locker" ? 0xffd166 : 0x54d6ff);
    this.objectiveGroup.children[1].material.color.set(kind === "locker" ? 0xffd166 : 0x54d6ff);
    this.objectiveGroup.visible = true;
  }

  clearObjective() {
    if (this.objectiveGroup) this.objectiveGroup.visible = false;
  }

  setFireDrill(active) {
    this.doors.forEach((door) => {
      door.mesh.rotation.y = active ? door.openRotation : door.baseRotation;
    });
  }

  update(dt, modifiers) {
    this.time += dt;
    const flicker = 0.62 + Math.sin(this.time * 9) * 0.16 + Math.sin(this.time * 21) * 0.05;
    this.roomLights.forEach((light, index) => {
      const localFlicker = index % 4 === 0 ? flicker : 1;
      light.intensity = (modifiers.darkness ? 0.12 : 0.72) * localFlicker;
    });

    this.ambient.intensity = modifiers.darkness ? 0.22 : 1.15;
    this.sun.intensity = modifiers.darkness ? 0.35 : 2.4;
    this.emergencyLights.forEach(({ bulb, light }, index) => {
      const pulse = modifiers.emergency ? 0.6 + Math.sin(this.time * 12 + index) * 0.4 : 0;
      bulb.visible = modifiers.emergency;
      light.intensity = Math.max(0, pulse) * 2.2;
    });

    if (this.objectiveGroup?.visible) {
      this.objectiveGroup.rotation.y += dt * 1.7;
      this.objectiveGroup.children[1].scale.y = 1 + Math.sin(this.time * 5) * 0.15;
    }
  }

  getMinimapData() {
    return {
      walls: this.colliders.filter((box) => !box.hideable),
      hideables: this.hideables,
      hallways: this.hallways
    };
  }
};

function makeTileTexture(a, b) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = (x / 64 + y / 64) % 2 ? b : "#c5d0d8";
      ctx.fillRect(x + 2, y + 2, 60, 60);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(x + 9, y + 9, 18, 5);
    }
  }
  return repeatTexture(canvas, 12, 12);
}

function makeWallTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#cdd6dd";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i += 1) {
    const value = 180 + Math.random() * 52;
    ctx.fillStyle = `rgba(${value},${value + 4},${value + 9},0.22)`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  ctx.fillStyle = "#4b6074";
  ctx.fillRect(0, 332, 512, 24);
  ctx.fillStyle = "#8fa2b1";
  ctx.fillRect(0, 356, 512, 156);
  return repeatTexture(canvas, 3, 2);
}

function makeWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#5e371e");
  grad.addColorStop(0.52, "#9a6335");
  grad.addColorStop(1, "#4b2a18");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = "rgba(35,18,8,0.28)";
  for (let x = 20; x < 256; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 10, 120, x - 10, 280, x + 8, 512);
    ctx.stroke();
  }
  return repeatTexture(canvas, 1, 1);
}

function makeLockerTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#3b7ba5";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(28, 28, 90, 9);
  ctx.fillRect(28, 64, 90, 9);
  ctx.fillStyle = "rgba(5,15,24,0.26)";
  ctx.fillRect(214, 20, 8, 212);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(0, 0, 256, 18);
  return repeatTexture(canvas, 1, 2);
}

function repeatTexture(canvas, x, y) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(x, y);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeTextSprite(text, bg, fg) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 152);
  ctx.fillStyle = fg;
  ctx.font = "900 54px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 82);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sprite.scale.set(2.4, 0.75, 1);
  return sprite;
}
