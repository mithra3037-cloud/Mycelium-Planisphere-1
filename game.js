// game.js — Core game logic and state loop for Mycelium Planisphere

(function () {
  const BEST_KEY = "mycelium_planisphere_best_v1";

  const LEVEL_NAMES = [
    "I. Spore Awakening",
    "II. Amethyst Meridian",
    "III. Veil of Hyphae",
    "IV. Astral Rootwork",
    "V. Violet Zenith",
    "VI. Crown of Spores",
    "VII. Celestial Grove",
  ];

  const canvas = document.getElementById("gameCanvas");
  const hud = document.getElementById("hud");
  const playHint = document.getElementById("playHint");
  const levelNameEl = document.getElementById("levelNameValue");
  const timerEl = document.getElementById("timerValue");
  const livesEl = document.getElementById("livesValue");
  const movesEl = document.getElementById("movesValue");
  const scoreEl = document.getElementById("scoreValue");
  const nodesEl = document.getElementById("nodesValue");
  const constellationFill = document.getElementById("constellationFill");
  const comboBadge = document.getElementById("comboBadge");
  const musicBtn = document.getElementById("musicBtn");
  const muteBtn = document.getElementById("muteBtn");
  const pauseBtn = document.getElementById("pauseBtn");

  const titleOverlay = document.getElementById("titleOverlay");
  const levelIntroOverlay = document.getElementById("levelIntroOverlay");
  const objectivePanel = document.getElementById("objectivePanel");
  const objSporesEl = document.getElementById("objSpores");
  const objSporesCountEl = document.getElementById("objSporesCount");
  const objMatchEl = document.getElementById("objMatch");
  const instructionsOverlay = document.getElementById("instructionsOverlay");
  const exitOverlay = document.getElementById("exitOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const victoryOverlay = document.getElementById("victoryOverlay");
  const victoryScore = document.getElementById("victoryScore");
  const victoryTime = document.getElementById("victoryTime");
  const victoryMoves = document.getElementById("victoryMoves");
  const victoryLives = document.getElementById("victoryLives");
  const victory2Overlay = document.getElementById("victory2Overlay");
  const victory2Score = document.getElementById("victory2Score");
  const victory2Time = document.getElementById("victory2Time");
  const victory2Moves = document.getElementById("victory2Moves");
  const victory2Lives = document.getElementById("victory2Lives");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const bestScoreTitle = document.getElementById("bestScoreTitle");
  const finalScore = document.getElementById("finalScore");
  const finalBest = document.getElementById("finalBest");
  const finalCycle = document.getElementById("finalCycle");
  const finalLinks = document.getElementById("finalLinks");

  const sound = new window.SoundEngine();
  const renderer = new window.GraphicsRenderer(canvas);

  const state = {
    mode: "title", // 'title' | 'playing' | 'paused' | 'gameover'
    width: window.innerWidth,
    height: window.innerHeight,
    cx: window.innerWidth / 2,
    cy: window.innerHeight / 2,
    planisphereRadius: 240,
    maxLinkDistance: 210,
    ringAngle: 0,
    targetAngle: 0,
    targetAngle2: 0,
    aligned: false,
    aligned2: false,
    portalOpen: false,
    alignDiff: Math.PI,
    alignDiff2: Math.PI,
    wheelVelocity: 0,
    wheelFeedback: 0,
    score: 0,
    bestScore: parseInt(localStorage.getItem(BEST_KEY) || "0", 10) || 0,
    cycle: 1,
    linksWoven: 0,
    combo: 0,
    comboTimer: 0,
    pulseCharge: 100,
    vitality: 100,
    lives: 3,
    maxLives: 3,
    movesLeft: 10,
    wheelMovesSpent: 0,
    rotationAccum: 0,
    sporeCycleTimer: 0,
    activeHazardSlot: 0,
    timeLeft: 120,
    runTimer: 0,
    blightTimer: 0,
    nodes: [],
    edges: [],
    blights: [],
    pulseWaves: [],
    particles: [],
    popups: [],
    keys: {},
    drag: {
      active: false,
      fromNode: null,
      hoverNode: null,
      x: 0,
      y: 0,
    },
    wheelDrag: {
      active: false,
      lastAngle: 0,
    },
  };

  let lastTime = performance.now();
  let elapsed = 0;

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.cx = state.width * 0.5;
    state.cy = state.height * 0.5;
    state.planisphereRadius = Math.min(state.width, state.height) * 0.39;
    state.maxLinkDistance = Math.max(170, state.planisphereRadius * 0.88);
    renderer.resize(state.width, state.height);
    updateNodePositions();
  }

  function updateNodePositions() {
    for (const n of state.nodes) {
      if (n.isCore) {
        n.x = state.cx;
        n.y = state.cy;
      } else {
        const a = n.angle + state.ringAngle;
        n.x = state.cx + Math.cos(a) * n.distRatio * state.planisphereRadius;
        n.y = state.cy + Math.sin(a) * n.distRatio * state.planisphereRadius;
      }
    }
  }

  function spawnCycle(cycleNum) {
    state.nodes = [];
    state.edges = [];
    state.blights = [];

    // Core nexus at center
    state.nodes.push({
      id: 0,
      isCore: true,
      connected: true,
      angle: 0,
      distRatio: 0,
      x: state.cx,
      y: state.cy,
      radius: 14,
      phase: 0,
    });

    state.wheelMovesSpent = 0;
    state.rotationAccum = 0;
    state.aligned = false;

    if (cycleNum === 1) {
      // Beginner-friendly Level 1: 120s countdown, 3 lives, 4-spore constellation + 1 dormant obstacle
      state.timeLeft = 120;
      state.maxLives = 3;
      state.lives = 3;
      state.movesLeft = 10;
      state.targetAngle = state.ringAngle + 0.55;
      const lvl1Angles = [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75];
      lvl1Angles.forEach((baseAngle, i) => {
        state.nodes.push({
          id: i + 1,
          isCore: false,
          isHazard: false,
          connected: false,
          angle: baseAngle,
          distRatio: 0.48,
          x: 0,
          y: 0,
          radius: 10.5,
          phase: i * 0.9,
        });
      });
      state.nodes.push({
        id: 5,
        isCore: false,
        isHazard: true,
        triggered: false,
        connected: false,
        angle: -Math.PI * 0.5,
        distRatio: 0.78,
        x: 0,
        y: 0,
        radius: 10.5,
        phase: 0.4,
      });
      updateNodePositions();
      updateHUD();
      return;
    }

    if (cycleNum === 2) {
      // Level 2: 90s countdown, 2 lives, two split constellation lanes & 3 dormant obstacles
      state.timeLeft = 90;
      state.maxLives = 2;
      state.lives = 2;
      state.movesLeft = 12;
      state.aligned2 = false;
      state.targetAngle = state.ringAngle - 0.85;
      state.targetAngle2 = state.ringAngle + 1.05;
      // Inner lane (3 spores)
      const innerAngles = [-Math.PI * 0.6, 0, Math.PI * 0.6];
      innerAngles.forEach((baseAngle, i) => {
        state.nodes.push({
          id: i + 1,
          isCore: false,
          isHazard: false,
          connected: false,
          angle: baseAngle,
          distRatio: 0.42,
          x: 0,
          y: 0,
          radius: 9.5,
          phase: i * 1.1,
        });
      });
      // Outer lane (4 spores)
      const outerAngles = [-Math.PI * 0.8, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.8];
      outerAngles.forEach((baseAngle, i) => {
        state.nodes.push({
          id: 4 + i,
          isCore: false,
          isHazard: false,
          connected: false,
          angle: baseAngle,
          distRatio: 0.76,
          x: 0,
          y: 0,
          radius: 9.5,
          phase: i * 0.8 + 0.5,
        });
      });
      // 3 dormant spore obstacles positioned at split hyphae dead-ends
      const hazardAngles = [-Math.PI * 0.5, Math.PI * 0.5, Math.PI];
      hazardAngles.forEach((hAngle, h) => {
        state.nodes.push({
          id: 8 + h,
          isCore: false,
          isHazard: true,
          triggered: false,
          connected: false,
          angle: hAngle,
          distRatio: h === 2 ? 0.6 : 0.82,
          x: 0,
          y: 0,
          radius: 10.5,
          phase: h * 1.4,
        });
      });
      updateNodePositions();
      updateHUD();
      return;
    }

    const sporeCount = Math.min(5 + cycleNum, 11);
    state.movesLeft = sporeCount + 4;
    state.targetAngle = (Math.random() * 1.4 + 0.5) * (Math.random() > 0.5 ? 1 : -1) + state.ringAngle;
    for (let i = 0; i < sporeCount; i++) {
      const baseAngle = (i / sporeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const distRatio = i % 2 === 0 ? 0.42 + Math.random() * 0.16 : 0.7 + Math.random() * 0.22;
      state.nodes.push({
        id: i + 1,
        isCore: false,
        isHazard: false,
        connected: false,
        angle: baseAngle,
        distRatio,
        x: 0,
        y: 0,
        radius: 9.5,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Spawn dormant spore obstacle(s) at hyphae dead-end positions
    const hazardCount = Math.min(1 + Math.floor(cycleNum / 2), 3);
    for (let h = 0; h < hazardCount; h++) {
      const hAngle = ((h + 0.5) / hazardCount) * Math.PI * 2 + Math.random() * 0.4;
      state.nodes.push({
        id: sporeCount + h + 1,
        isCore: false,
        isHazard: true,
        triggered: false,
        connected: false,
        angle: hAngle,
        distRatio: 0.76 + (h % 2) * 0.08,
        x: 0,
        y: 0,
        radius: 10.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    updateNodePositions();
    updateHUD();
  }

  function startLevel(levelNum) {
    sound.init();
    state.mode = "playing";
    state.cycle = levelNum;
    if (levelNum === 1) {
      state.score = 0;
      state.linksWoven = 0;
    }
    state.combo = 0;
    state.comboTimer = 0;
    state.pulseCharge = 100;
    state.vitality = 100;
    state.portalOpen = false;
    state.wheelVelocity = 0;
    state.wheelFeedback = 0;
    state.sporeCycleTimer = 0;
    state.activeHazardSlot = 0;
    state.blightTimer = 2.6;
    state.pulseWaves = [];
    state.particles = [];
    state.popups = [];
    state.drag.active = false;
    state.drag.fromNode = null;
    state.wheelDrag.active = false;

    spawnCycle(levelNum);
    titleOverlay.classList.add("hidden");
    levelIntroOverlay.classList.add("hidden");
    instructionsOverlay.classList.add("hidden");
    exitOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    victory2Overlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    hud.classList.remove("hidden");
    objectivePanel.classList.remove("hidden");
    playHint.classList.remove("hidden");
    lastTime = performance.now();
    updateHUD();
  }

  function startGame() {
    startLevel(1);
  }

  function returnToMenu() {
    state.mode = "title";
    state.portalOpen = false;
    state.wheelVelocity = 0;
    state.drag.active = false;
    state.wheelDrag.active = false;
    hud.classList.add("hidden");
    objectivePanel.classList.add("hidden");
    playHint.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    victory2Overlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    levelIntroOverlay.classList.add("hidden");
    instructionsOverlay.classList.add("hidden");
    exitOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      pauseOverlay.classList.remove("hidden");
    } else if (state.mode === "paused") {
      state.mode = "playing";
      pauseOverlay.classList.add("hidden");
      lastTime = performance.now();
    }
  }

  function endGame() {
    state.mode = "gameover";
    sound.playGameOver();
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      localStorage.setItem(BEST_KEY, String(state.bestScore));
    }
    finalScore.textContent = state.score;
    finalBest.textContent = state.bestScore;
    finalCycle.textContent = state.cycle;
    finalLinks.textContent = state.linksWoven;
    bestScoreTitle.textContent = state.bestScore;

    hud.classList.add("hidden");
    objectivePanel.classList.add("hidden");
    playHint.classList.add("hidden");
    gameOverOverlay.classList.remove("hidden");
  }

  function triggerPulse() {
    if (state.mode !== "playing" || state.pulseCharge < 100) return;
    state.pulseCharge = 0;
    sound.playPulse();
    state.pulseWaves.push({ r: 16, alpha: 1 });

    let cleared = 0;
    for (let i = state.blights.length - 1; i >= 0; i--) {
      const b = state.blights[i];
      spawnParticles(b.x, b.y, "#ff5e78", 10);
      state.blights.splice(i, 1);
      cleared++;
    }
    if (cleared > 0) {
      const bonus = cleared * 40;
      state.score += bonus;
      spawnPopup(state.cx, state.cy - 28, `+${bonus} PULSE`, "#5ef2d6");
    }
    updateHUD();
  }

  function spawnBlight() {
    const angle = Math.random() * Math.PI * 2;
    const spawnDist = state.planisphereRadius + 46;
    state.blights.push({
      x: state.cx + Math.cos(angle) * spawnDist,
      y: state.cy + Math.sin(angle) * spawnDist,
      speed: 34 + state.cycle * 5.5,
      radius: 10,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 95;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 2.5,
        color,
        life: 1,
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 1 });
  }

  function getConnectedCount() {
    let count = 0;
    for (const n of state.nodes) {
      if (!n.isCore && !n.isHazard && n.connected) count++;
    }
    return count;
  }

  function getTotalSpores() {
    let count = 0;
    for (const n of state.nodes) {
      if (!n.isCore && !n.isHazard) count++;
    }
    return count;
  }

  function formatTime(sec) {
    const total = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function updateHUD() {
    const connected = getConnectedCount();
    const total = getTotalSpores() || 1;
    const pct = Math.min(100, Math.round((connected / total) * 100));

    levelNameEl.textContent = LEVEL_NAMES[(state.cycle - 1) % LEVEL_NAMES.length];
    timerEl.textContent = formatTime(state.timeLeft);
    timerEl.style.color = state.timeLeft <= 20 ? "#ff6b8b" : "";
    livesEl.textContent =
      "♥".repeat(Math.max(0, state.lives)) + "♡".repeat(Math.max(0, state.maxLives - state.lives));
    movesEl.textContent = state.movesLeft;
    scoreEl.textContent = state.score;
    nodesEl.textContent = `${connected}/${total}`;
    constellationFill.style.width = `${pct}%`;

    // Live objective panel progress
    objSporesCountEl.textContent = `${connected}/${total}`;
    const sporesDone = connected >= total;
    objSporesEl.classList.toggle("done", sporesDone);
    objSporesEl.firstChild.textContent = sporesDone ? "✓ Link Spores " : "○ Link Spores ";

    const bothMatched = state.cycle === 2 ? state.aligned && state.aligned2 : state.aligned;
    const matchCount = (state.aligned ? 1 : 0) + (state.cycle === 2 && state.aligned2 ? 1 : 0);
    objMatchEl.classList.toggle("done", bothMatched);
    objMatchEl.textContent =
      state.cycle === 2
        ? bothMatched
          ? "✓ Align Both Lanes (2/2)"
          : `○ Align Both Lanes (${matchCount}/2)`
        : state.aligned
          ? "✓ Align Star Wheel (Matched!)"
          : "○ Align Star Wheel";

    if (state.combo > 1) {
      comboBadge.textContent = `x${state.combo}`;
      comboBadge.classList.remove("hidden");
    } else {
      comboBadge.classList.add("hidden");
    }
  }

  function tryLink(fromNode, toNode) {
    if (!fromNode || !toNode || fromNode === toNode) return;
    if (!fromNode.connected || toNode.connected) return;
    const dist = Math.hypot(toNode.x - fromNode.x, toNode.y - fromNode.y);
    if (dist > state.maxLinkDistance) {
      spawnPopup(toNode.x, toNode.y - 16, "Too far", "#ff8a9b");
      return;
    }

    // Dormant spore obstacle penalty
    if (toNode.isHazard) {
      if (toNode.triggered) return;
      toNode.triggered = true;
      state.lives--;
      state.movesLeft = Math.max(0, state.movesLeft - 1);
      state.combo = 0;
      sound.playHit();
      spawnParticles(toNode.x, toNode.y, "#ff5e78", 22);
      spawnPopup(toNode.x, toNode.y - 18, "-1 LIFE · SPORE TRAP!", "#ff5e78");
      if (state.lives <= 0) {
        state.lives = 0;
        updateHUD();
        endGame();
        return;
      }
      updateHUD();
      return;
    }

    toNode.connected = true;
    state.edges.push({
      from: fromNode.id,
      to: toNode.id,
      curve: (Math.random() - 0.5) * 34,
      age: Math.random(),
    });

    state.combo = state.comboTimer > 0 ? Math.min(state.combo + 1, 9) : 1;
    state.comboTimer = 3.2;
    state.linksWoven++;
    state.movesLeft = Math.max(0, state.movesLeft - 1);
    const pts = 100 * state.combo;
    state.score += pts;
    state.pulseCharge = Math.min(100, state.pulseCharge + 24);
    state.vitality = Math.min(100, state.vitality + 5);

    sound.playLink(state.combo);
    spawnParticles(toNode.x, toNode.y, "#5ef2d6", 14);
    spawnPopup(toNode.x, toNode.y - 16, `+${pts}`, "#ffd479");

    // Check cycle completion
    const lanesReady = state.cycle === 2 ? state.aligned && state.aligned2 : true;
    if (getConnectedCount() >= getTotalSpores() && lanesReady) {
      const cycleBonus = 250 * state.cycle;
      state.score += cycleBonus;
      state.pulseCharge = 100;
      sound.playCycleComplete();
      spawnParticles(state.cx, state.cy, "#ffd479", 34);

      if (state.cycle === 1) {
        // Open glowing sky portal & show Level 1 Victory screen
        state.portalOpen = true;
        state.mode = "victory";
        sound.playPortalOpen();
        spawnPopup(state.cx, state.cy - 44, "SKY PORTAL OPENED!", "#5ef2d6");
        setTimeout(() => {
          if (state.mode !== "victory") return;
          victoryScore.textContent = state.score;
          victoryTime.textContent = formatTime(state.timeLeft);
          victoryMoves.textContent = state.movesLeft;
          victoryLives.textContent = state.lives;
          hud.classList.add("hidden");
          objectivePanel.classList.add("hidden");
          playHint.classList.add("hidden");
          victoryOverlay.classList.remove("hidden");
        }, 900);
        updateHUD();
        return;
      }

      if (state.cycle === 2) {
        // Open final sky portal & show Level 2 Victory screen
        state.portalOpen = true;
        state.mode = "victory";
        sound.playPortalOpen();
        spawnPopup(state.cx, state.cy - 44, "FINAL PORTAL OPENED!", "#ffd479");
        setTimeout(() => {
          if (state.mode !== "victory") return;
          victory2Score.textContent = state.score;
          victory2Time.textContent = formatTime(state.timeLeft);
          victory2Moves.textContent = state.movesLeft;
          victory2Lives.textContent = state.lives;
          hud.classList.add("hidden");
          objectivePanel.classList.add("hidden");
          playHint.classList.add("hidden");
          victory2Overlay.classList.remove("hidden");
        }, 900);
        updateHUD();
        return;
      }

      state.cycle++;
      spawnPopup(state.cx, state.cy - 38, `CYCLE ${state.cycle}! +${cycleBonus}`, "#5ef2d6");
      spawnCycle(state.cycle);
    } else if (state.movesLeft <= 0) {
      updateHUD();
      endGame();
      return;
    }

    updateHUD();
  }

  function findNodeAt(x, y, pad = 18) {
    let best = null;
    let bestDist = Infinity;
    for (const n of state.nodes) {
      const d = Math.hypot(x - n.x, y - n.y);
      if (d <= n.radius + pad && d < bestDist) {
        best = n;
        bestDist = d;
      }
    }
    return best;
  }

  function update(dt) {
    elapsed += dt;

    // Gentle idle rotation on title screen
    if (state.mode === "title") {
      state.ringAngle += dt * 0.12;
      updateNodePositions();
      return;
    }

    if (state.mode !== "playing") return;

    state.runTimer += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) {
      updateHUD();
      endGame();
      return;
    }

    // Smooth keyboard ring rotation (blocked when move budget reaches zero)
    const maxSpeed = 1.65;
    const accel = 5.4;
    let inputDir = 0;
    if (state.movesLeft > 0) {
      if (state.keys["ArrowLeft"] || state.keys["KeyA"]) inputDir -= 1;
      if (state.keys["ArrowRight"] || state.keys["KeyD"]) inputDir += 1;
    }

    if (inputDir !== 0) {
      state.wheelVelocity += inputDir * accel * dt;
    } else if (!state.wheelDrag.active) {
      // Smooth exponential damping when no input is held
      state.wheelVelocity *= Math.exp(-6.5 * dt);
      if (Math.abs(state.wheelVelocity) < 0.005) state.wheelVelocity = 0;
    }

    // Clamp rotation speed to prevent uncontrolled spinning
    if (state.movesLeft <= 0) {
      state.wheelVelocity = 0;
      state.wheelDrag.active = false;
    } else {
      state.wheelVelocity = Math.max(-maxSpeed, Math.min(maxSpeed, state.wheelVelocity));
    }

    const playerStep = state.wheelVelocity * dt;
    state.ringAngle += playerStep + (state.movesLeft > 0 ? 0.032 * dt : 0);

    // Spend 1 move per valid rotation increment (~0.45 rad)
    if (Math.abs(playerStep) > 0.002) {
      sound.playWheelTick();
    }
    const allTargetsAligned = state.cycle === 2 ? state.aligned && state.aligned2 : state.aligned;
    if (Math.abs(playerStep) > 0.0001 && !allTargetsAligned && state.movesLeft > 0) {
      state.rotationAccum += Math.abs(playerStep);
      if (state.rotationAccum >= 0.45) {
        state.rotationAccum -= 0.45;
        state.movesLeft = Math.max(0, state.movesLeft - 1);
        state.wheelMovesSpent++;
      }
    }

    // Visual feedback intensity driven by angular speed
    const targetFeedback = Math.min(1, Math.abs(state.wheelVelocity) / 0.85);
    state.wheelFeedback += (targetFeedback - state.wheelFeedback) * Math.min(1, dt * 10);

    // Constellation alignment matching system (single on L1, dual-target on L2)
    let diff = (state.ringAngle - state.targetAngle) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    state.alignDiff = Math.abs(diff);

    if (!state.aligned && state.alignDiff <= 0.14) {
      state.aligned = true;
      const refunded = state.wheelMovesSpent;
      state.movesLeft += refunded;
      state.wheelMovesSpent = 0;
      state.rotationAccum = 0;

      const bonus = 300 * state.cycle;
      state.score += bonus;
      state.pulseCharge = 100;
      state.pulseWaves.push({ r: state.planisphereRadius * 0.4, alpha: 1 });
      sound.playCycleComplete();
      spawnParticles(state.cx, state.cy, "#ffd479", 28);
      const refundText = refunded > 0 ? ` (+${refunded} MOVES)` : "";
      const label = state.cycle === 2 ? `LANE 1 MATCH! +${bonus}` : `MATCH! +${bonus}`;
      spawnPopup(state.cx, state.cy - state.planisphereRadius * 0.5, `${label}${refundText}`, "#ffd479");
    }

    if (state.cycle === 2) {
      let diff2 = (state.ringAngle - state.targetAngle2) % (Math.PI * 2);
      if (diff2 > Math.PI) diff2 -= Math.PI * 2;
      if (diff2 < -Math.PI) diff2 += Math.PI * 2;
      state.alignDiff2 = Math.abs(diff2);

      if (!state.aligned2 && state.alignDiff2 <= 0.14) {
        state.aligned2 = true;
        const refunded2 = state.wheelMovesSpent;
        state.movesLeft += refunded2;
        state.wheelMovesSpent = 0;
        state.rotationAccum = 0;

        const bonus2 = 400;
        state.score += bonus2;
        state.pulseCharge = 100;
        state.pulseWaves.push({ r: state.planisphereRadius * 0.55, alpha: 1 });
        sound.playCycleComplete();
        spawnParticles(state.cx, state.cy, "#5ef2d6", 32);
        const refundText2 = refunded2 > 0 ? ` (+${refunded2} MOVES)` : "";
        spawnPopup(state.cx, state.cy - state.planisphereRadius * 0.5, `LANE 2 MATCH! +${bonus2}${refundText2}`, "#5ef2d6");
      }
    }

    updateNodePositions();

    // Combo decay
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        updateHUD();
      }
    }

    // Passive pulse recharge
    if (state.pulseCharge < 100) {
      state.pulseCharge = Math.min(100, state.pulseCharge + dt * 6);
    }

    // Cycling spore obstacles on Level 2 shift position every 4.5s
    if (state.cycle === 2) {
      state.sporeCycleTimer += dt;
      if (state.sporeCycleTimer >= 4.5) {
        state.sporeCycleTimer = 0;
        const hazards = state.nodes.filter((n) => n.isHazard);
        if (hazards.length > 0) {
          state.activeHazardSlot = (state.activeHazardSlot + 1) % hazards.length;
          hazards.forEach((h, idx) => {
            h.triggered = idx !== state.activeHazardSlot;
            h.angle += 0.35;
          });
          const active = hazards[state.activeHazardSlot];
          spawnParticles(active.x, active.y, "#ff5e78", 10);
        }
      }
    }

    // Spawn blights
    state.blightTimer -= dt;
    if (state.blightTimer <= 0) {
      spawnBlight();
      state.blightTimer = Math.max(1.3, 4.2 - state.cycle * 0.35);
    }

    // Move blights toward core
    for (let i = state.blights.length - 1; i >= 0; i--) {
      const b = state.blights[i];
      const dx = state.cx - b.x;
      const dy = state.cy - b.y;
      const dist = Math.hypot(dx, dy) || 1;
      b.x += (dx / dist) * b.speed * dt;
      b.y += (dy / dist) * b.speed * dt;

      if (dist < 22) {
        state.blights.splice(i, 1);
        state.lives--;
        state.vitality = Math.max(0, state.lives * 34);
        state.combo = 0;
        sound.playHit();
        spawnParticles(state.cx, state.cy, "#ff5e78", 16);
        spawnPopup(state.cx, state.cy - 22, "-1 LIFE", "#ff5e78");
        if (state.lives <= 0) {
          state.lives = 0;
          state.vitality = 0;
          updateHUD();
          endGame();
          return;
        }
      }
    }

    // Pulse shockwaves
    for (let i = state.pulseWaves.length - 1; i >= 0; i--) {
      const w = state.pulseWaves[i];
      w.r += 420 * dt;
      w.alpha -= dt * 1.4;
      if (w.alpha <= 0) state.pulseWaves.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt * 1.6;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Floating popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 32 * dt;
      pop.life -= dt * 1.1;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    updateHUD();
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    renderer.render(state, elapsed);
    requestAnimationFrame(loop);
  }

  // Pointer input
  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state.mode !== "playing") return;
    sound.init();
    const pos = getPointerPos(e);
    const node = findNodeAt(pos.x, pos.y);
    if (node && node.connected && e.button === 0) {
      state.drag.active = true;
      state.drag.fromNode = node;
      state.drag.x = pos.x;
      state.drag.y = pos.y;
      return;
    }
    // Rotate star-wheel by dragging its rim (or right-click drag anywhere)
    const distFromCenter = Math.hypot(pos.x - state.cx, pos.y - state.cy);
    if (
      e.button === 2 ||
      (distFromCenter >= state.planisphereRadius * 0.86 &&
        distFromCenter <= state.planisphereRadius * 1.24)
    ) {
      if (state.movesLeft <= 0) {
        spawnPopup(state.cx, state.cy - 24, "No moves left", "#ff8a9b");
        return;
      }
      state.wheelDrag.active = true;
      state.wheelDrag.lastAngle = Math.atan2(pos.y - state.cy, pos.x - state.cx);
      state.wheelVelocity = 0;
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const pos = getPointerPos(e);
    state.drag.hoverNode = findNodeAt(pos.x, pos.y);
    if (state.drag.active) {
      state.drag.x = pos.x;
      state.drag.y = pos.y;
    } else if (state.wheelDrag.active) {
      const a = Math.atan2(pos.y - state.cy, pos.x - state.cx);
      let delta = a - state.wheelDrag.lastAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      delta = Math.max(-0.18, Math.min(0.18, delta));
      state.ringAngle += delta;
      state.wheelVelocity = Math.max(-1.65, Math.min(1.65, delta * 18));
      state.wheelDrag.lastAngle = a;
    }
  });

  canvas.addEventListener("wheel", (e) => {
    if (state.mode !== "playing") return;
    e.preventDefault();
    if (state.movesLeft <= 0) {
      spawnPopup(state.cx, state.cy - 24, "No moves left", "#ff8a9b");
      return;
    }
    const dir = Math.sign(e.deltaY);
    state.wheelVelocity = Math.max(-1.65, Math.min(1.65, state.wheelVelocity + dir * 0.42));
  }, { passive: false });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  window.addEventListener("pointerup", (e) => {
    if (state.wheelDrag.active) {
      state.wheelDrag.active = false;
    }
    if (!state.drag.active) return;
    const pos = getPointerPos(e);
    const target = findNodeAt(pos.x, pos.y, 24);
    if (target) {
      tryLink(state.drag.fromNode, target);
    }
    state.drag.active = false;
    state.drag.fromNode = null;
  });

  // Keyboard input
  window.addEventListener("keydown", (e) => {
    state.keys[e.code] = true;
    if (e.code === "Space" && state.mode === "playing") {
      e.preventDefault();
      triggerPulse();
    } else if ((e.code === "KeyP" || e.code === "Escape") && (state.mode === "playing" || state.mode === "paused")) {
      togglePause();
    } else if (e.code === "KeyM") {
      sound.init();
      const muted = sound.toggleMute();
      muteBtn.textContent = muted ? "🔇" : "🔊";
    } else if (e.code === "KeyR" && (state.mode === "playing" || state.mode === "gameover")) {
      startGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    state.keys[e.code] = false;
  });

  // UI Buttons
  document.getElementById("startBtn").addEventListener("click", () => {
    titleOverlay.classList.add("hidden");
    levelIntroOverlay.classList.remove("hidden");
  });
  document.getElementById("beginLevelBtn").addEventListener("click", startGame);
  document.getElementById("continueLevel2Btn").addEventListener("click", () => {
    victoryOverlay.classList.add("hidden");
    state.portalOpen = false;
    state.cycle = 2;
    state.mode = "playing";
    state.pulseCharge = 100;
    state.sporeCycleTimer = 0;
    state.activeHazardSlot = 0;
    hud.classList.remove("hidden");
    objectivePanel.classList.remove("hidden");
    playHint.classList.remove("hidden");
    spawnCycle(2);
    lastTime = performance.now();
  });
  document.getElementById("playAgainBtn").addEventListener("click", () => {
    victory2Overlay.classList.add("hidden");
    startGame();
  });
  document.getElementById("victoryMenuBtn").addEventListener("click", () => {
    victory2Overlay.classList.add("hidden");
    state.mode = "title";
    titleOverlay.classList.remove("hidden");
  });
  document.getElementById("instructionsBtn").addEventListener("click", () => {
    titleOverlay.classList.add("hidden");
    instructionsOverlay.classList.remove("hidden");
  });
  document.getElementById("backToMenuBtn").addEventListener("click", () => {
    instructionsOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
  });
  document.getElementById("exitBtn").addEventListener("click", () => {
    titleOverlay.classList.add("hidden");
    exitOverlay.classList.remove("hidden");
  });
  document.getElementById("returnMenuBtn").addEventListener("click", () => {
    exitOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
  });
  document.getElementById("resumeBtn").addEventListener("click", togglePause);
  document.getElementById("restartPauseBtn").addEventListener("click", () => startLevel(state.cycle));
  document.getElementById("pauseMenuBtn").addEventListener("click", returnToMenu);
  document.getElementById("restartBtn").addEventListener("click", () => startLevel(state.cycle));
  pauseBtn.addEventListener("click", togglePause);
  musicBtn.addEventListener("click", () => {
    sound.init();
    const muted = sound.toggleMusic();
    musicBtn.style.opacity = muted ? "0.42" : "1";
  });
  muteBtn.addEventListener("click", () => {
    sound.init();
    const muted = sound.toggleSFX();
    muteBtn.textContent = muted ? "🔇" : "🔊";
  });

  window.addEventListener("resize", resize);

  // Initialize title screen preview
  bestScoreTitle.textContent = state.bestScore;
  resize();
  spawnCycle(1);
  requestAnimationFrame(loop);
})();
