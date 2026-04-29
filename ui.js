// UI is the only file that touches regular HTML. The game loop sends it a small
// state snapshot each frame, and it updates HUD text, screen effects, and minimap.
window.HH = window.HH || {};

window.HH.GameUI = class GameUI {
  constructor() {
    this.timer = document.querySelector("#timer");
    this.scoreText = document.querySelector("#scoreText");
    this.missionText = document.querySelector("#missionText");
    this.healthText = document.querySelector("#healthText");
    this.healthFill = document.querySelector("#healthFill");
    this.staminaText = document.querySelector("#staminaText");
    this.staminaFill = document.querySelector("#staminaFill");
    this.detectionPanel = document.querySelector("#detectionPanel");
    this.detectionFill = document.querySelector("#detectionFill");
    this.chaosBanner = document.querySelector("#chaosBanner");
    this.damageFlash = document.querySelector("#damageFlash");
    this.lowHealthOverlay = document.querySelector("#lowHealthOverlay");
    this.staminaBlur = document.querySelector("#staminaBlur");
    this.pauseHint = document.querySelector("#pauseHint");
    this.startMenu = document.querySelector("#startMenu");
    this.gameOverMenu = document.querySelector("#gameOverMenu");
    this.victoryMenu = document.querySelector("#victoryMenu");
    this.gameOverTitle = document.querySelector("#gameOverTitle");
    this.gameOverStats = document.querySelector("#gameOverStats");
    this.victoryStats = document.querySelector("#victoryStats");
    this.startButton = document.querySelector("#startButton");
    this.restartButton = document.querySelector("#restartButton");
    this.playAgainButton = document.querySelector("#playAgainButton");
    this.minimap = document.querySelector("#minimap");
    this.map = this.minimap.getContext("2d");
  }

  onStart(callback) {
    this.startButton.addEventListener("click", callback);
    this.restartButton.addEventListener("click", callback);
    this.playAgainButton.addEventListener("click", callback);
  }

  hideMenus() {
    this.startMenu.classList.remove("is-visible");
    this.gameOverMenu.classList.remove("is-visible");
    this.victoryMenu.classList.remove("is-visible");
  }

  showGameOver(reason, score, missionsComplete) {
    this.hideMenus();
    this.gameOverTitle.textContent = reason;
    this.gameOverStats.textContent = `Score: ${score} - Missions complete: ${missionsComplete}`;
    this.gameOverMenu.classList.add("is-visible");
  }

  showVictory(score, timeLeft, chaosSurvived) {
    this.hideMenus();
    this.victoryStats.textContent = `Score: ${score} - Bell buffer: ${Math.ceil(timeLeft)}s - Chaos events survived: ${chaosSurvived}`;
    this.victoryMenu.classList.add("is-visible");
  }

  setPointerHint(visible) {
    this.pauseHint.classList.toggle("is-visible", visible);
  }

  setChaos(message, alert = false) {
    this.chaosBanner.textContent = message;
    this.chaosBanner.classList.toggle("alert", alert);
  }

  flashHit() {
    this.damageFlash.classList.remove("hit");
    void this.damageFlash.offsetWidth;
    this.damageFlash.classList.add("hit");
  }

  update(state) {
    const minutes = Math.floor(state.timeLeft / 60).toString().padStart(2, "0");
    const seconds = Math.floor(state.timeLeft % 60).toString().padStart(2, "0");
    const health = clamp(state.health, 0, 100);
    const stamina = clamp(state.stamina, 0, 100);

    this.timer.textContent = `${minutes}:${seconds}`;
    this.scoreText.textContent = state.score;
    this.missionText.textContent = state.missionText;
    this.healthText.textContent = `${Math.round(health)}%`;
    this.healthFill.style.width = `${health}%`;
    this.staminaText.textContent = `${Math.round(stamina)}%`;
    this.staminaFill.style.width = `${stamina}%`;

    this.detectionPanel.classList.toggle("is-visible", state.detection > 0.04);
    this.detectionFill.style.width = `${Math.round(clamp(state.detection, 0, 1) * 100)}%`;
    this.lowHealthOverlay.style.opacity = health < 36 ? `${(36 - health) / 44}` : "0";
    this.staminaBlur.style.opacity = stamina < 22 ? `${(22 - stamina) / 34}` : "0";
  }

  drawMinimap(data) {
    const ctx = this.map;
    const size = this.minimap.width;
    const center = size / 2;
    const scale = 4.2;
    const yaw = data.player.yaw;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "rgba(3, 7, 14, 0.94)";
    ctx.fillRect(0, 0, size, size);

    // Rotate the whole map around the player so the player's view direction is always up.
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(-yaw);
    this.drawMapRects(ctx, data.hallways, data.player, scale, "rgba(84, 214, 255, 0.16)");
    this.drawMapRects(ctx, data.walls, data.player, scale, "rgba(248, 251, 255, 0.15)");
    this.drawMapRects(ctx, data.hideables, data.player, scale, "rgba(71, 217, 130, 0.22)");

    if (data.objective) {
      this.drawDot(ctx, data.objective, data.player, scale, "#ffd166", 5);
    }

    data.enemies.forEach((enemy) => {
      this.drawDot(ctx, enemy, data.player, scale, enemy.chasing ? "#ff4f57" : "#b388ff", enemy.chasing ? 5 : 4);
    });
    ctx.restore();

    // The player marker stays fixed in the center and points upward.
    ctx.fillStyle = "#47d982";
    ctx.beginPath();
    ctx.moveTo(center, center - 10);
    ctx.lineTo(center + 6, center + 7);
    ctx.lineTo(center - 6, center + 7);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
  }

  drawMapRects(ctx, rects, player, scale, color) {
    ctx.fillStyle = color;
    rects.forEach((rect) => {
      const x = (rect.x - rect.halfX - player.x) * scale;
      const y = (rect.z - rect.halfZ - player.z) * scale;
      ctx.fillRect(x, y, rect.halfX * 2 * scale, rect.halfZ * 2 * scale);
    });
  }

  drawDot(ctx, point, player, scale, color, size) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc((point.x - player.x) * scale, (point.z - player.z) * scale, size, 0, Math.PI * 2);
    ctx.fill();
  }
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
