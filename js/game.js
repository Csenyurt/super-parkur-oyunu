/* ==========================================================================
   Süper Parkur Dünyası - Ana Oyun Motoru, Arayüz ve Tablet Kontrolleri
   ========================================================================== */

(function () {
  // ---- Kayıtlı Oyuncu Verisi ----
  let selectedAvatarId = "star_princess";
  let playerName = "";
  let mapRecords = {};

  try {
    const savedAv = localStorage.getItem("parkur_avatar_id");
    if (savedAv) selectedAvatarId = savedAv;
    const savedName = localStorage.getItem("parkur_player_name");
    if (savedName) playerName = savedName;
    const savedRec = localStorage.getItem("parkur_records");
    if (savedRec) mapRecords = JSON.parse(savedRec) || {};
  } catch (e) {}

  function saveProfile() {
    try {
      localStorage.setItem("parkur_avatar_id", selectedAvatarId);
      localStorage.setItem("parkur_player_name", playerName);
      localStorage.setItem("parkur_records", JSON.stringify(mapRecords));
    } catch (e) {}
  }

  function getDisplayName() {
    const trimmed = (playerName || "").trim();
    return trimmed.length > 0 ? trimmed : "Yıldız Oyuncu";
  }

  // ---- DOM Elemanları ----
  const menuTopbar = document.getElementById("menu-topbar");
  const screens = {
    avatar: document.getElementById("screen-avatar"),
    name: document.getElementById("screen-name"),
    map: document.getElementById("screen-map"),
    game: document.getElementById("screen-game")
  };
  const pills = {
    avatar: document.getElementById("pill-avatar"),
    name: document.getElementById("pill-name"),
    map: document.getElementById("pill-map")
  };

  const avatarGrid = document.getElementById("avatar-grid");
  const nameInput = document.getElementById("player-name-input");
  const namePreviewCanvas = document.getElementById("name-preview-canvas");
  const miniAvatarCanvas = document.getElementById("mini-avatar-canvas");
  const greetingTitle = document.getElementById("greeting-title");
  const mapGrid = document.getElementById("map-grid");

  const gameCanvas = document.getElementById("game-canvas");
  const gctx = gameCanvas.getContext("2d");

  const hudMapName = document.getElementById("hud-map-name");
  const hudStars = document.getElementById("hud-stars");
  const hudTime = document.getElementById("hud-time");
  const hudProgressFill = document.getElementById("hud-progress-fill");
  const hudProgressRunner = document.getElementById("hud-progress-runner");

  const countdownOverlay = document.getElementById("countdown-overlay");
  const countdownMapLabel = document.getElementById("countdown-map-label");
  const countdownNumber = document.getElementById("countdown-number");
  const toastBanner = document.getElementById("toast-banner");

  const victoryModal = document.getElementById("victory-modal");
  const victoryTitle = document.getElementById("victory-title");
  const victorySubtitle = document.getElementById("victory-subtitle");
  const victoryStars = document.getElementById("victory-stars");
  const victoryTime = document.getElementById("victory-time");
  const victoryAvatarCanvas = document.getElementById("victory-avatar-canvas");

  const dpadZone = document.getElementById("dpad-zone");
  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnJump = document.getElementById("btn-jump");

  let currentScreen = "avatar";
  const avatarCardCanvases = [];

  // ---- Ekran Geçişleri ----
  function showScreen(name) {
    currentScreen = name;
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.toggle("active", k === name);
    });

    if (name === "game") {
      menuTopbar.classList.add("hidden");
      resizeGameCanvas();
    } else {
      menuTopbar.classList.remove("hidden");
      gameState.running = false;
      Object.keys(pills).forEach(function (k) {
        pills[k].classList.toggle("active", k === name);
      });
    }

    if (name === "name") {
      nameInput.value = playerName;
    } else if (name === "map") {
      playerName = nameInput.value.trim();
      saveProfile();
      greetingTitle.textContent = "Hazır mısın, " + getDisplayName() + "?";
      renderMapCards();
    }
  }

  // ---- Ses & Tam Ekran Butonları ----
  function syncSoundButtons() {
    const icon = window.GameAudio.isEnabled() ? "🔊" : "🔇";
    document.getElementById("btn-sound-menu").textContent = icon;
    document.getElementById("btn-sound-game").textContent = icon;
  }

  function toggleFullscreen() {
    window.GameAudio.click();
    const doc = document;
    const el = doc.documentElement;
    if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } else {
      if (doc.exitFullscreen) doc.exitFullscreen().catch(function () {});
      else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
    }
  }

  document.getElementById("btn-sound-menu").addEventListener("click", function () {
    window.GameAudio.toggle();
    syncSoundButtons();
  });
  document.getElementById("btn-sound-game").addEventListener("click", function () {
    window.GameAudio.toggle();
    syncSoundButtons();
  });
  document.getElementById("btn-fullscreen-menu").addEventListener("click", toggleFullscreen);
  document.getElementById("btn-fullscreen-game").addEventListener("click", toggleFullscreen);
  syncSoundButtons();

  // Üst adım sekmeleri
  Object.keys(pills).forEach(function (key) {
    pills[key].addEventListener("click", function () {
      window.GameAudio.click();
      if (currentScreen === "name") {
        playerName = nameInput.value.trim();
        saveProfile();
      }
      showScreen(key);
    });
  });

  // ---- 1. Ekran: Avatar Kartlarını Oluştur ----
  function buildAvatarCards() {
    avatarGrid.innerHTML = "";
    avatarCardCanvases.length = 0;

    window.AVATARS.forEach(function (av) {
      const card = document.createElement("div");
      card.className = "avatar-card" + (av.id === selectedAvatarId ? " selected" : "");
      card.dataset.id = av.id;

      const cvs = document.createElement("canvas");
      cvs.width = 110;
      cvs.height = 110;

      const title = document.createElement("div");
      title.className = "avatar-name";
      title.textContent = av.name;

      const desc = document.createElement("div");
      desc.className = "avatar-desc";
      desc.textContent = av.desc;

      card.appendChild(cvs);
      card.appendChild(title);
      card.appendChild(desc);

      card.addEventListener("click", function () {
        window.GameAudio.unlock();
        window.GameAudio.click();
        selectedAvatarId = av.id;
        saveProfile();
        document.querySelectorAll(".avatar-card").forEach(function (el) {
          el.classList.toggle("selected", el.dataset.id === selectedAvatarId);
        });
      });

      avatarGrid.appendChild(card);
      avatarCardCanvases.push({ avatar: av, canvas: cvs, ctx: cvs.getContext("2d") });
    });
  }

  document.getElementById("btn-avatar-next").addEventListener("click", function () {
    window.GameAudio.unlock();
    window.GameAudio.click();
    showScreen("name");
  });

  // ---- 2. Ekran: İsim Girişi ----
  nameInput.addEventListener("input", function () {
    playerName = nameInput.value;
    saveProfile();
  });

  nameInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      window.GameAudio.click();
      showScreen("map");
    }
  });

  document.querySelectorAll(".chip-btn").forEach(function (chip) {
    chip.addEventListener("click", function () {
      window.GameAudio.click();
      playerName = chip.dataset.name;
      nameInput.value = playerName;
      saveProfile();
    });
  });

  document.getElementById("btn-name-back").addEventListener("click", function () {
    window.GameAudio.click();
    playerName = nameInput.value.trim();
    saveProfile();
    showScreen("avatar");
  });

  document.getElementById("btn-name-next").addEventListener("click", function () {
    window.GameAudio.click();
    playerName = nameInput.value.trim();
    saveProfile();
    showScreen("map");
  });

  document.getElementById("btn-change-profile").addEventListener("click", function () {
    window.GameAudio.click();
    showScreen("avatar");
  });

  // ---- 3. Ekran: 6 Parkur Haritası Kartları ----
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return (m < 10 ? "0" + m : "" + m) + ":" + (rem < 10 ? "0" + rem : "" + rem);
  }

  function renderMapCards() {
    mapGrid.innerHTML = "";
    window.MAPS.forEach(function (map, index) {
      const rec = mapRecords[map.id];
      const card = document.createElement("div");
      card.className = "map-card";
      card.style.background = map.cardGradient;

      let recText = "✨ Yeni Tur";
      if (rec && rec.completed) {
        recText = "🏆 ⭐ " + rec.bestStars + "/" + rec.totalStars + " • " + formatTime(rec.bestTime);
      } else if (rec && rec.bestStars > 0) {
        recText = "⭐ " + rec.bestStars + " toplandı";
      }

      card.innerHTML =
        '<div class="map-card-top">' +
          '<span class="map-num-pill">HARİTA ' + map.order + '</span>' +
          '<span class="map-emoji">' + map.emoji + '</span>' +
        '</div>' +
        '<div class="map-card-body">' +
          '<div class="map-card-title">' + map.title + '</div>' +
          '<div class="map-card-desc">' + map.shortDesc + '</div>' +
        '</div>' +
        '<div class="map-card-footer">' +
          '<span class="map-record">' + recText + '</span>' +
          '<span class="map-play-pill">Başla ▶</span>' +
        '</div>';

      card.addEventListener("click", function () {
        window.GameAudio.unlock();
        window.GameAudio.click();
        startMap(index);
      });

      mapGrid.appendChild(card);
    });
  }

  // ==========================================================================
  // PARKUR OYUN MOTORU
  // ==========================================================================

  const controls = {
    keyLeft: false,
    keyRight: false,
    touchLeft: false,
    touchRight: false,
    mouseLeft: false,
    mouseRight: false,
    jumpBufferTimer: 0
  };

  const gameState = {
    running: false,
    pausedForCountdown: false,
    finished: false,
    mapIndex: 0,
    mapDef: null,
    course: null,
    worldTime: 0,
    elapsedTime: 0,
    collectedStars: 0,
    totalStars: 0,
    camX: 0,
    camY: 200,
    viewW: 960,
    viewH: 540,
    dpr: 1,
    particles: [],
    confetti: [],
    toastTimer: 0,
    player: {
      x: 150,
      y: 420,
      vx: 0,
      vy: 0,
      w: 28,
      h: 48,
      facing: 1,
      grounded: false,
      standingPlat: null,
      coyoteTimer: 0,
      airJumpAvailable: true,
      speedBoostTimer: 0,
      invulnTimer: 0,
      squashX: 1,
      squashY: 1,
      spawnX: 150,
      spawnY: 420,
      trailTimer: 0
    }
  };

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove("hidden");
    gameState.toastTimer = 1.9;
  }

  function resizeGameCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rectW = window.innerWidth;
    const rectH = window.innerHeight;
    gameCanvas.width = Math.floor(rectW * dpr);
    gameCanvas.height = Math.floor(rectH * dpr);

    // Tablet ve telefonlarda tutarlı bir görüş alanı için dinamik ölçekleme
    const targetH = Math.max(480, Math.min(620, rectH));
    const scale = rectH / targetH;
    gameState.dpr = dpr * scale;
    gameState.viewW = rectW / scale;
    gameState.viewH = targetH;
  }

  window.addEventListener("resize", function () {
    if (currentScreen === "game") resizeGameCanvas();
  });

  // ---- Parçacık Efektleri ----
  function spawnParticles(x, y, colors, count, speedScale) {
    const cols = Array.isArray(colors) ? colors : [colors];
    const sp = speedScale || 1;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (40 + Math.random() * 130) * sp;
      gameState.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        size: 3 + Math.random() * 4.5,
        color: cols[i % cols.length],
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function spawnVictoryConfetti() {
    gameState.confetti = [];
    const cols = ["#ff4d94", "#ffd166", "#16db93", "#38b6ff", "#b388ff", "#ff9f1c"];
    for (let i = 0; i < 85; i++) {
      gameState.confetti.push({
        x: Math.random() * gameState.viewW,
        y: -20 - Math.random() * 260,
        vx: (Math.random() - 0.5) * 90,
        vy: 110 + Math.random() * 160,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        w: 7 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        color: cols[i % cols.length]
      });
    }
  }

  // ---- Harita Başlatma & Geri Sayım ("ve parkur başlasın!") ----
  let countdownTimers = [];

  function clearCountdownTimers() {
    for (let i = 0; i < countdownTimers.length; i++) {
      clearTimeout(countdownTimers[i]);
    }
    countdownTimers = [];
  }

  function startMap(index) {
    clearCountdownTimers();
    victoryModal.classList.add("hidden");
    toastBanner.classList.add("hidden");

    const mapDef = window.MAPS[index] || window.MAPS[0];
    const course = mapDef.build();

    // Platform çalışma zamanı özelliklerini hazırla
    course.platforms.forEach(function (p) {
      p.curX = p.x;
      p.curY = p.y;
      p.prevX = p.x;
      p.prevY = p.y;
      p.dx = 0;
      p.dy = 0;
      p.bounceAnim = 0;
      p.crumbleState = "solid";
      p.crumbleTimer = 0;
    });

    let totalValue = 0;
    course.stars.forEach(function (s) {
      s.collected = false;
      totalValue += s.big ? 3 : 1;
    });

    gameState.mapIndex = index;
    gameState.mapDef = mapDef;
    gameState.course = course;
    gameState.worldTime = 0;
    gameState.elapsedTime = 0;
    gameState.collectedStars = 0;
    gameState.totalStars = totalValue;
    gameState.particles = [];
    gameState.confetti = [];
    gameState.finished = false;
    gameState.running = true;
    gameState.pausedForCountdown = true;

    const startPlat = course.platforms[0];
    const pl = gameState.player;
    pl.x = startPlat.x + startPlat.w * 0.48;
    pl.y = startPlat.y;
    pl.vx = 0;
    pl.vy = 0;
    pl.facing = 1;
    pl.grounded = true;
    pl.standingPlat = startPlat;
    pl.coyoteTimer = 0;
    pl.airJumpAvailable = true;
    pl.speedBoostTimer = 0;
    pl.invulnTimer = 0;
    pl.squashX = 1;
    pl.squashY = 1;
    pl.spawnX = pl.x;
    pl.spawnY = pl.y;

    showScreen("game");

    gameState.camX = Math.max(0, pl.x - gameState.viewW * 0.3);
    gameState.camY = pl.y - gameState.viewH * 0.56;

    hudMapName.textContent = mapDef.emoji + " " + mapDef.title;
    updateHud();

    // 3 - 2 - 1 - BAŞLA! Geri Sayımı
    countdownMapLabel.textContent = mapDef.emoji + " " + mapDef.title;
    countdownNumber.textContent = "3";
    countdownOverlay.classList.remove("hidden");
    window.GameAudio.countdown(false);

    const steps = [
      { delay: 620, text: "2", go: false },
      { delay: 1240, text: "1", go: false },
      { delay: 1860, text: "BAŞLA! 🚀", go: true }
    ];

    steps.forEach(function (st) {
      const tid = setTimeout(function () {
        countdownNumber.textContent = st.text;
        window.GameAudio.countdown(st.go);
        if (st.go) {
          gameState.pausedForCountdown = false;
        }
      }, st.delay);
      countdownTimers.push(tid);
    });

    const hideId = setTimeout(function () {
      countdownOverlay.classList.add("hidden");
      gameState.pausedForCountdown = false;
    }, 2380);
    countdownTimers.push(hideId);
  }

  function updateHud() {
    hudStars.textContent = gameState.collectedStars + " / " + gameState.totalStars;
    hudTime.textContent = formatTime(gameState.elapsedTime);

    if (gameState.course) {
      const startX = gameState.course.platforms[0].x;
      const endX = gameState.course.finishGate.x;
      const pct = Math.max(0, Math.min(100, ((gameState.player.x - startX) / (endX - startX)) * 100));
      hudProgressFill.style.width = pct.toFixed(1) + "%";
      hudProgressRunner.style.left = pct.toFixed(1) + "%";
    }
  }

  // ---- Zıplama Tetikleyici ----
  function requestJump() {
    window.GameAudio.unlock();
    controls.jumpBufferTimer = 0.15;
  }

  function executeJumpIfPossible() {
    if (controls.jumpBufferTimer <= 0) return;
    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);

    if (pl.grounded || pl.coyoteTimer > 0) {
      // 1. Zıplama
      pl.vy = -565;
      pl.grounded = false;
      pl.standingPlat = null;
      pl.coyoteTimer = 0;
      pl.airJumpAvailable = true;
      pl.squashX = 0.82;
      pl.squashY = 1.22;
      controls.jumpBufferTimer = 0;
      window.GameAudio.jump();
      spawnParticles(pl.x, pl.y, av.trailColors, 7, 0.8);
    } else if (pl.airJumpAvailable) {
      // 2. Zıplama (Havada Çift Zıplama!)
      pl.vy = -515;
      pl.airJumpAvailable = false;
      pl.squashX = 0.84;
      pl.squashY = 1.2;
      controls.jumpBufferTimer = 0;
      window.GameAudio.doubleJump();
      spawnParticles(pl.x, pl.y - 6, av.trailColors, 12, 1.0);
    }
  }

  function respawnAtCheckpoint() {
    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);
    window.GameAudio.respawn();
    spawnParticles(pl.x, Math.min(pl.y, gameState.camY + gameState.viewH - 30), av.trailColors, 14, 1.1);

    // Kırılan bulut/taş platformlarını hemen geri getir
    gameState.course.platforms.forEach(function (p) {
      if (p.type === "crumble") {
        p.crumbleState = "solid";
        p.crumbleTimer = 0;
      }
    });

    pl.x = pl.spawnX;
    pl.y = pl.spawnY - 4;
    pl.vx = 0;
    pl.vy = 0;
    pl.grounded = false;
    pl.standingPlat = null;
    pl.airJumpAvailable = true;
    pl.invulnTimer = 0.9;
    pl.squashX = 1.2;
    pl.squashY = 0.82;
  }

  function completeMap() {
    if (gameState.finished) return;
    gameState.finished = true;
    window.GameAudio.victory();
    spawnVictoryConfetti();

    const mapDef = gameState.mapDef;
    const prev = mapRecords[mapDef.id] || { completed: false, bestStars: 0, totalStars: gameState.totalStars, bestTime: 99999 };
    mapRecords[mapDef.id] = {
      completed: true,
      bestStars: Math.max(prev.bestStars || 0, gameState.collectedStars),
      totalStars: gameState.totalStars,
      bestTime: prev.completed ? Math.min(prev.bestTime, gameState.elapsedTime) : gameState.elapsedTime
    };
    saveProfile();

    victoryTitle.textContent = "Harikasın, " + getDisplayName() + "! 🎉";
    victorySubtitle.textContent = mapDef.title + " Tamamlandı!";
    victoryStars.textContent = "⭐ " + gameState.collectedStars + " / " + gameState.totalStars;
    victoryTime.textContent = "⏱️ " + formatTime(gameState.elapsedTime);

    const btnNext = document.getElementById("btn-victory-next");
    if (gameState.mapIndex < window.MAPS.length - 1) {
      const nextMap = window.MAPS[gameState.mapIndex + 1];
      btnNext.textContent = nextMap.title + " ➜";
    } else {
      btnNext.textContent = "1. Parkura Dön 🌟";
    }

    setTimeout(function () {
      victoryModal.classList.remove("hidden");
    }, 550);
  }

  // ---- Fizik & Dünya Güncellemesi ----
  function updateGame(dt) {
    if (!gameState.running || !gameState.course) return;

    gameState.worldTime += dt;

    if (gameState.toastTimer > 0) {
      gameState.toastTimer -= dt;
      if (gameState.toastTimer <= 0) {
        toastBanner.classList.add("hidden");
      }
    }

    // Parçacıkları güncelle
    for (let i = gameState.particles.length - 1; i >= 0; i--) {
      const pt = gameState.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) gameState.particles.splice(i, 1);
    }

    // Kutlama Konfetilerini güncelle
    for (let i = 0; i < gameState.confetti.length; i++) {
      const cf = gameState.confetti[i];
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vrot * dt;
      if (cf.y > gameState.viewH + 30) {
        cf.y = -20;
        cf.x = Math.random() * gameState.viewW;
      }
    }

    // Platform Hareketlerini ve Durumlarını Güncelle
    const course = gameState.course;
    for (let i = 0; i < course.platforms.length; i++) {
      const p = course.platforms[i];
      p.prevX = p.curX;
      p.prevY = p.curY;

      if (p.type === "moving") {
        const offset = Math.sin(gameState.worldTime * p.moveSpeed + p.movePhase) * p.moveRange;
        if (p.moveAxis === "x") {
          p.curX = p.x + offset;
        } else {
          p.curY = p.y + offset;
        }
      }

      p.dx = p.curX - p.prevX;
      p.dy = p.curY - p.prevY;

      if (p.bounceAnim > 0) {
        p.bounceAnim = Math.max(0, p.bounceAnim - dt * 3.5);
      }

      if (p.type === "crumble") {
        if (p.crumbleState === "shaking") {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            p.crumbleState = "gone";
            p.crumbleTimer = 2.1;
            spawnParticles(p.curX + p.w * 0.5, p.curY + 10, [gameState.mapDef.theme.crumbleColor, "#ffffff"], 10, 0.8);
          }
        } else if (p.crumbleState === "gone") {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            p.crumbleState = "solid";
          }
        }
      }
    }

    if (gameState.pausedForCountdown || gameState.finished) {
      updateHud();
      return;
    }

    gameState.elapsedTime += dt;

    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);

    // Squash & Stretch yumuşatma
    pl.squashX += (1 - pl.squashX) * Math.min(1, dt * 14);
    pl.squashY += (1 - pl.squashY) * Math.min(1, dt * 14);

    if (pl.invulnTimer > 0) pl.invulnTimer -= dt;
    if (pl.speedBoostTimer > 0) pl.speedBoostTimer -= dt;
    if (controls.jumpBufferTimer > 0) controls.jumpBufferTimer -= dt;

    // Hareketli platform taşıması
    if (pl.grounded && pl.standingPlat) {
      if (pl.standingPlat.type === "crumble" && pl.standingPlat.crumbleState === "gone") {
        pl.grounded = false;
        pl.standingPlat = null;
      } else {
        pl.x += pl.standingPlat.dx;
        pl.y += pl.standingPlat.dy;
      }
    }

    // Sağ - Sol Girdisi
    const moveLeft = controls.keyLeft || controls.touchLeft || controls.mouseLeft;
    const moveRight = controls.keyRight || controls.touchRight || controls.mouseRight;
    let dir = 0;
    if (moveLeft && !moveRight) dir = -1;
    else if (moveRight && !moveLeft) dir = 1;

    if (dir !== 0) pl.facing = dir;

    const maxSpeed = pl.speedBoostTimer > 0 ? 395 : 285;
    const targetVx = dir * maxSpeed;
    const accel = pl.grounded ? 16 : 11;
    pl.vx += (targetVx - pl.vx) * Math.min(1, dt * accel);
    if (Math.abs(pl.vx) < 3 && dir === 0) pl.vx = 0;

    // Coyote Time
    if (pl.grounded) {
      pl.coyoteTimer = 0.14;
    } else if (pl.coyoteTimer > 0) {
      pl.coyoteTimer -= dt;
    }

    // Zıplama kontrolü
    executeJumpIfPossible();

    // Yerçekimi
    const grav = 1350 * (gameState.mapDef.gravityScale || 1);
    pl.vy = Math.min(920, pl.vy + grav * dt);

    const prevY = pl.y;
    pl.x += pl.vx * dt;
    pl.y += pl.vy * dt;

    // Sol sınır koruması
    if (pl.x < 40) {
      pl.x = 40;
      pl.vx = 0;
    }

    // Platform Üst İniş Çarpışması (Tek Yönlü Üstten Katı Platformlar - kafa çarpmasını önler!)
    let landedPlat = null;
    if (pl.vy >= 0) {
      const halfW = pl.w * 0.46;
      for (let i = 0; i < course.platforms.length; i++) {
        const p = course.platforms[i];
        if (p.type === "crumble" && p.crumbleState === "gone") continue;

        const withinX = pl.x + halfW > p.curX + 3 && pl.x - halfW < p.curX + p.w - 3;
        if (!withinX) continue;

        const wasAbove = prevY <= p.prevY + 13;
        const nowAtOrBelow = pl.y >= p.curY - 2;

        if (wasAbove && nowAtOrBelow) {
          if (!landedPlat || p.curY < landedPlat.curY) {
            landedPlat = p;
          }
        }
      }
    }

    if (landedPlat) {
      pl.y = landedPlat.curY;

      if (landedPlat.type === "bouncy") {
        // Trambolin / Zıpzıp Mantar / Denizanası / Lav Gayzeri!
        pl.vy = -825;
        pl.grounded = false;
        pl.standingPlat = null;
        pl.airJumpAvailable = true;
        pl.squashX = 0.76;
        pl.squashY = 1.3;
        landedPlat.bounceAnim = 1;
        window.GameAudio.bounce();
        spawnParticles(pl.x, pl.y, [gameState.mapDef.theme.bounceColor, "#ffffff", "#ffd166"], 16, 1.25);
      } else {
        if (!pl.grounded && pl.vy > 180) {
          pl.squashX = 1.18;
          pl.squashY = 0.84;
        }
        pl.vy = 0;
        pl.grounded = true;
        pl.standingPlat = landedPlat;
        pl.airJumpAvailable = true;

        if (landedPlat.type === "speed") {
          if (pl.speedBoostTimer <= 0.1) window.GameAudio.star();
          pl.speedBoostTimer = 1.35;
        } else if (landedPlat.type === "crumble" && landedPlat.crumbleState === "solid") {
          landedPlat.crumbleState = "shaking";
          landedPlat.crumbleTimer = 1.15;
        }
      }
    } else {
      pl.grounded = false;
      pl.standingPlat = null;
    }

    // Koşma / Hız İzi Parçacıkları
    pl.trailTimer -= dt;
    if (pl.trailTimer <= 0 && (Math.abs(pl.vx) > 120 || !pl.grounded)) {
      pl.trailTimer = pl.speedBoostTimer > 0 ? 0.04 : 0.09;
      const col = av.trailColors[Math.floor(Math.random() * av.trailColors.length)];
      gameState.particles.push({
        x: pl.x - pl.facing * 8 + (Math.random() - 0.5) * 8,
        y: pl.y - 10 - Math.random() * 14,
        vx: -pl.vx * 0.15,
        vy: -15 - Math.random() * 20,
        size: pl.speedBoostTimer > 0 ? 5.5 : 3.6,
        color: col,
        life: 0.32,
        maxLife: 0.32
      });
    }

    // Yıldız Toplama
    for (let i = 0; i < course.stars.length; i++) {
      const st = course.stars[i];
      if (st.collected) continue;
      const dx = pl.x - st.x;
      const dy = (pl.y - 24) - st.y;
      const hitR = st.big ? 40 : 32;
      if (dx * dx + dy * dy <= hitR * hitR) {
        st.collected = true;
        gameState.collectedStars += st.big ? 3 : 1;
        if (st.big) {
          window.GameAudio.bigStar();
          spawnParticles(st.x, st.y, ["#ffd166", "#ff70a6", "#72efdd", "#ffffff"], 20, 1.3);
        } else {
          window.GameAudio.star();
          spawnParticles(st.x, st.y, ["#ffd166", "#fff3b0", "#ffffff"], 9, 0.85);
        }
      }
    }

    // Kayıt Bayrakları (Checkpoints)
    for (let i = 0; i < course.checkpoints.length; i++) {
      const cp = course.checkpoints[i];
      if (cp.reached) continue;
      if (Math.abs(pl.x - cp.x) < 44 && Math.abs(pl.y - cp.y) < 75) {
        cp.reached = true;
        pl.spawnX = cp.x;
        pl.spawnY = cp.y;
        window.GameAudio.checkpoint();
        showToast("🚩 Kayıt Noktası Alındı!");
        spawnParticles(cp.x, cp.y - 36, ["#16db93", "#ffd166", "#ffffff"], 18, 1.2);
      }
    }

    // Küçük Engeller (Hazards)
    if (pl.invulnTimer <= 0) {
      for (let i = 0; i < course.hazards.length; i++) {
        const hz = course.hazards[i];
        const dx = pl.x - hz.x;
        const dy = (pl.y - 14) - (hz.y - 10);
        if (dx * dx + dy * dy < 20 * 20) {
          respawnAtCheckpoint();
          break;
        }
      }
    }

    // Boşluğa / Lava Düşme Kontrolü
    if (pl.y > course.fallLimitY) {
      respawnAtCheckpoint();
    }

    // Bitiş Kapısına Ulaşma Kontrolü
    const fg = course.finishGate;
    if (Math.abs(pl.x - fg.x) < 52 && Math.abs(pl.y - fg.y) < 95) {
      completeMap();
    }

    // Yumuşak Kamera Takibi (İleriyi rahat gösterecek şekilde önden gider)
    const targetCamX = Math.max(0, pl.x - gameState.viewW * 0.33 + pl.facing * 38);
    const targetCamY = Math.max(-80, Math.min(260, pl.y - gameState.viewH * 0.56));
    gameState.camX += (targetCamX - gameState.camX) * Math.min(1, dt * 7.5);
    gameState.camY += (targetCamY - gameState.camY) * Math.min(1, dt * 5.5);

    updateHud();
  }

  // ==========================================================================
  // DÜNYA, PLATFORM VE NESNE ÇİZİMİ
  // ==========================================================================

  function drawRounded(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawStarShape(ctx, cx, cy, outerR, innerR, rot) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot + (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawPlatform(ctx, p, mapDef, time) {
    const th = mapDef.theme;

    if (p.type === "crumble" && p.crumbleState === "gone") {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      drawRounded(ctx, p.curX, p.curY, p.w, p.h, 12);
      ctx.stroke();
      ctx.restore();
      return;
    }

    let shakeX = 0;
    let shakeY = 0;
    if (p.type === "crumble" && p.crumbleState === "shaking") {
      shakeX = Math.sin(time * 55) * 3.5;
      shakeY = Math.cos(time * 48) * 1.8;
    }

    const x = p.curX + shakeX;
    const y = p.curY + shakeY - p.bounceAnim * 6;
    const w = p.w;
    const h = p.h;

    ctx.save();

    // Alt Gölge
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    drawRounded(ctx, x + 2, y + 5, w, h, 12);
    ctx.fill();

    // Cennet Parkuru Özel Pofuduk Bulut Görünümü
    if (mapDef.id === "cennet" && p.type !== "speed") {
      ctx.fillStyle = p.type === "crumble" ? "#e0f2fe" : (p.type === "bouncy" ? "#fef08a" : "#ffffff");
      drawRounded(ctx, x, y, w, h, 14);
      ctx.fill();

      const bumps = Math.max(3, Math.floor(w / 32));
      const step = w / bumps;
      for (let b = 0; b < bumps; b++) {
        ctx.beginPath();
        ctx.arc(x + step * (b + 0.5), y + 8, step * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = p.type === "bouncy" ? "#f59e0b" : "#f9a8d4";
      ctx.lineWidth = 2.5;
      drawRounded(ctx, x, y, w, h, 14);
      ctx.stroke();
    } else {
      // Ana Gövde
      let bodyCol = th.platBody;
      if (p.type === "moving") bodyCol = th.movingColor;
      else if (p.type === "crumble") bodyCol = th.crumbleColor;

      ctx.fillStyle = bodyCol;
      drawRounded(ctx, x, y, w, h, 11);
      ctx.fill();

      // Üst Katman Şeridi
      let topCol = th.platTop;
      if (p.type === "bouncy") topCol = th.bounceColor;
      else if (p.type === "speed") topCol = th.speedColor;
      else if (p.type === "crumble") topCol = "#ffffff";

      ctx.fillStyle = topCol;
      drawRounded(ctx, x, y, w, Math.min(11, h * 0.42), 9);
      ctx.fill();

      ctx.strokeStyle = th.platBorder;
      ctx.lineWidth = 1.8;
      drawRounded(ctx, x, y, w, h, 11);
      ctx.stroke();
    }

    // Platform Tipi Özel Simgeleri (Trambolin / Mantar / Denizanası / Hız Bandı)
    if (p.type === "bouncy") {
      const cx = x + w * 0.5;
      const bounceLift = p.bounceAnim * 8;
      if (mapDef.id === "doga") {
        // Kırmızı Benekli Zıpzıp Mantar Şapkası
        ctx.fillStyle = "#ef233c";
        ctx.beginPath();
        ctx.arc(cx, y + 2 - bounceLift, 24, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx - 10, y - 8 - bounceLift, 4, 0, Math.PI * 2);
        ctx.arc(cx + 2, y - 14 - bounceLift, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + 12, y - 7 - bounceLift, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (mapDef.id === "okyanus") {
        // Sevimli Pembe Denizanası
        ctx.fillStyle = "#ff4d94";
        ctx.beginPath();
        ctx.arc(cx, y + 3 - bounceLift, 22, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ff99c8";
        ctx.lineWidth = 2.5;
        for (let t = -12; t <= 12; t += 8) {
          ctx.beginPath();
          ctx.moveTo(cx + t, y + 3 - bounceLift);
          ctx.lineTo(cx + t + Math.sin(time * 6 + t) * 3, y + 14);
          ctx.stroke();
        }
      } else {
        // Yaylı Yıldız / Enerji Trambolini
        ctx.fillStyle = "#ffd166";
        drawStarShape(ctx, cx, y - 6 - bounceLift, 12, 5.5, time * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 22, y - 2 - bounceLift);
        ctx.lineTo(cx + 22, y - 2 - bounceLift);
        ctx.stroke();
      }
    } else if (p.type === "speed") {
      // Hız Okları (>>>)
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚡ HIZLAN ▶▶", x + w * 0.5, y + h * 0.72);
    } else if (mapDef.id === "doga" && p.type === "normal") {
      // Minik Çiçekler
      const cols = ["#ff70a6", "#ffd166", "#ffffff"];
      for (let f = 22; f < w - 18; f += 42) {
        ctx.fillStyle = cols[(f / 42) % cols.length | 0];
        ctx.beginPath();
        ctx.arc(x + f, y - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Başlangıç Tabelası
    if (p.isStart) {
      ctx.fillStyle = "rgba(25, 12, 56, 0.8)";
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      drawRounded(ctx, x + 16, y - 44, 96, 30, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 13px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BAŞLA ➜", x + 64, y - 24);
    }

    ctx.restore();
  }

  function drawCheckpoint(ctx, cp, time) {
    ctx.save();
    // Bayrak Direği
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y);
    ctx.lineTo(cp.x, cp.y - 54);
    ctx.stroke();

    // Direk Topuzu
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(cp.x, cp.y - 56, 5, 0, Math.PI * 2);
    ctx.fill();

    // Dalgalanan Bayrak
    const flagY = cp.reached ? cp.y - 52 : cp.y - 28;
    const wave = Math.sin(time * 7) * 3;
    ctx.fillStyle = cp.reached ? "#16db93" : "#ff5d8f";
    ctx.beginPath();
    ctx.moveTo(cp.x + 2, flagY);
    ctx.quadraticCurveTo(cp.x + 18, flagY + 4 + wave, cp.x + 32, flagY + 9);
    ctx.quadraticCurveTo(cp.x + 18, flagY + 14 + wave, cp.x + 2, flagY + 19);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFinishGate(ctx, fg, time) {
    ctx.save();
    const x = fg.x;
    const y = fg.y;

    // Parlayan Gökkuşağı Zafer Kemeri
    const archColors = ["#ff4d94", "#ffd166", "#16db93", "#38b6ff"];
    for (let i = 0; i < archColors.length; i++) {
      ctx.strokeStyle = archColors[i];
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, y, 54 - i * 5, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Sütunlar
    ctx.fillStyle = "#ffffff";
    drawRounded(ctx, x - 58, y - 8, 14, 10, 4);
    ctx.fill();
    drawRounded(ctx, x + 44, y - 8, 14, 10, 4);
    ctx.fill();

    // Ortada Süzülen Altın Şampiyonluk Kupası
    const bob = Math.sin(time * 4) * 5;
    ctx.font = "34px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🏆", x, y - 24 + bob);

    // Üst BİTİŞ Etiketi
    ctx.fillStyle = "rgba(22, 11, 52, 0.85)";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    drawRounded(ctx, x - 44, y - 88, 88, 26, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 13px 'Trebuchet MS', sans-serif";
    ctx.fillText("🏁 BİTİŞ", x, y - 74);

    ctx.restore();
  }

  function renderGame() {
    if (!gameState.mapDef || !gameState.course) return;

    const w = gameState.viewW;
    const h = gameState.viewH;

    gctx.save();
    gctx.scale(gameState.dpr, gameState.dpr);

    // 1. Harita Paralaks Arka Planı
    window.drawMapBackground(gctx, gameState.mapDef, w, h, gameState.camX, gameState.worldTime);

    // 2. Kamera Dönüşümü
    gctx.save();
    gctx.translate(-gameState.camX, -gameState.camY);

    const course = gameState.course;

    // Platformlar
    for (let i = 0; i < course.platforms.length; i++) {
      const p = course.platforms[i];
      if (p.curX + p.w < gameState.camX - 80 || p.curX > gameState.camX + w + 80) continue;
      drawPlatform(gctx, p, gameState.mapDef, gameState.worldTime);
    }

    // Kayıt Bayrakları
    for (let i = 0; i < course.checkpoints.length; i++) {
      drawCheckpoint(gctx, course.checkpoints[i], gameState.worldTime);
    }

    // Bitiş Kapısı
    drawFinishGate(gctx, course.finishGate, gameState.worldTime);

    // Küçük Engeller
    for (let i = 0; i < course.hazards.length; i++) {
      const hz = course.hazards[i];
      const pulse = 1 + Math.sin(gameState.worldTime * 8 + i) * 0.12;
      gctx.save();
      gctx.translate(hz.x, hz.y);
      gctx.scale(pulse, pulse);
      gctx.fillStyle = gameState.mapDef.theme.hazardColor;
      gctx.strokeStyle = "#ffffff";
      gctx.lineWidth = 1.6;
      gctx.beginPath();
      gctx.moveTo(-13, 0);
      gctx.lineTo(-6, -15);
      gctx.lineTo(0, -6);
      gctx.lineTo(6, -16);
      gctx.lineTo(13, 0);
      gctx.closePath();
      gctx.fill();
      gctx.stroke();
      gctx.restore();
    }

    // Yıldızlar
    for (let i = 0; i < course.stars.length; i++) {
      const st = course.stars[i];
      if (st.collected) continue;
      if (st.x < gameState.camX - 50 || st.x > gameState.camX + w + 50) continue;

      const bob = Math.sin(gameState.worldTime * 4.2 + i) * 4;
      gctx.save();
      gctx.fillStyle = st.big ? "#ffbe0b" : "#ffe066";
      gctx.strokeStyle = st.big ? "#fb5607" : "#f59e0b";
      gctx.lineWidth = st.big ? 2.4 : 1.6;
      drawStarShape(
        gctx,
        st.x,
        st.y + bob,
        st.big ? 17 : 11,
        st.big ? 8 : 5,
        Math.sin(gameState.worldTime * 2 + i) * 0.25
      );
      gctx.fill();
      gctx.stroke();
      gctx.restore();
    }

    // Parçacıklar
    for (let i = 0; i < gameState.particles.length; i++) {
      const pt = gameState.particles[i];
      gctx.save();
      gctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      gctx.fillStyle = pt.color;
      gctx.beginPath();
      gctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();
    }

    // Oyuncu Avatarı & Üstündeki Oyuncu İsmi!
    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);
    const blinkHide = pl.invulnTimer > 0 && Math.floor(pl.invulnTimer * 16) % 2 === 0;

    if (!blinkHide) {
      window.drawAvatar(gctx, av, pl.x, pl.y, {
        scale: 1,
        facing: pl.facing,
        time: gameState.worldTime,
        isRunning: Math.abs(pl.vx) > 25,
        isGrounded: pl.grounded,
        vy: pl.vy,
        squashX: pl.squashX,
        squashY: pl.squashY
      });
    }

    window.drawNameTag(gctx, pl.x, pl.y - 68, getDisplayName(), av.secondaryColor);

    gctx.restore(); // Kamera sonu

    // Zafer Konfetileri (Ekran Uzayında)
    for (let i = 0; i < gameState.confetti.length; i++) {
      const cf = gameState.confetti[i];
      gctx.save();
      gctx.translate(cf.x, cf.y);
      gctx.rotate(cf.rot);
      gctx.fillStyle = cf.color;
      gctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      gctx.restore();
    }

    gctx.restore();
  }

  // ==========================================================================
  // MENÜ ÖNİZLEME ANİMASYONLARI & ANA DÖNGÜ
  // ==========================================================================

  function renderMenuPreviews(nowSec) {
    const av = window.getAvatarById(selectedAvatarId);

    if (currentScreen === "avatar") {
      for (let i = 0; i < avatarCardCanvases.length; i++) {
        const item = avatarCardCanvases[i];
        const c = item.ctx;
        c.clearRect(0, 0, 110, 110);
        const isSel = item.avatar.id === selectedAvatarId;
        window.drawAvatar(c, item.avatar, 55, 96, {
          scale: isSel ? 1.28 : 1.18,
          facing: 1,
          time: nowSec + i * 0.6,
          isRunning: isSel,
          isGrounded: true
        });
      }
    } else if (currentScreen === "name") {
      const ctx = namePreviewCanvas.getContext("2d");
      ctx.clearRect(0, 0, 220, 170);

      // Minik yıldızlı platform
      ctx.fillStyle = "#ffd166";
      drawRounded(ctx, 50, 142, 120, 16, 8);
      ctx.fill();

      window.drawAvatar(ctx, av, 110, 142, {
        scale: 1.28,
        facing: 1,
        time: nowSec,
        isRunning: false,
        isGrounded: true
      });

      window.drawNameTag(ctx, 110, 52, nameInput.value.trim() || "İsmin...", av.secondaryColor);
    } else if (currentScreen === "map") {
      const ctx = miniAvatarCanvas.getContext("2d");
      ctx.clearRect(0, 0, 56, 56);
      window.drawAvatar(ctx, av, 28, 54, {
        scale: 0.76,
        facing: 1,
        time: nowSec,
        isRunning: false,
        isGrounded: true
      });
    } else if (currentScreen === "game" && !victoryModal.classList.contains("hidden")) {
      const ctx = victoryAvatarCanvas.getContext("2d");
      ctx.clearRect(0, 0, 140, 130);
      const jumpBob = Math.abs(Math.sin(nowSec * 5)) * -14;
      window.drawAvatar(ctx, av, 70, 118 + jumpBob, {
        scale: 1.18,
        facing: 1,
        time: nowSec,
        isRunning: false,
        isGrounded: jumpBob > -2,
        vy: -120
      });
      window.drawNameTag(ctx, 70, 34 + jumpBob * 0.4, getDisplayName(), "#ffd166");
    }
  }

  let lastFrameTime = performance.now();
  function mainLoop(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const nowSec = now / 1000;

    if (currentScreen === "game") {
      updateGame(dt);
      renderGame();
    }
    renderMenuPreviews(nowSec);

    requestAnimationFrame(mainLoop);
  }

  // ==========================================================================
  // ANDROID TABLET ÇOKLU DOKUNMATİK (MULTI-TOUCH) & KLAVYE KONTROLLERİ
  // ==========================================================================

  function evaluateDpadTouches(touchList) {
    const leftRect = btnLeft.getBoundingClientRect();
    const rightRect = btnRight.getBoundingClientRect();
    const pad = 16; // Parmak kaymaları için ekstra rahat dokunma alanı

    let leftActive = false;
    let rightActive = false;

    for (let i = 0; i < touchList.length; i++) {
      const t = touchList[i];
      const tx = t.clientX;
      const ty = t.clientY;

      if (
        tx >= leftRect.left - pad &&
        tx <= leftRect.right + pad * 0.5 &&
        ty >= leftRect.top - pad &&
        ty <= leftRect.bottom + pad
      ) {
        leftActive = true;
      } else if (
        tx >= rightRect.left - pad * 0.5 &&
        tx <= rightRect.right + pad &&
        ty >= rightRect.top - pad &&
        ty <= rightRect.bottom + pad
      ) {
        rightActive = true;
      }
    }

    controls.touchLeft = leftActive;
    controls.touchRight = rightActive;
    btnLeft.classList.toggle("pressed", leftActive || controls.mouseLeft || controls.keyLeft);
    btnRight.classList.toggle("pressed", rightActive || controls.mouseRight || controls.keyRight);
  }

  ["touchstart", "touchmove", "touchend", "touchcancel"].forEach(function (evName) {
    dpadZone.addEventListener(
      evName,
      function (e) {
        e.preventDefault();
        window.GameAudio.unlock();
        evaluateDpadTouches(e.touches);
      },
      { passive: false }
    );
  });

  // Zıplama Butonu (Sağ Başparmak - Sol Başparmaktan %100 Bağımsız Çalışır!)
  btnJump.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      btnJump.classList.add("pressed");
      requestJump();
    },
    { passive: false }
  );

  ["touchend", "touchcancel"].forEach(function (evName) {
    btnJump.addEventListener(
      evName,
      function (e) {
        e.preventDefault();
        btnJump.classList.remove("pressed");
      },
      { passive: false }
    );
  });

  // Bilgisayar Fare (Mouse) Desteği
  btnLeft.addEventListener("mousedown", function () {
    controls.mouseLeft = true;
    btnLeft.classList.add("pressed");
  });
  btnRight.addEventListener("mousedown", function () {
    controls.mouseRight = true;
    btnRight.classList.add("pressed");
  });
  btnJump.addEventListener("mousedown", function () {
    btnJump.classList.add("pressed");
    requestJump();
  });
  window.addEventListener("mouseup", function () {
    controls.mouseLeft = false;
    controls.mouseRight = false;
    btnLeft.classList.toggle("pressed", controls.touchLeft || controls.keyLeft);
    btnRight.classList.toggle("pressed", controls.touchRight || controls.keyRight);
    btnJump.classList.remove("pressed");
  });

  // Bilgisayar Klavye Desteği (Ok Tuşları, WASD ve Boşluk)
  window.addEventListener("keydown", function (e) {
    if (currentScreen !== "game") return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      controls.keyLeft = true;
      btnLeft.classList.add("pressed");
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      controls.keyRight = true;
      btnRight.classList.add("pressed");
    } else if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (!e.repeat) {
        btnJump.classList.add("pressed");
        requestJump();
      }
    }
  });

  window.addEventListener("keyup", function (e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      controls.keyLeft = false;
      btnLeft.classList.toggle("pressed", controls.touchLeft);
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      controls.keyRight = false;
      btnRight.classList.toggle("pressed", controls.touchRight);
    } else if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      btnJump.classList.remove("pressed");
    }
  });

  // ---- Oyun İçi & Zafer Penceresi Butonları ----
  document.getElementById("btn-exit-map").addEventListener("click", function () {
    clearCountdownTimers();
    window.GameAudio.click();
    showScreen("map");
  });

  document.getElementById("btn-restart-map").addEventListener("click", function () {
    window.GameAudio.click();
    startMap(gameState.mapIndex);
  });

  document.getElementById("btn-victory-replay").addEventListener("click", function () {
    window.GameAudio.click();
    startMap(gameState.mapIndex);
  });

  document.getElementById("btn-victory-maps").addEventListener("click", function () {
    window.GameAudio.click();
    victoryModal.classList.add("hidden");
    showScreen("map");
  });

  document.getElementById("btn-victory-next").addEventListener("click", function () {
    window.GameAudio.click();
    const nextIdx = (gameState.mapIndex + 1) % window.MAPS.length;
    startMap(nextIdx);
  });

  // Android Tablet PWA Service Worker Kaydı (HTTP/HTTPS üzerinden açıldığında çevrimdışı kurulum sağlar)
  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  // Başlangıç Kurulumu
  buildAvatarCards();
  nameInput.value = playerName;
  renderMapCards();
  showScreen("avatar");
  requestAnimationFrame(mainLoop);
})();
