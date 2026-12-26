/* ==========================================================================
   Süper Parkur Dünyası 3D - Ana Oyun Motoru
   - 7 Dünya & 120 Eşsiz, Giderek Zorlaşan Parkur (Cehennem Dahil!)
   - 3D Perspektif Modu & 2D Klasik Mod
   - Yanardağ & Cehennem Gökten Meteor Yağmuru + Parçalanan Platformlar
   - Her Platformda Saldıran Minik Canavarlar (Vurarak veya Üstüne Zıplayarak Öldür)
   - Her 5 Parkurda Bir Büyük BOSS Savaşı
   - Ölmek Üzereyken Sihirli Değneğiyle Gelen Prenses Ceylin (Kurtarır & El Sallar!)
   - Çok Oyunculu Lobi Parti Kodu & En Çok Oy Alan Parkuru Birlikte Oynama
   ========================================================================== */

(function () {
  // ---- Kayıtlı Oyuncu Verisi ----
  let selectedAvatarId = "star_princess";
  let playerName = "";
  let levelRecords = {};
  let is3DMode = true; // Varsayılan olarak 3D Mod açık!
  let selectedWorldIdx = 0;
  let parkoursSinceBoss = 0;

  try {
    const savedAv = localStorage.getItem("parkur_avatar_id");
    if (savedAv) selectedAvatarId = savedAv;
    const savedName = localStorage.getItem("parkur_player_name");
    if (savedName) playerName = savedName;
    const savedRec = localStorage.getItem("parkur_level_records_v2");
    if (savedRec) levelRecords = JSON.parse(savedRec) || {};
    const saved3D = localStorage.getItem("parkur_mode_3d");
    if (saved3D === "0") is3DMode = false;
    const savedBossCnt = Number(localStorage.getItem("parkur_boss_counter"));
    if (!isNaN(savedBossCnt) && savedBossCnt >= 0 && savedBossCnt <= 5) {
      parkoursSinceBoss = savedBossCnt;
    }
  } catch (e) {}

  function saveProfile() {
    try {
      localStorage.setItem("parkur_avatar_id", selectedAvatarId);
      localStorage.setItem("parkur_player_name", playerName);
      localStorage.setItem("parkur_level_records_v2", JSON.stringify(levelRecords));
      localStorage.setItem("parkur_mode_3d", is3DMode ? "1" : "0");
      localStorage.setItem("parkur_boss_counter", String(parkoursSinceBoss));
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
  const menuBossPill = document.getElementById("menu-boss-pill");
  const worldTabsEl = document.getElementById("world-tabs");
  const worldBannerEl = document.getElementById("world-banner");
  const levelGridEl = document.getElementById("level-grid");

  const gameCanvas = document.getElementById("game-canvas");
  const gctx = gameCanvas.getContext("2d");

  const hudMapName = document.getElementById("hud-map-name");
  const hudHearts = document.getElementById("hud-hearts");
  const hudBossCounter = document.getElementById("hud-boss-counter");
  const hudStars = document.getElementById("hud-stars");
  const hudTime = document.getElementById("hud-time");
  const hudProgressFill = document.getElementById("hud-progress-fill");
  const hudProgressRunner = document.getElementById("hud-progress-runner");

  const bossHudBar = document.getElementById("boss-hud-bar");
  const bossHudTitle = document.getElementById("boss-hud-title");
  const bossHpFill = document.getElementById("boss-hp-fill");
  const ceylinBanner = document.getElementById("ceylin-banner");

  const countdownOverlay = document.getElementById("countdown-overlay");
  const countdownMapLabel = document.getElementById("countdown-map-label");
  const countdownNumber = document.getElementById("countdown-number");
  const toastBanner = document.getElementById("toast-banner");

  const victoryModal = document.getElementById("victory-modal");
  const victoryIcon = document.getElementById("victory-icon");
  const victoryTitle = document.getElementById("victory-title");
  const victorySubtitle = document.getElementById("victory-subtitle");
  const victoryStars = document.getElementById("victory-stars");
  const victoryTime = document.getElementById("victory-time");
  const victoryAvatarCanvas = document.getElementById("victory-avatar-canvas");
  const btnVictoryParty = document.getElementById("btn-victory-party");

  const dpadZone = document.getElementById("dpad-zone");
  const btnUp = document.getElementById("btn-up");
  const btnDown = document.getElementById("btn-down");
  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnAttack = document.getElementById("btn-attack");
  const btnJump = document.getElementById("btn-jump");

  // Parti Modal Elemanları
  const partyModal = document.getElementById("party-modal");
  const partyBtnLabel = document.getElementById("party-btn-label");
  const partyErrorBox = document.getElementById("party-error-box");
  const partySetupView = document.getElementById("party-setup-view");
  const partyRoomView = document.getElementById("party-room-view");
  const partyCodeInput = document.getElementById("party-code-input");
  const partyActiveCode = document.getElementById("party-active-code");
  const partyMembersList = document.getElementById("party-members-list");
  const partyWorldSelect = document.getElementById("party-world-select");
  const partyLevelSelect = document.getElementById("party-level-select");
  const partyWinningTitle = document.getElementById("party-winning-title");

  let currentScreen = "avatar";
  const avatarCardCanvases = [];

  // ---- 3D / 2D Mod Güncelleme ----
  function syncModeUI() {
    const btnMenu = document.getElementById("btn-mode-menu");
    const btnGame = document.getElementById("btn-mode-game");
    if (is3DMode) {
      btnMenu.textContent = "🧊 3D Mod";
      btnMenu.classList.add("active-3d");
      btnGame.textContent = "🧊 3D";
      dpadZone.classList.remove("mode-2d");
    } else {
      btnMenu.textContent = "🖼️ 2D Mod";
      btnMenu.classList.remove("active-3d");
      btnGame.textContent = "🖼️ 2D";
      dpadZone.classList.add("mode-2d");
    }
  }

  function toggle3DMode() {
    window.GameAudio.click();
    is3DMode = !is3DMode;
    saveProfile();
    syncModeUI();
    showToast(is3DMode ? "🧊 3 Boyutlu (3D) Mod Açıldı!" : "🖼️ 2 Boyutlu (2D) Mod Açıldı!");
  }

  document.getElementById("btn-mode-menu").addEventListener("click", toggle3DMode);
  document.getElementById("btn-mode-game").addEventListener("click", toggle3DMode);
  syncModeUI();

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
      window.PartyClient.updateProfile(getDisplayName(), selectedAvatarId);
      greetingTitle.textContent = "Hazır mısın, " + getDisplayName() + "?";
      menuBossPill.textContent = "⚔️ Boss Sayacı: " + parkoursSinceBoss + " / 5";
      renderWorldTabsAndLevels();
    }
  }

  // ---- Ses & Tam Ekran ----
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

  // ---- 1. Ekran: Avatar Kartları ----
  function buildAvatarCards() {
    avatarGrid.innerHTML = "";
    avatarCardCanvases.length = 0;

    window.AVATARS.forEach(function (av) {
      const card = document.createElement("div");
      card.className = "avatar-card" + (av.id === selectedAvatarId ? " selected" : "");
      card.dataset.id = av.id;

      const cvs = document.createElement("canvas");
      cvs.width = 104;
      cvs.height = 104;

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
        window.PartyClient.updateProfile(getDisplayName(), selectedAvatarId);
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

  // ---- 2. Ekran: İsim Seçimi ----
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

  // ---- 3. Ekran: 7 Dünya & 120 Eşsiz Parkur Seçici ----
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return (m < 10 ? "0" + m : "" + m) + ":" + (rem < 10 ? "0" + rem : "" + rem);
  }

  function renderWorldTabsAndLevels() {
    worldTabsEl.innerHTML = "";
    window.WORLDS.forEach(function (w, idx) {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "world-tab" + (idx === selectedWorldIdx ? " active" : "");
      tab.style.background = w.cardGradient;
      tab.innerHTML =
        '<span class="world-tab-emoji">' + w.emoji + '</span>' +
        '<span>' + w.order + '. ' + w.title.split(". ")[1].replace(" Parkuru", "") + '</span>';
      tab.addEventListener("click", function () {
        window.GameAudio.click();
        selectedWorldIdx = idx;
        renderWorldTabsAndLevels();
      });
      worldTabsEl.appendChild(tab);
    });

    const activeWorld = window.WORLDS[selectedWorldIdx] || window.WORLDS[0];
    worldBannerEl.style.background = activeWorld.cardGradient;
    worldBannerEl.innerHTML =
      '<div>' +
        '<div class="world-banner-title">' + activeWorld.emoji + ' ' + activeWorld.title +
          ' (Parkur #' + activeWorld.startLevel + ' – #' + activeWorld.endLevel + ')</div>' +
        '<div class="world-banner-desc">' + activeWorld.shortDesc + '</div>' +
      '</div>' +
      '<div class="world-diff-tag">' + activeWorld.difficultyLabel + '</div>';

    levelGridEl.innerHTML = "";
    const inParty = window.PartyClient.isInParty();
    const pState = window.PartyClient.getState();
    const tally = (pState && pState.tally) || {};

    for (let id = activeWorld.startLevel; id <= activeWorld.endLevel; id++) {
      const lvl = window.ALL_LEVELS[id - 1];
      const rec = levelRecords[lvl.id];
      const card = document.createElement("div");
      card.className =
        "level-card" +
        (lvl.isBossLevel ? " boss-level" : "") +
        (rec && rec.completed ? " completed" : "");

      const diffIcon = activeWorld.id === "cehennem"
        ? "💀🔥🔥"
        : "🔥".repeat(Math.max(1, Math.min(4, lvl.difficultyStars - 1)));
      const voteCount = tally[lvl.id] || 0;
      const voteBadge = voteCount > 0 ? " 🗳️" + voteCount : "";

      card.innerHTML =
        '<div class="level-top">' +
          '<span class="level-num">#' + lvl.id + (lvl.isBossLevel ? " 🐉 BOSS" : "") + '</span>' +
          '<span class="level-diff">' + (rec && rec.completed ? "✅ " : "") + diffIcon + voteBadge + '</span>' +
        '</div>' +
        '<div class="level-name">' + lvl.title.split(" • ")[1] + '</div>' +
        '<div class="level-bottom">' +
          '<span>' + (rec && rec.completed ? "⭐ " + rec.bestStars + " • " + formatTime(rec.bestTime) : "Hazır") + '</span>' +
          '<span class="level-play-tag">' + (inParty ? "🗳️ Oy Ver" : "Oyna ▶") + '</span>' +
        '</div>';

      card.addEventListener("click", function () {
        window.GameAudio.unlock();
        window.GameAudio.click();
        if (window.PartyClient.isInParty()) {
          window.PartyClient.voteLevel(lvl.id);
          openPartyModal(lvl.id);
        } else {
          startLevel(lvl.id, false);
        }
      });

      levelGridEl.appendChild(card);
    }
  }

  // ==========================================================================
  // PARTİ LOBİSİ VE HARİTA OYLAMASI ARAYÜZÜ
  // ==========================================================================

  function populatePartySelects(selectedLevelId) {
    partyWorldSelect.innerHTML = "";
    window.WORLDS.forEach(function (w, idx) {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = w.emoji + " " + w.title + " (#" + w.startLevel + "-#" + w.endLevel + ")";
      partyWorldSelect.appendChild(opt);
    });

    const targetLvl = selectedLevelId || 1;
    const w = window.getWorldForLevel(targetLvl);
    partyWorldSelect.value = String(w.order - 1);
    fillPartyLevelOptions(w.order - 1, targetLvl);
  }

  function fillPartyLevelOptions(worldIdx, selectedLevelId) {
    const w = window.WORLDS[worldIdx] || window.WORLDS[0];
    partyLevelSelect.innerHTML = "";
    for (let id = w.startLevel; id <= w.endLevel; id++) {
      const lvl = window.ALL_LEVELS[id - 1];
      const opt = document.createElement("option");
      opt.value = String(lvl.id);
      opt.textContent = lvl.shortTitle;
      partyLevelSelect.appendChild(opt);
    }
    if (selectedLevelId >= w.startLevel && selectedLevelId <= w.endLevel) {
      partyLevelSelect.value = String(selectedLevelId);
    }
  }

  partyWorldSelect.addEventListener("change", function () {
    const idx = Number(partyWorldSelect.value) || 0;
    const w = window.WORLDS[idx] || window.WORLDS[0];
    fillPartyLevelOptions(idx, w.startLevel);
  });

  function openPartyModal(preselectLevelId) {
    window.GameAudio.click();
    if (currentScreen === "name") {
      playerName = nameInput.value.trim();
      saveProfile();
    }
    partyErrorBox.classList.add("hidden");
    populatePartySelects(preselectLevelId || gameState.levelId || 1);
    refreshPartyModalUI(window.PartyClient.getState());
    partyModal.classList.remove("hidden");
  }

  function closePartyModal() {
    window.GameAudio.click();
    partyModal.classList.add("hidden");
  }

  function refreshPartyModalUI(state) {
    if (!state || !window.PartyClient.isInParty()) {
      partySetupView.classList.remove("hidden");
      partyRoomView.classList.add("hidden");
      partyBtnLabel.textContent = "Parti";
      btnVictoryParty.classList.add("hidden");
      return;
    }

    partySetupView.classList.add("hidden");
    partyRoomView.classList.remove("hidden");
    partyActiveCode.textContent = state.code;
    partyBtnLabel.textContent = "Parti (" + state.members.length + ")";
    btnVictoryParty.classList.remove("hidden");

    partyMembersList.innerHTML = "";
    state.members.forEach(function (m) {
      const row = document.createElement("div");
      row.className = "party-member-row";
      const av = window.getAvatarById(m.avatarId);
      const vLvl = m.voteLevelId ? window.ALL_LEVELS[m.voteLevelId - 1] : null;
      row.innerHTML =
        '<span>' + (m.isHost ? "👑 " : "🤝 ") + m.name + ' <small>(' + av.name + ')</small></span>' +
        '<span class="member-vote-badge">' + (vLvl ? "🗳️ #" + vLvl.id : "Oy Yok") + '</span>';
      partyMembersList.appendChild(row);
    });

    const winLvl = window.ALL_LEVELS[(state.winningLevelId || 1) - 1] || window.ALL_LEVELS[0];
    partyWinningTitle.textContent =
      winLvl.emoji + " " + winLvl.title + " (" + (state.winningVotes || 0) + " Oy)";

    if (currentScreen === "map") {
      renderWorldTabsAndLevels();
    }
  }

  document.getElementById("btn-party-open").addEventListener("click", function () { openPartyModal(); });
  document.getElementById("btn-party-from-avatar").addEventListener("click", function () { openPartyModal(); });
  document.getElementById("btn-party-from-map").addEventListener("click", function () { openPartyModal(); });
  document.getElementById("btn-victory-party").addEventListener("click", function () {
    victoryModal.classList.add("hidden");
    openPartyModal();
  });
  document.getElementById("btn-party-close").addEventListener("click", closePartyModal);

  document.getElementById("btn-create-party").addEventListener("click", function () {
    window.GameAudio.click();
    partyErrorBox.classList.add("hidden");
    window.PartyClient.createParty(getDisplayName(), selectedAvatarId, gameState.levelId || 1);
  });

  document.getElementById("btn-join-party").addEventListener("click", function () {
    window.GameAudio.click();
    partyErrorBox.classList.add("hidden");
    const code = partyCodeInput.value.trim().toUpperCase();
    if (!code) {
      partyErrorBox.textContent = "Lütfen arkadaşının söylediği Parti Kodunu yaz!";
      partyErrorBox.classList.remove("hidden");
      return;
    }
    window.PartyClient.joinParty(code, getDisplayName(), selectedAvatarId, gameState.levelId || 1);
  });

  document.getElementById("btn-copy-code").addEventListener("click", function () {
    const c = window.PartyClient.getCode();
    if (c && navigator.clipboard) {
      navigator.clipboard.writeText(c).catch(function () {});
    }
    showToast("📋 Parti Kodu Kopyalandı: " + c);
  });

  document.getElementById("btn-leave-party").addEventListener("click", function () {
    window.GameAudio.click();
    window.PartyClient.leaveParty();
  });

  document.getElementById("btn-cast-vote").addEventListener("click", function () {
    window.GameAudio.click();
    const chosenId = Number(partyLevelSelect.value) || 1;
    window.PartyClient.voteLevel(chosenId);
  });

  document.getElementById("btn-party-start").addEventListener("click", function () {
    window.GameAudio.click();
    const chosenId = Number(partyLevelSelect.value) || 1;
    window.PartyClient.startWinningLevel(chosenId, false);
  });

  window.PartyClient.on("onState", function (st) {
    refreshPartyModalUI(st);
  });

  window.PartyClient.on("onError", function (msg) {
    partyErrorBox.textContent = msg;
    partyErrorBox.classList.remove("hidden");
  });

  window.PartyClient.on("onLaunch", function (levelId, forceBoss, votes) {
    partyModal.classList.add("hidden");
    victoryModal.classList.add("hidden");
    startLevel(levelId, forceBoss);
    if (votes > 0) {
      showToast("🗳️ En Çok Oy Alan Parkur (#" + levelId + ") Başladı!");
    }
  });

  window.PartyClient.on("onCoopEvent", function (ev) {
    if (!gameState.running || !gameState.course) return;
    if (ev.kind === "monster_kill") {
      const list = gameState.course.monsters;
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === ev.targetId && !list[i].dead) {
          list[i].dead = true;
          spawnParticles(list[i].x, list[i].y - 12, list[i].z || 0, ["#38b6ff", "#ffd166"], 10, 1);
          break;
        }
      }
    } else if (ev.kind === "boss_hit" && gameState.course.boss && !gameState.course.boss.dead) {
      applyBossDamage(ev.dmg || 1, false);
    } else if (ev.kind === "finish") {
      showToast("🏁 " + (ev.fromName || "Arkadaşın") + " parkuru bitirdi!");
    }
  });

  // ==========================================================================
  // OYUN MOTORU: FİZİK, CANAVARLAR, METEORLAR, BOSS VE PRENSES CEYLİN
  // ==========================================================================

  const controls = {
    keyUp: false,
    keyDown: false,
    keyLeft: false,
    keyRight: false,
    touchUp: false,
    touchDown: false,
    touchLeft: false,
    touchRight: false,
    mouseUp: false,
    mouseDown: false,
    mouseLeft: false,
    mouseRight: false,
    jumpBufferTimer: 0
  };

  const gameState = {
    running: false,
    pausedForCountdown: false,
    finished: false,
    levelId: 1,
    forceBossOnly: false,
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
    shakeTimer: 0,
    meteorSpawnTimer: 1.5,
    syncNetworkTimer: 0,
    particles: [],
    debris: [],
    meteors: [],
    projectiles: [],
    confetti: [],
    toastTimer: 0,
    ceylin: {
      active: false,
      phase: "enter",
      timer: 0,
      x: 0,
      y: 0,
      z: 0,
      beams: []
    },
    player: {
      x: 150,
      y: 420,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      w: 28,
      h: 48,
      facing: 1,
      grounded: false,
      standingPlat: null,
      coyoteTimer: 0,
      airJumpAvailable: true,
      speedBoostTimer: 0,
      invulnTimer: 0,
      attackCooldown: 0,
      attackTimer: 0,
      hp: 4,
      maxHp: 4,
      ceylinReady: true,
      squashX: 1,
      squashY: 1,
      spawnX: 150,
      spawnY: 420,
      spawnZ: 0,
      trailTimer: 0
    }
  };

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove("hidden");
    gameState.toastTimer = 2.2;
  }

  function resizeGameCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rectW = window.innerWidth;
    const rectH = window.innerHeight;
    gameCanvas.width = Math.floor(rectW * dpr);
    gameCanvas.height = Math.floor(rectH * dpr);

    const targetH = Math.max(480, Math.min(620, rectH));
    const scale = rectH / targetH;
    gameState.dpr = dpr * scale;
    gameState.viewW = rectW / scale;
    gameState.viewH = targetH;
  }

  window.addEventListener("resize", function () {
    if (currentScreen === "game") resizeGameCanvas();
  });

  function spawnParticles(x, y, z, colors, count, speedScale) {
    const cols = Array.isArray(colors) ? colors : [colors];
    const sp = speedScale || 1;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (40 + Math.random() * 135) * sp;
      gameState.particles.push({
        x: x,
        y: y,
        z: (z || 0) + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 40,
        vz: (Math.random() - 0.5) * 90 * sp,
        size: 3 + Math.random() * 4.5,
        color: cols[i % cols.length],
        life: 0.42 + Math.random() * 0.35,
        maxLife: 0.78
      });
    }
  }

  // Platform Parçalanma Efekti (Yanardağ & Cehennem Meteor ve Çöken Taşlar!)
  function shatterPlatform(plat) {
    if (!plat || plat.isStart || plat.isFinish || plat.isBossArena) return;
    if (plat.crumbleState === "gone") return;

    plat.type = "crumble";
    plat.crumbleState = "gone";
    plat.crumbleTimer = 2.85;
    window.GameAudio.shatter();

    const th = gameState.course.world.theme;
    const pz = plat.curZ || 0;
    for (let i = 0; i < 9; i++) {
      gameState.debris.push({
        x: plat.curX + (plat.w * (i + 0.5)) / 9,
        y: plat.curY + 8,
        z: pz + (Math.random() - 0.5) * (plat.d || 120) * 0.7,
        vx: (Math.random() - 0.5) * 160,
        vy: -120 - Math.random() * 140,
        vz: (Math.random() - 0.5) * 160,
        size: 7 + Math.random() * 6,
        colorTop: th.platTop,
        colorBody: th.platBody,
        life: 1.1 + Math.random() * 0.4
      });
    }
  }

  function spawnVictoryConfetti() {
    gameState.confetti = [];
    const cols = ["#ff4d94", "#ffd166", "#16db93", "#38b6ff", "#b388ff", "#ff9f1c"];
    for (let i = 0; i < 80; i++) {
      gameState.confetti.push({
        x: Math.random() * gameState.viewW,
        y: -20 - Math.random() * 240,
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

  // ---- Parkur Başlatma ----
  let countdownTimers = [];
  function clearCountdownTimers() {
    for (let i = 0; i < countdownTimers.length; i++) clearTimeout(countdownTimers[i]);
    countdownTimers = [];
  }

  function startLevel(levelId, forceBossOnly) {
    clearCountdownTimers();
    victoryModal.classList.add("hidden");
    toastBanner.classList.add("hidden");
    ceylinBanner.classList.add("hidden");
    bossHudBar.classList.add("hidden");

    const cleanId = Math.max(1, Math.min(120, Number(levelId) || 1));
    const course = window.buildLevelCourse(cleanId, !!forceBossOnly);

    course.platforms.forEach(function (p) {
      p.curX = p.x;
      p.curY = p.y;
      p.curZ = p.z || 0;
      p.prevX = p.x;
      p.prevY = p.y;
      p.prevZ = p.z || 0;
      p.dx = 0;
      p.dy = 0;
      p.dz = 0;
      p.bounceAnim = 0;
      p.crumbleState = "solid";
      p.crumbleTimer = 0;
    });

    let totalValue = 0;
    course.stars.forEach(function (s) {
      s.collected = false;
      totalValue += s.big ? 3 : 1;
    });

    gameState.levelId = cleanId;
    gameState.forceBossOnly = !!forceBossOnly;
    gameState.course = course;
    gameState.worldTime = 0;
    gameState.elapsedTime = 0;
    gameState.collectedStars = 0;
    gameState.totalStars = totalValue;
    gameState.shakeTimer = 0;
    gameState.meteorSpawnTimer = 1.2;
    gameState.particles = [];
    gameState.debris = [];
    gameState.meteors = [];
    gameState.projectiles = [];
    gameState.confetti = [];
    gameState.ceylin.active = false;
    gameState.finished = false;
    gameState.running = true;
    gameState.pausedForCountdown = true;

    const startPlat = course.platforms[0];
    const pl = gameState.player;
    pl.x = startPlat.x + startPlat.w * 0.48;
    pl.y = startPlat.y;
    pl.z = 0;
    pl.vx = 0;
    pl.vy = 0;
    pl.vz = 0;
    pl.facing = 1;
    pl.grounded = true;
    pl.standingPlat = startPlat;
    pl.coyoteTimer = 0;
    pl.airJumpAvailable = true;
    pl.speedBoostTimer = 0;
    pl.invulnTimer = 0;
    pl.attackCooldown = 0;
    pl.attackTimer = 0;
    pl.hp = 4;
    pl.maxHp = 4;
    pl.ceylinReady = true;
    pl.squashX = 1;
    pl.squashY = 1;
    pl.spawnX = pl.x;
    pl.spawnY = pl.y;
    pl.spawnZ = 0;

    selectedWorldIdx = course.world.order - 1;
    showScreen("game");

    gameState.camX = Math.max(0, pl.x - gameState.viewW * 0.3);
    gameState.camY = pl.y - gameState.viewH * 0.56;
    window.Renderer3D.updateCamera(pl, gameState.viewW, gameState.viewH, 1, 0, 0);

    const titleText = forceBossOnly
      ? "🐉 5 PARKUR BOSS SAVAŞI: " + course.world.bossName
      : course.level.emoji + " " + course.level.title;
    hudMapName.textContent = titleText;
    updateHud();

    countdownMapLabel.textContent = titleText;
    countdownNumber.textContent = "3";
    countdownOverlay.classList.remove("hidden");
    window.GameAudio.countdown(false);

    const steps = [
      { delay: 560, text: "2", go: false },
      { delay: 1120, text: "1", go: false },
      { delay: 1680, text: course.boss ? "⚔️ SAVAŞ BAŞLA!" : "BAŞLA! 🚀", go: true }
    ];

    steps.forEach(function (st) {
      const tid = setTimeout(function () {
        countdownNumber.textContent = st.text;
        window.GameAudio.countdown(st.go);
        if (st.go) {
          gameState.pausedForCountdown = false;
          if (course.boss && forceBossOnly) window.GameAudio.bossIntro();
        }
      }, st.delay);
      countdownTimers.push(tid);
    });

    const hideId = setTimeout(function () {
      countdownOverlay.classList.add("hidden");
      gameState.pausedForCountdown = false;
    }, 2150);
    countdownTimers.push(hideId);
  }

  function updateHud() {
    const pl = gameState.player;
    let heartsStr = "";
    for (let i = 0; i < pl.maxHp; i++) {
      heartsStr += i < pl.hp ? "❤️" : "🖤";
    }
    if (pl.ceylinReady) heartsStr += " 👑";
    hudHearts.textContent = heartsStr;

    hudBossCounter.textContent = "⚔️ Boss: " + parkoursSinceBoss + "/5";
    hudStars.textContent = String(gameState.collectedStars);
    hudTime.textContent = formatTime(gameState.elapsedTime);

    if (gameState.course) {
      const startX = gameState.course.platforms[0].x;
      const endX = gameState.course.finishGate.x;
      const pct = Math.max(0, Math.min(100, ((pl.x - startX) / (endX - startX)) * 100));
      hudProgressFill.style.width = pct.toFixed(1) + "%";
      hudProgressRunner.style.left = pct.toFixed(1) + "%";

      const boss = gameState.course.boss;
      if (boss && !boss.dead && pl.x > boss.arenaX - 420) {
        bossHudBar.classList.remove("hidden");
        bossHudTitle.textContent = "🐉 " + boss.name + " (" + boss.hp + " / " + boss.maxHp + ")";
        bossHpFill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100).toFixed(1) + "%";
      } else {
        bossHudBar.classList.add("hidden");
      }
    }
  }

  // ---- Zıplama & Saldırı (VUR!) ----
  function requestJump() {
    window.GameAudio.unlock();
    controls.jumpBufferTimer = 0.15;
  }

  function triggerAttack() {
    window.GameAudio.unlock();
    if (!gameState.running || gameState.pausedForCountdown || gameState.finished) return;
    const pl = gameState.player;
    if (pl.attackCooldown > 0) return;

    pl.attackCooldown = 0.27;
    pl.attackTimer = 0.25;
    window.GameAudio.attack();

    const av = window.getAvatarById(selectedAvatarId);
    const dirX = is3DMode ? 1 : pl.facing;

    // İleri doğru sihirli enerji mermisi fırlat
    gameState.projectiles.push({
      x: pl.x + dirX * 22,
      y: pl.y - 24,
      z: pl.z,
      vx: dirX * 680,
      vy: 0,
      vz: 0,
      fromBoss: false,
      color: av.secondaryColor || "#ffd166",
      life: 0.85
    });

    // Yakın dövüş kılıç/enerji darbesi (önündeki canavarları anında vurur!)
    const course = gameState.course;
    for (let i = 0; i < course.monsters.length; i++) {
      const m = course.monsters[i];
      if (m.dead) continue;
      const dx = m.x - pl.x;
      const dy = Math.abs(m.y - pl.y);
      const dz = is3DMode ? Math.abs((m.z || 0) - pl.z) : 0;
      if (dx * dirX > -18 && Math.abs(dx) < 82 && dy < 54 && dz < 58) {
        damageMonster(m, 1, false);
      }
    }

    if (course.boss && !course.boss.dead) {
      const b = course.boss;
      const dx = b.x - pl.x;
      const dy = Math.abs(b.y - pl.y);
      const dz = is3DMode ? Math.abs((b.z || 0) - pl.z) : 0;
      if (Math.abs(dx) < 95 && dy < 85 && dz < 75) {
        applyBossDamage(1, true);
      }
    }
  }

  function damageMonster(m, dmg, fromStomp) {
    if (m.dead) return;
    m.hp -= dmg;
    m.hitFlash = 0.2;
    if (fromStomp) {
      gameState.player.vy = -545;
      gameState.player.airJumpAvailable = true;
    }

    if (m.hp <= 0) {
      m.dead = true;
      gameState.collectedStars += 2;
      window.GameAudio.monsterKill();
      spawnParticles(m.x, m.y - 14, m.z || 0, ["#ffd166", "#ff4d94", "#72efdd"], 14, 1.15);
      window.PartyClient.sendCoopEvent("monster_kill", m.id, dmg);
    } else {
      window.GameAudio.bossHit();
    }
  }

  function applyBossDamage(dmg, broadcastToParty) {
    const boss = gameState.course && gameState.course.boss;
    if (!boss || boss.dead) return;

    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hitFlash = 0.22;
    window.GameAudio.bossHit();
    spawnParticles(boss.x, boss.y - 42, boss.z || 0, ["#ffd166", "#ff4d6d", "#ffffff"], 14, 1.2);

    if (broadcastToParty) {
      window.PartyClient.sendCoopEvent("boss_hit", 0, dmg);
    }

    if (boss.hp <= 0) {
      boss.dead = true;
      parkoursSinceBoss = 0;
      saveProfile();
      gameState.collectedStars += 15;
      window.GameAudio.bossDefeat();
      bossHudBar.classList.add("hidden");
      showToast("🏆 BOSS YENİLDİ! Bitiş Kapısı Açıldı!");
      spawnParticles(boss.x, boss.y - 45, boss.z || 0, ["#ffd166", "#ff4d94", "#16db93", "#38b6ff"], 40, 1.8);

      if (gameState.forceBossOnly) {
        setTimeout(function () {
          completeMap();
        }, 900);
      }
    }
  }

  // ==========================================================================
  // 👑 PRENSES CEYLİN SİHİRLİ KURTARMA SAHNESİ!
  // Ölmek üzereyken gelir, sihirli değneğiyle tüm düşmanları yok eder, el sallayıp gider!
  // ==========================================================================

  function triggerPrincessCeylin() {
    const pl = gameState.player;
    const cy = gameState.ceylin;
    pl.ceylinReady = false;
    pl.hp = 3; // Oyuncuyu kurtarır ve canını yeniler!
    pl.invulnTimer = 4.6;

    cy.active = true;
    cy.timer = 0;
    cy.phase = "enter";
    cy.x = pl.x + 34;
    cy.y = pl.y - 150;
    cy.z = is3DMode ? pl.z - 26 : 0;
    cy.beams = [];

    window.GameAudio.princessCeylin();
    ceylinBanner.textContent = '👑 Prenses Ceylin: "Korkma, sihirli değneğimle yardıma geldim! ✨🪄"';
    ceylinBanner.classList.remove("hidden");
    spawnParticles(pl.x, pl.y - 30, pl.z, ["#ffd166", "#ff70a6", "#ffffff"], 26, 1.4);
  }

  function updatePrincessCeylin(dt) {
    const cy = gameState.ceylin;
    if (!cy.active) return;

    cy.timer += dt;
    const pl = gameState.player;
    const targetX = pl.x + 36;
    const targetZ = is3DMode ? pl.z - 24 : 0;
    cy.x += (targetX - cy.x) * Math.min(1, dt * 7);
    cy.z += (targetZ - cy.z) * Math.min(1, dt * 7);

    if (cy.timer < 0.65) {
      // Gökyüzünden süzülerek iniş
      cy.phase = "enter";
      const targetY = pl.y - 18;
      cy.y += (targetY - cy.y) * Math.min(1, dt * 7.5);
    } else if (cy.timer < 2.25) {
      // Sihirli Değnekle Yakındaki Tüm Canavarları Yok Etme!
      if (cy.phase !== "cast") {
        cy.phase = "cast";
        window.GameAudio.wandZap();
        cy.beams = [];

        const monsters = gameState.course.monsters;
        for (let i = 0; i < monsters.length; i++) {
          const m = monsters[i];
          if (!m.dead && Math.abs(m.x - pl.x) < 680) {
            cy.beams.push({ tx: m.x, ty: m.y, tz: m.z || 0 });
            m.dead = true;
            gameState.collectedStars += 2;
            spawnParticles(m.x, m.y - 15, m.z || 0, ["#ffd166", "#ff70a6", "#72efdd", "#ffffff"], 18, 1.35);
            window.PartyClient.sendCoopEvent("monster_kill", m.id, 99);
          }
        }

        // Boss varsa ona da dev sihirli darbe vurur!
        const boss = gameState.course.boss;
        if (boss && !boss.dead && Math.abs(boss.x - pl.x) < 720) {
          cy.beams.push({ tx: boss.x, ty: boss.y - 30, tz: boss.z || 0 });
          applyBossDamage(6, true);
        }
      }
      cy.y = pl.y - 20 + Math.sin(gameState.worldTime * 8) * 5;
    } else if (cy.timer < 3.85) {
      // Oyuncuya Dönüp El Sallama! 👋💖
      if (cy.phase !== "wave") {
        cy.phase = "wave";
        cy.beams = [];
        ceylinBanner.textContent = '👑 Prenses Ceylin: "Düşmanları temizledim! Başarılar, görüşürüz! 👋💖"';
      }
      cy.y = pl.y - 20 + Math.sin(gameState.worldTime * 6) * 4;
    } else if (cy.timer < 4.65) {
      // Gökyüzüne Yükselerek Uçup Gitme
      cy.phase = "exit";
      cy.y -= 240 * dt;
      if (Math.random() < 0.5) {
        spawnParticles(cy.x, cy.y, cy.z, ["#ffd166", "#ff70a6"], 2, 0.5);
      }
    } else {
      cy.active = false;
      ceylinBanner.classList.add("hidden");
    }
  }

  // ---- Hasar Alma & Kayıt Noktasında Doğma ----
  function damagePlayer(amount) {
    const pl = gameState.player;
    if (pl.invulnTimer > 0 || gameState.ceylin.active || gameState.finished) return;

    pl.hp -= amount;
    gameState.shakeTimer = 0.25;

    // Ölmek üzereyken (1 cana düştüğünde veya son darbede) Prenses Ceylin yetişir!
    if (pl.hp <= 1 && pl.ceylinReady) {
      triggerPrincessCeylin();
      return;
    }

    if (pl.hp <= 0) {
      pl.hp = pl.maxHp;
      respawnAtCheckpoint();
    } else {
      window.GameAudio.hurt();
      pl.invulnTimer = 1.15;
      pl.vy = -310;
      spawnParticles(pl.x, pl.y - 20, pl.z, ["#ff4d6d", "#ffd166"], 10, 0.9);
    }
  }

  function respawnAtCheckpoint() {
    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);
    window.GameAudio.respawn();
    spawnParticles(pl.x, Math.min(pl.y, gameState.camY + gameState.viewH - 30), pl.z, av.trailColors, 14, 1.1);

    gameState.course.platforms.forEach(function (p) {
      if (p.type === "crumble") {
        p.crumbleState = "solid";
        p.crumbleTimer = 0;
      }
    });

    pl.x = pl.spawnX;
    pl.y = pl.spawnY - 4;
    pl.z = pl.spawnZ || 0;
    pl.vx = 0;
    pl.vy = 0;
    pl.vz = 0;
    pl.grounded = false;
    pl.standingPlat = null;
    pl.airJumpAvailable = true;
    pl.invulnTimer = 1.1;
  }

  function executeJumpIfPossible() {
    if (controls.jumpBufferTimer <= 0) return;
    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);

    if (pl.grounded || pl.coyoteTimer > 0) {
      pl.vy = -570;
      pl.grounded = false;
      pl.standingPlat = null;
      pl.coyoteTimer = 0;
      pl.airJumpAvailable = true;
      pl.squashX = 0.82;
      pl.squashY = 1.22;
      controls.jumpBufferTimer = 0;
      window.GameAudio.jump();
      spawnParticles(pl.x, pl.y, pl.z, av.trailColors, 7, 0.8);
    } else if (pl.airJumpAvailable) {
      pl.vy = -520;
      pl.airJumpAvailable = false;
      pl.squashX = 0.84;
      pl.squashY = 1.2;
      controls.jumpBufferTimer = 0;
      window.GameAudio.doubleJump();
      spawnParticles(pl.x, pl.y - 6, pl.z, av.trailColors, 12, 1.0);
    }
  }

  function completeMap() {
    if (gameState.finished) return;
    gameState.finished = true;
    window.GameAudio.victory();
    spawnVictoryConfetti();
    window.PartyClient.sendCoopEvent("finish", gameState.levelId, 0);

    const lvl = gameState.course.level;
    if (!gameState.forceBossOnly) {
      const prev = levelRecords[lvl.id] || { completed: false, bestStars: 0, bestTime: 99999 };
      levelRecords[lvl.id] = {
        completed: true,
        bestStars: Math.max(prev.bestStars || 0, gameState.collectedStars),
        bestTime: prev.completed ? Math.min(prev.bestTime, gameState.elapsedTime) : gameState.elapsedTime
      };

      if (!lvl.isBossLevel) {
        parkoursSinceBoss = Math.min(5, parkoursSinceBoss + 1);
      } else {
        parkoursSinceBoss = 0;
      }
      saveProfile();
    } else {
      parkoursSinceBoss = 0;
      saveProfile();
    }

    const readyForBonusBoss = parkoursSinceBoss >= 5;
    victoryIcon.textContent = readyForBonusBoss ? "🐉" : "🏆";
    victoryTitle.textContent = "Harikasın, " + getDisplayName() + "! 🎉";
    victorySubtitle.textContent = readyForBonusBoss
      ? "5 Parkur Tamamladın! Şimdi Büyük BOSS Savaşı Zamanı!"
      : (gameState.forceBossOnly ? "Boss Zaferi Kazanıldı!" : lvl.title + " Tamamlandı!");
    victoryStars.textContent = "⭐ " + gameState.collectedStars;
    victoryTime.textContent = "⏱️ " + formatTime(gameState.elapsedTime);

    const btnNext = document.getElementById("btn-victory-next");
    if (readyForBonusBoss) {
      btnNext.textContent = "⚔️ BOSS SAVAŞINA GİR! 🐉";
    } else if (gameState.levelId < 120) {
      btnNext.textContent = "Parkur #" + (gameState.levelId + 1) + " ➜";
    } else {
      btnNext.textContent = "Parkur #1'e Dön 🌟";
    }

    setTimeout(function () {
      victoryModal.classList.remove("hidden");
    }, 520);
  }

  // ---- Gökten Meteor Fırlatıcı (Yanardağ & Cehennem Parkurları!) ----
  function spawnMeteorForCourse() {
    const course = gameState.course;
    if (!course) return;
    const pl = gameState.player;

    // Oyuncunun yakınındaki veya önündeki platformlardan birini hedef seç
    const candidates = [];
    for (let i = 1; i < course.platforms.length - 1; i++) {
      const p = course.platforms[i];
      if (p.crumbleState === "gone") continue;
      if (p.curX >= pl.x - 90 && p.curX <= pl.x + 560) {
        candidates.push(p);
      }
    }
    if (candidates.length === 0) return;

    const targetPlat = candidates[Math.floor(Math.random() * candidates.length)];
    const tx = targetPlat.curX + targetPlat.w * (0.25 + Math.random() * 0.5);
    const ty = targetPlat.curY;
    const tz = (targetPlat.curZ || 0) + (Math.random() - 0.5) * (targetPlat.d || 120) * 0.5;
    const flightDuration = course.world.id === "cehennem" ? 0.95 : 1.18;
    const startX = tx - 140;
    const startY = ty - 480;

    gameState.meteors.push({
      x: startX,
      y: startY,
      z: tz,
      vx: (tx - startX) / flightDuration,
      vy: (ty - startY) / flightDuration,
      targetX: tx,
      targetY: ty,
      targetZ: tz,
      targetPlat: targetPlat,
      timer: flightDuration
    });
  }

  // ==========================================================================
  // ANA FİZİK VE DÜNYA GÜNCELLEME DÖNGÜSÜ
  // ==========================================================================

  function updateGame(dt) {
    if (!gameState.running || !gameState.course) return;

    gameState.worldTime += dt;
    window.PartyClient.updatePeersInterpolation(dt);

    if (gameState.toastTimer > 0) {
      gameState.toastTimer -= dt;
      if (gameState.toastTimer <= 0) toastBanner.classList.add("hidden");
    }
    if (gameState.shakeTimer > 0) gameState.shakeTimer = Math.max(0, gameState.shakeTimer - dt);

    // Parçacıklar
    for (let i = gameState.particles.length - 1; i >= 0; i--) {
      const pt = gameState.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z = (pt.z || 0) + (pt.vz || 0) * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) gameState.particles.splice(i, 1);
    }

    // Parçalanmış 3D Kaya Parçaları (Debris)
    for (let i = gameState.debris.length - 1; i >= 0; i--) {
      const db = gameState.debris[i];
      db.x += db.vx * dt;
      db.y += db.vy * dt;
      db.z += db.vz * dt;
      db.vy += 760 * dt;
      db.life -= dt;
      if (db.life <= 0) gameState.debris.splice(i, 1);
    }

    // Konfetiler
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

    // Platform Hareketleri ve Çökme/Yenilenme Sayaçları
    const course = gameState.course;
    for (let i = 0; i < course.platforms.length; i++) {
      const p = course.platforms[i];
      p.prevX = p.curX;
      p.prevY = p.curY;
      p.prevZ = p.curZ;

      if (p.type === "moving") {
        const offset = Math.sin(gameState.worldTime * p.moveSpeed + p.movePhase) * p.moveRange;
        if (p.moveAxis === "x") p.curX = p.x + offset;
        else if (p.moveAxis === "y") p.curY = p.y + offset;
        else if (p.moveAxis === "z") p.curZ = (p.z || 0) + offset;
      }

      p.dx = p.curX - p.prevX;
      p.dy = p.curY - p.prevY;
      p.dz = p.curZ - p.prevZ;

      if (p.bounceAnim > 0) p.bounceAnim = Math.max(0, p.bounceAnim - dt * 3.5);

      if (p.type === "crumble") {
        if (p.crumbleState === "shaking") {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            shatterPlatform(p);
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
    updatePrincessCeylin(dt);

    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);

    pl.squashX += (1 - pl.squashX) * Math.min(1, dt * 14);
    pl.squashY += (1 - pl.squashY) * Math.min(1, dt * 14);
    if (pl.invulnTimer > 0) pl.invulnTimer -= dt;
    if (pl.speedBoostTimer > 0) pl.speedBoostTimer -= dt;
    if (pl.attackCooldown > 0) pl.attackCooldown -= dt;
    if (pl.attackTimer > 0) pl.attackTimer -= dt;
    if (controls.jumpBufferTimer > 0) controls.jumpBufferTimer -= dt;

    // Hareketli Platform Üzerinde Taşınma
    if (pl.grounded && pl.standingPlat) {
      if (pl.standingPlat.type === "crumble" && pl.standingPlat.crumbleState === "gone") {
        pl.grounded = false;
        pl.standingPlat = null;
      } else {
        pl.x += pl.standingPlat.dx;
        pl.y += pl.standingPlat.dy;
        pl.z += pl.standingPlat.dz;
      }
    }

    // 3D ve 2D Hareket Girdileri
    const inUp = controls.keyUp || controls.touchUp || controls.mouseUp;
    const inDown = controls.keyDown || controls.touchDown || controls.mouseDown;
    const inLeft = controls.keyLeft || controls.touchLeft || controls.mouseLeft;
    const inRight = controls.keyRight || controls.touchRight || controls.mouseRight;

    const maxSpeed = pl.speedBoostTimer > 0 ? 405 : 292;
    let targetVx = 0;
    let targetVz = 0;

    if (is3DMode) {
      // 3D Mod: ▲ İleri (+X), ▼ Geri (-X), ◀ Sol (-Z), ▶ Sağ (+Z)
      let fwd = 0;
      let lat = 0;
      if (inUp && !inDown) fwd = 1;
      else if (inDown && !inUp) fwd = -1;
      if (inLeft && !inRight) lat = -1;
      else if (inRight && !inLeft) lat = 1;

      if (fwd !== 0 && lat !== 0) {
        fwd *= 0.78;
        lat *= 0.78;
      }
      if (fwd !== 0) pl.facing = fwd > 0 ? 1 : -1;
      targetVx = fwd * maxSpeed;
      targetVz = lat * (maxSpeed * 0.88);
    } else {
      // 2D Mod: ▶ İleri (+X), ◀ Geri (-X); Z otomatik olarak yakın platform merkezine hizalanır
      let dir = 0;
      if (inLeft && !inRight) dir = -1;
      else if (inRight && !inLeft) dir = 1;
      if (dir !== 0) pl.facing = dir;
      targetVx = dir * maxSpeed;
      targetVz = 0;
    }

    const accel = pl.grounded ? 16 : 11;
    pl.vx += (targetVx - pl.vx) * Math.min(1, dt * accel);
    pl.vz += (targetVz - pl.vz) * Math.min(1, dt * accel);
    if (Math.abs(pl.vx) < 3 && targetVx === 0) pl.vx = 0;
    if (Math.abs(pl.vz) < 3 && targetVz === 0) pl.vz = 0;

    if (pl.grounded) pl.coyoteTimer = 0.14;
    else if (pl.coyoteTimer > 0) pl.coyoteTimer -= dt;

    executeJumpIfPossible();

    const grav = 1350 * (course.world.gravityScale || 1);
    pl.vy = Math.min(930, pl.vy + grav * dt);

    const prevY = pl.y;
    pl.x += pl.vx * dt;
    pl.y += pl.vy * dt;
    pl.z += pl.vz * dt;

    if (pl.x < 40) {
      pl.x = 40;
      pl.vx = 0;
    }
    pl.z = Math.max(-220, Math.min(220, pl.z));

    // Platform Üst İniş Çarpışması (3D'de hem X hem Z kontrol edilir!)
    let landedPlat = null;
    if (pl.vy >= 0) {
      const halfW = pl.w * 0.45;
      for (let i = 0; i < course.platforms.length; i++) {
        const p = course.platforms[i];
        if (p.type === "crumble" && p.crumbleState === "gone") continue;

        const withinX = pl.x + halfW > p.curX + 2 && pl.x - halfW < p.curX + p.w - 2;
        if (!withinX) continue;

        if (is3DMode) {
          const halfD = (p.d || 150) * 0.52;
          if (Math.abs(pl.z - (p.curZ || 0)) > halfD + 8) continue;
        }

        const wasAbove = prevY <= p.prevY + 14;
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
      if (!is3DMode) {
        pl.z = landedPlat.curZ || 0;
      }

      if (landedPlat.type === "bouncy") {
        pl.vy = -830;
        pl.grounded = false;
        pl.standingPlat = null;
        pl.airJumpAvailable = true;
        pl.squashX = 0.76;
        pl.squashY = 1.3;
        landedPlat.bounceAnim = 1;
        window.GameAudio.bounce();
        spawnParticles(pl.x, pl.y, pl.z, [course.world.theme.bounceColor, "#ffffff", "#ffd166"], 16, 1.25);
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
          pl.speedBoostTimer = 1.4;
        } else if (landedPlat.type === "crumble" && landedPlat.crumbleState === "solid") {
          landedPlat.crumbleState = "shaking";
          landedPlat.crumbleTimer = landedPlat.crumbleDuration || 0.95;
        }
      }
    } else {
      pl.grounded = false;
      pl.standingPlat = null;
    }

    // ---- YANARDAĞ & CEHENNEM GÖKTEN METEOR YAĞMURU ----
    if (course.world.meteors) {
      gameState.meteorSpawnTimer -= dt;
      if (gameState.meteorSpawnTimer <= 0) {
        gameState.meteorSpawnTimer = course.world.meteorInterval || 1.7;
        spawnMeteorForCourse();
        if (course.world.id === "cehennem" && Math.random() < 0.42) {
          spawnMeteorForCourse();
        }
      }
    }

    for (let i = gameState.meteors.length - 1; i >= 0; i--) {
      const mt = gameState.meteors[i];
      mt.x += mt.vx * dt;
      mt.y += mt.vy * dt;
      mt.timer -= dt;

      if (Math.random() < 0.6) {
        gameState.particles.push({
          x: mt.x,
          y: mt.y,
          z: mt.z,
          vx: (Math.random() - 0.5) * 35,
          vy: -30,
          vz: 0,
          size: 4.5,
          color: "#ff7b00",
          life: 0.25,
          maxLife: 0.25
        });
      }

      if (mt.timer <= 0 || mt.y >= mt.targetY) {
        // METEOR ÇARPTI!
        window.GameAudio.meteorBoom();
        gameState.shakeTimer = 0.28;
        spawnParticles(mt.targetX, mt.targetY, mt.targetZ, ["#ff4800", "#ffd166", "#ff0054"], 20, 1.45);

        // Parçalanabilir platformu anında parçala!
        if (mt.targetPlat && mt.targetPlat.shatterable) {
          shatterPlatform(mt.targetPlat);
        }

        // Oyuncu patlama alanındaysa hasar alır
        const dx = pl.x - mt.targetX;
        const dy = pl.y - mt.targetY;
        const dz = is3DMode ? pl.z - mt.targetZ : 0;
        if (dx * dx + dy * dy + dz * dz < 48 * 48) {
          damagePlayer(1);
        }

        gameState.meteors.splice(i, 1);
      }
    }

    // ---- MERMİLER (Oyuncu Vuruşları & Boss Ateş Topları) ----
    for (let i = gameState.projectiles.length - 1; i >= 0; i--) {
      const prj = gameState.projectiles[i];
      prj.x += prj.vx * dt;
      prj.y += prj.vy * dt;
      prj.z += (prj.vz || 0) * dt;
      prj.life -= dt;
      if (prj.life <= 0) {
        gameState.projectiles.splice(i, 1);
        continue;
      }

      if (prj.fromBoss) {
        const dx = pl.x - prj.x;
        const dy = (pl.y - 24) - prj.y;
        const dz = is3DMode ? pl.z - prj.z : 0;
        if (dx * dx + dy * dy + dz * dz < 26 * 26) {
          damagePlayer(1);
          gameState.projectiles.splice(i, 1);
        }
      } else {
        let hit = false;
        for (let m = 0; m < course.monsters.length; m++) {
          const mon = course.monsters[m];
          if (mon.dead) continue;
          const dx = mon.x - prj.x;
          const dy = (mon.y - 14) - prj.y;
          const dz = is3DMode ? (mon.z || 0) - prj.z : 0;
          if (dx * dx + dy * dy + dz * dz < 30 * 30) {
            damageMonster(mon, 1, false);
            hit = true;
            break;
          }
        }
        if (!hit && course.boss && !course.boss.dead) {
          const b = course.boss;
          const dx = b.x - prj.x;
          const dy = (b.y - 38) - prj.y;
          const dz = is3DMode ? (b.z || 0) - prj.z : 0;
          if (dx * dx + dy * dy + dz * dz < 52 * 52) {
            applyBossDamage(1, true);
            hit = true;
          }
        }
        if (hit) gameState.projectiles.splice(i, 1);
      }
    }

    // ---- HER PLATFORMDAKİ MİNİK SALDIRAN CANAVARLAR ----
    for (let i = 0; i < course.monsters.length; i++) {
      const m = course.monsters[i];
      if (m.dead) continue;
      if (m.hitFlash > 0) m.hitFlash -= dt;

      const plat = course.platforms[m.platIndex];
      if (!plat || (plat.type === "crumble" && plat.crumbleState === "gone")) continue;

      const distToPlayer = Math.abs(pl.x - m.x);
      let spd = m.speed;
      if (distToPlayer < 210 && Math.abs(pl.y - plat.curY) < 90) {
        // Oyuncuya Saldırı Hamlesi!
        m.dir = pl.x >= m.x ? 1 : -1;
        spd *= 1.45;
        if (is3DMode) {
          const dz = pl.z - m.z;
          m.relZ += Math.sign(dz) * Math.min(Math.abs(dz), spd * 0.65 * dt);
          const maxZ = (plat.d || 130) * 0.4;
          m.relZ = Math.max(-maxZ, Math.min(maxZ, m.relZ));
        }
      }

      m.relX += m.dir * spd * dt;
      if (m.relX < 18) {
        m.relX = 18;
        m.dir = 1;
      } else if (m.relX > plat.w - 18) {
        m.relX = plat.w - 18;
        m.dir = -1;
      }

      m.facing = m.dir;
      m.x = plat.curX + m.relX;
      m.y = plat.curY;
      m.z = (plat.curZ || 0) + (m.relZ || 0);

      // Oyuncu ile Çarpışma: Üstüne Zıplama (Stomp) VEYA Hasar Alma!
      const dx = Math.abs(pl.x - m.x);
      const dz = is3DMode ? Math.abs(pl.z - m.z) : 0;
      if (dx < 26 && dz < 28) {
        if (pl.vy > 20 && prevY <= m.y - 8 && pl.y >= m.y - 34) {
          // Üstüne Zıplayarak Öldürme!
          damageMonster(m, 2, true);
        } else if (Math.abs(pl.y - m.y) < 30) {
          damagePlayer(1);
        }
      }
    }

    // ---- DEV BOSS YAPAY ZEKÂSI VE SAVAŞI ----
    if (course.boss && !course.boss.dead) {
      const b = course.boss;
      if (b.hitFlash > 0) b.hitFlash -= dt;

      if (Math.abs(pl.x - b.x) < 620) {
        const chaseDir = pl.x < b.x ? -1 : 1;
        b.facing = chaseDir;
        b.x += chaseDir * b.speed * dt;
        b.x = Math.max(b.arenaX + 55, Math.min(b.arenaX + b.arenaW - 55, b.x));

        if (is3DMode) {
          const dz = pl.z - b.z;
          b.z += Math.sign(dz) * Math.min(Math.abs(dz), b.speed * 0.75 * dt);
          b.z = Math.max(-85, Math.min(85, b.z));
        }

        // Boss Zıplama Saldırısı
        b.jumpTimer -= dt;
        if (b.jumpTimer <= 0 && b.grounded) {
          b.vy = -520;
          b.grounded = false;
          b.jumpTimer = 2.6;
        }
        if (!b.grounded) {
          b.vy += 1200 * dt;
          b.y += b.vy * dt;
          if (b.y >= b.arenaY) {
            b.y = b.arenaY;
            b.vy = 0;
            b.grounded = true;
            gameState.shakeTimer = 0.2;
          }
        }

        // Boss Ateş Topu Saldırısı
        b.attackTimer -= dt;
        if (b.attackTimer <= 0) {
          b.attackTimer = course.world.id === "cehennem" ? 1.25 : 1.75;
          const aimDx = pl.x - b.x;
          const aimDy = (pl.y - 22) - (b.y - 38);
          const aimDz = is3DMode ? pl.z - b.z : 0;
          const len = Math.max(1, Math.hypot(aimDx, aimDy, aimDz));
          const pSpd = course.world.id === "cehennem" ? 390 : 320;
          gameState.projectiles.push({
            x: b.x + b.facing * 30,
            y: b.y - 38,
            z: b.z,
            vx: (aimDx / len) * pSpd,
            vy: (aimDy / len) * pSpd,
            vz: (aimDz / len) * pSpd,
            fromBoss: true,
            color: "#ff0054",
            life: 2.2
          });
        }

        // Oyuncu Boss'un Kafasına Zıpladı mı?
        const bdx = Math.abs(pl.x - b.x);
        const bdz = is3DMode ? Math.abs(pl.z - b.z) : 0;
        if (bdx < 44 && bdz < 46) {
          if (pl.vy > 30 && prevY <= b.y - 52 && pl.y >= b.y - 88) {
            pl.vy = -640;
            pl.airJumpAvailable = true;
            applyBossDamage(2, true);
          } else if (Math.abs(pl.y - b.y) < 62) {
            damagePlayer(1);
          }
        }
      }
    }

    // Yıldız Toplama
    for (let i = 0; i < course.stars.length; i++) {
      const st = course.stars[i];
      if (st.collected) continue;
      const dx = pl.x - st.x;
      const dy = (pl.y - 24) - st.y;
      const dz = is3DMode ? pl.z - (st.z || 0) : 0;
      const hitR = st.big ? 44 : 36;
      if (dx * dx + dy * dy + dz * dz <= hitR * hitR) {
        st.collected = true;
        gameState.collectedStars += st.big ? 3 : 1;
        if (st.big) {
          window.GameAudio.bigStar();
          spawnParticles(st.x, st.y, st.z, ["#ffd166", "#ff70a6", "#72efdd"], 18, 1.25);
        } else {
          window.GameAudio.star();
          spawnParticles(st.x, st.y, st.z, ["#ffd166", "#fff3b0"], 8, 0.8);
        }
      }
    }

    // Kayıt Bayrakları
    for (let i = 0; i < course.checkpoints.length; i++) {
      const cp = course.checkpoints[i];
      if (cp.reached) continue;
      if (Math.abs(pl.x - cp.x) < 48 && Math.abs(pl.y - cp.y) < 80) {
        cp.reached = true;
        pl.spawnX = cp.x;
        pl.spawnY = cp.y;
        pl.spawnZ = cp.z || 0;
        pl.hp = Math.min(pl.maxHp, pl.hp + 1);
        window.GameAudio.checkpoint();
        showToast("🚩 Kayıt Noktası & +1 ❤️!");
        spawnParticles(cp.x, cp.y - 36, cp.z, ["#16db93", "#ffd166"], 16, 1.2);
      }
    }

    // Sabit Diken Tuzakları
    if (pl.invulnTimer <= 0) {
      for (let i = 0; i < course.hazards.length; i++) {
        const hz = course.hazards[i];
        const plat = course.platforms[hz.platIndex];
        if (plat) {
          hz.x = plat.curX + plat.w * 0.25;
          hz.y = plat.curY;
          hz.z = plat.curZ || 0;
        }
        const dx = pl.x - hz.x;
        const dy = (pl.y - 14) - (hz.y - 10);
        const dz = is3DMode ? pl.z - (hz.z || 0) : 0;
        if (dx * dx + dy * dy + dz * dz < 22 * 22) {
          damagePlayer(1);
          break;
        }
      }
    }

    // Boşluğa / Lava Düşme
    if (pl.y > course.fallLimitY) {
      damagePlayer(1);
      if (!gameState.ceylin.active) {
        respawnAtCheckpoint();
      } else {
        pl.x = pl.spawnX;
        pl.y = pl.spawnY - 4;
        pl.z = pl.spawnZ || 0;
        pl.vy = 0;
      }
    }

    // Bitiş Kapısı Kontrolü (Boss varsa önce Boss yenilmelidir!)
    const fg = course.finishGate;
    if (Math.abs(pl.x - fg.x) < 56 && Math.abs(pl.y - fg.y) < 95) {
      if (course.boss && !course.boss.dead) {
        showToast("🔒 Önce Boss'u Yenmelisin! ⚔️");
        pl.x = fg.x - 70;
      } else {
        completeMap();
      }
    }

    // Kameraları Güncelle
    const shakeX = gameState.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
    const shakeY = gameState.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
    const targetCamX = Math.max(0, pl.x - gameState.viewW * 0.33 + pl.facing * 36);
    const targetCamY = Math.max(-90, Math.min(270, pl.y - gameState.viewH * 0.56));
    gameState.camX += (targetCamX - gameState.camX) * Math.min(1, dt * 7.5);
    gameState.camY += (targetCamY - gameState.camY) * Math.min(1, dt * 5.5);

    window.Renderer3D.updateCamera(pl, gameState.viewW, gameState.viewH, dt, shakeX, shakeY);

    // Çok Oyunculu Parti Durum Senkronizasyonu (Saniyede ~18 kez)
    gameState.syncNetworkTimer -= dt;
    if (gameState.syncNetworkTimer <= 0 && window.PartyClient.isInParty()) {
      gameState.syncNetworkTimer = 0.055;
      window.PartyClient.syncState({
        x: Math.round(pl.x),
        y: Math.round(pl.y),
        z: Math.round(pl.z),
        vx: Math.round(pl.vx),
        vy: Math.round(pl.vy),
        facing: pl.facing,
        grounded: pl.grounded,
        atk: pl.attackTimer > 0,
        lvl: gameState.levelId
      });
    }

    updateHud();
  }

  // ==========================================================================
  // 2D VE 3D ÇİZİM YÖNETİCİSİ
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

  function render2DWorld(w, h, peers) {
    const course = gameState.course;
    const world = course.world;
    const th = world.theme;
    const time = gameState.worldTime;

    window.drawMapBackground(gctx, world, w, h, gameState.camX, time);

    const shakeX = gameState.shakeTimer > 0 ? (Math.random() - 0.5) * 12 : 0;
    const shakeY = gameState.shakeTimer > 0 ? (Math.random() - 0.5) * 12 : 0;

    gctx.save();
    gctx.translate(-gameState.camX + shakeX, -gameState.camY + shakeY);

    // Platformlar
    for (let i = 0; i < course.platforms.length; i++) {
      const p = course.platforms[i];
      if (p.curX + p.w < gameState.camX - 80 || p.curX > gameState.camX + w + 80) continue;

      if (p.type === "crumble" && p.crumbleState === "gone") {
        gctx.save();
        gctx.strokeStyle = "rgba(255,255,255,0.32)";
        gctx.setLineDash([6, 6]);
        drawRounded(gctx, p.curX, p.curY, p.w, p.h, 11);
        gctx.stroke();
        gctx.restore();
        continue;
      }

      const sx = p.type === "crumble" && p.crumbleState === "shaking" ? Math.sin(time * 55) * 3.5 : 0;
      const x = p.curX + sx;
      const y = p.curY - p.bounceAnim * 6;

      gctx.fillStyle = p.type === "moving" ? th.movingColor : (p.type === "crumble" ? th.crumbleColor : th.platBody);
      drawRounded(gctx, x, y, p.w, p.h, 11);
      gctx.fill();

      gctx.fillStyle = p.type === "bouncy" ? th.bounceColor : (p.type === "speed" ? th.speedColor : th.platTop);
      drawRounded(gctx, x, y, p.w, 10, 8);
      gctx.fill();

      gctx.strokeStyle = th.platBorder;
      gctx.lineWidth = 1.6;
      drawRounded(gctx, x, y, p.w, p.h, 11);
      gctx.stroke();
    }

    // Parçalanan Kaya Parçaları
    for (let i = 0; i < gameState.debris.length; i++) {
      const db = gameState.debris[i];
      gctx.fillStyle = db.colorTop;
      gctx.fillRect(db.x - db.size * 0.5, db.y - db.size * 0.5, db.size, db.size);
    }

    // Meteor Hedef Halkaları ve Gökten Düşen Meteorlar
    for (let i = 0; i < gameState.meteors.length; i++) {
      const mt = gameState.meteors[i];
      gctx.strokeStyle = "#ff003c";
      gctx.lineWidth = 3;
      gctx.beginPath();
      gctx.ellipse(mt.targetX, mt.targetY, 34, 9, 0, 0, Math.PI * 2);
      gctx.stroke();

      gctx.fillStyle = "#ff4800";
      gctx.beginPath();
      gctx.arc(mt.x, mt.y, 17, 0, Math.PI * 2);
      gctx.fill();
      gctx.fillStyle = "#ffe066";
      gctx.beginPath();
      gctx.arc(mt.x - 3, mt.y - 3, 9, 0, Math.PI * 2);
      gctx.fill();
    }

    // Kayıt Bayrakları
    for (let i = 0; i < course.checkpoints.length; i++) {
      const cp = course.checkpoints[i];
      gctx.strokeStyle = "#e2e8f0";
      gctx.lineWidth = 4;
      gctx.beginPath();
      gctx.moveTo(cp.x, cp.y);
      gctx.lineTo(cp.x, cp.y - 54);
      gctx.stroke();
      gctx.fillStyle = cp.reached ? "#16db93" : "#ff5d8f";
      gctx.fillRect(cp.x + 2, cp.reached ? cp.y - 52 : cp.y - 28, 28, 17);
    }

    // Bitiş Kapısı
    {
      const fg = course.finishGate;
      const locked = course.boss && !course.boss.dead;
      gctx.strokeStyle = locked ? "#ff4d6d" : "#ffd166";
      gctx.lineWidth = 6;
      gctx.beginPath();
      gctx.arc(fg.x, fg.y, 50, Math.PI, Math.PI * 2);
      gctx.stroke();
      gctx.font = "32px sans-serif";
      gctx.textAlign = "center";
      gctx.fillText(locked ? "🔒" : "🏆", fg.x, fg.y - 20);
    }

    // Yıldızlar
    for (let i = 0; i < course.stars.length; i++) {
      const st = course.stars[i];
      if (st.collected) continue;
      gctx.fillStyle = st.big ? "#ffbe0b" : "#ffe066";
      drawStarShape(gctx, st.x, st.y + Math.sin(time * 4 + i) * 4, st.big ? 16 : 11, st.big ? 7.5 : 5, 0);
      gctx.fill();
    }

    // Canavarlar ve Boss
    for (let i = 0; i < course.monsters.length; i++) {
      window.drawMonster2D(gctx, course.monsters[i], world.id, time);
    }
    if (course.boss && !course.boss.dead) {
      window.drawBoss2D(gctx, course.boss, time);
    }

    // Mermiler
    for (let i = 0; i < gameState.projectiles.length; i++) {
      const prj = gameState.projectiles[i];
      gctx.fillStyle = prj.color;
      gctx.beginPath();
      gctx.arc(prj.x, prj.y, prj.fromBoss ? 11 : 8, 0, Math.PI * 2);
      gctx.fill();
    }

    // Partideki Arkadaşlar
    for (let i = 0; i < peers.length; i++) {
      const peer = peers[i];
      window.drawAvatar(gctx, peer.avatarId, peer.x, peer.y, {
        scale: 1,
        facing: peer.facing,
        time: time,
        isRunning: true,
        isGrounded: peer.grounded
      });
      window.drawNameTag(gctx, peer.x, peer.y - 68, "🤝 " + peer.name, "#38b6ff");
    }

    // Ana Oyuncu
    const pl = gameState.player;
    const av = window.getAvatarById(selectedAvatarId);
    const blinkHide = pl.invulnTimer > 0 && Math.floor(pl.invulnTimer * 16) % 2 === 0;
    if (!blinkHide) {
      window.drawAvatar(gctx, av, pl.x, pl.y, {
        scale: 1,
        facing: pl.facing,
        time: time,
        isRunning: Math.abs(pl.vx) > 25,
        isGrounded: pl.grounded,
        vy: pl.vy,
        squashX: pl.squashX,
        squashY: pl.squashY,
        attackAnim: pl.attackTimer > 0 ? pl.attackTimer / 0.25 : 0
      });
    }
    window.drawNameTag(gctx, pl.x, pl.y - 68, getDisplayName(), av.secondaryColor);

    // Prenses Ceylin (2D Görünüm)
    if (gameState.ceylin.active) {
      const cy = gameState.ceylin;
      window.drawPrincessCeylin(gctx, cy.x, cy.y, time, cy.phase, 1.15);
      if (cy.phase === "cast" && cy.beams) {
        for (let b = 0; b < cy.beams.length; b++) {
          gctx.strokeStyle = b % 2 === 0 ? "#ffd166" : "#ff70a6";
          gctx.lineWidth = 4;
          gctx.beginPath();
          gctx.moveTo(cy.x + 18, cy.y - 26);
          gctx.lineTo(cy.beams[b].tx, cy.beams[b].ty - 14);
          gctx.stroke();
        }
      }
    }

    // Parçacıklar
    for (let i = 0; i < gameState.particles.length; i++) {
      const pt = gameState.particles[i];
      gctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      gctx.fillStyle = pt.color;
      gctx.beginPath();
      gctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      gctx.fill();
    }
    gctx.globalAlpha = 1;

    gctx.restore();
  }

  function renderGame() {
    if (!gameState.course) return;
    const w = gameState.viewW;
    const h = gameState.viewH;
    const peers = window.PartyClient.getPeersForLevel(gameState.levelId);

    gctx.save();
    gctx.scale(gameState.dpr, gameState.dpr);

    if (is3DMode) {
      window.Renderer3D.render(gctx, gameState, selectedAvatarId, getDisplayName(), peers);
    } else {
      render2DWorld(w, h, peers);
    }

    // Zafer Konfetileri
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

  // ---- Menü Önizlemeleri & Ana Döngü ----
  function renderMenuPreviews(nowSec) {
    const av = window.getAvatarById(selectedAvatarId);
    if (currentScreen === "avatar") {
      for (let i = 0; i < avatarCardCanvases.length; i++) {
        const item = avatarCardCanvases[i];
        const c = item.ctx;
        c.clearRect(0, 0, 104, 104);
        const isSel = item.avatar.id === selectedAvatarId;
        window.drawAvatar(c, item.avatar, 52, 92, {
          scale: isSel ? 1.24 : 1.14,
          facing: 1,
          time: nowSec + i * 0.6,
          isRunning: isSel,
          isGrounded: true
        });
      }
    } else if (currentScreen === "name") {
      const ctx = namePreviewCanvas.getContext("2d");
      ctx.clearRect(0, 0, 220, 165);
      ctx.fillStyle = "#ffd166";
      drawRounded(ctx, 50, 138, 120, 15, 8);
      ctx.fill();
      window.drawAvatar(ctx, av, 110, 138, { scale: 1.25, facing: 1, time: nowSec, isGrounded: true });
      window.drawNameTag(ctx, 110, 48, nameInput.value.trim() || "İsmin...", av.secondaryColor);
    } else if (currentScreen === "map") {
      const ctx = miniAvatarCanvas.getContext("2d");
      ctx.clearRect(0, 0, 54, 54);
      window.drawAvatar(ctx, av, 27, 52, { scale: 0.74, facing: 1, time: nowSec, isGrounded: true });
    } else if (currentScreen === "game" && !victoryModal.classList.contains("hidden")) {
      const ctx = victoryAvatarCanvas.getContext("2d");
      ctx.clearRect(0, 0, 140, 125);
      const jumpBob = Math.abs(Math.sin(nowSec * 5)) * -13;
      window.drawAvatar(ctx, av, 70, 114 + jumpBob, {
        scale: 1.15,
        facing: 1,
        time: nowSec,
        isGrounded: jumpBob > -2,
        vy: -120
      });
      window.drawNameTag(ctx, 70, 32 + jumpBob * 0.4, getDisplayName(), "#ffd166");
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
  // ANDROID TABLET ÇOKLU DOKUNMATİK (4-YÖNLÜ 3D PAD + VUR + ZIPLA) & KLAVYE
  // ==========================================================================

  function hitRect(tx, ty, rect, pad) {
    return (
      rect.width > 0 &&
      tx >= rect.left - pad &&
      tx <= rect.right + pad &&
      ty >= rect.top - pad &&
      ty <= rect.bottom + pad
    );
  }

  function evaluateDpadTouches(touchList) {
    const rUp = btnUp.getBoundingClientRect();
    const rDown = btnDown.getBoundingClientRect();
    const rLeft = btnLeft.getBoundingClientRect();
    const rRight = btnRight.getBoundingClientRect();
    const pad = 14;

    let u = false;
    let d = false;
    let l = false;
    let r = false;

    for (let i = 0; i < touchList.length; i++) {
      const t = touchList[i];
      if (is3DMode && hitRect(t.clientX, t.clientY, rUp, pad)) u = true;
      if (is3DMode && hitRect(t.clientX, t.clientY, rDown, pad)) d = true;
      if (hitRect(t.clientX, t.clientY, rLeft, pad)) l = true;
      if (hitRect(t.clientX, t.clientY, rRight, pad)) r = true;
    }

    controls.touchUp = u;
    controls.touchDown = d;
    controls.touchLeft = l;
    controls.touchRight = r;

    btnUp.classList.toggle("pressed", u || controls.keyUp || controls.mouseUp);
    btnDown.classList.toggle("pressed", d || controls.keyDown || controls.mouseDown);
    btnLeft.classList.toggle("pressed", l || controls.keyLeft || controls.mouseLeft);
    btnRight.classList.toggle("pressed", r || controls.keyRight || controls.mouseRight);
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

  // VUR (Saldırı) Butonu
  btnAttack.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      btnAttack.classList.add("pressed");
      triggerAttack();
    },
    { passive: false }
  );
  ["touchend", "touchcancel"].forEach(function (evName) {
    btnAttack.addEventListener(
      evName,
      function (e) {
        e.preventDefault();
        btnAttack.classList.remove("pressed");
      },
      { passive: false }
    );
  });

  // ZIPLA Butonu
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
  btnUp.addEventListener("mousedown", function () { controls.mouseUp = true; btnUp.classList.add("pressed"); });
  btnDown.addEventListener("mousedown", function () { controls.mouseDown = true; btnDown.classList.add("pressed"); });
  btnLeft.addEventListener("mousedown", function () { controls.mouseLeft = true; btnLeft.classList.add("pressed"); });
  btnRight.addEventListener("mousedown", function () { controls.mouseRight = true; btnRight.classList.add("pressed"); });
  btnAttack.addEventListener("mousedown", function () { btnAttack.classList.add("pressed"); triggerAttack(); });
  btnJump.addEventListener("mousedown", function () { btnJump.classList.add("pressed"); requestJump(); });

  window.addEventListener("mouseup", function () {
    controls.mouseUp = false;
    controls.mouseDown = false;
    controls.mouseLeft = false;
    controls.mouseRight = false;
    btnUp.classList.remove("pressed");
    btnDown.classList.remove("pressed");
    btnLeft.classList.remove("pressed");
    btnRight.classList.remove("pressed");
    btnAttack.classList.remove("pressed");
    btnJump.classList.remove("pressed");
  });

  // Klavye Kontrolleri (3D'de WASD / Oklar 4 Yön + Space Zıpla + F/X/K/Shift Vur!)
  window.addEventListener("keydown", function (e) {
    if (currentScreen !== "game" || !partyModal.classList.contains("hidden")) return;

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      controls.keyLeft = true;
      btnLeft.classList.add("pressed");
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      controls.keyRight = true;
      btnRight.classList.add("pressed");
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      if (is3DMode) {
        controls.keyUp = true;
        btnUp.classList.add("pressed");
      } else if (!e.repeat) {
        requestJump();
      }
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      if (is3DMode) {
        controls.keyDown = true;
        btnDown.classList.add("pressed");
      }
    } else if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) {
        btnJump.classList.add("pressed");
        requestJump();
      }
    } else if (
      e.code === "KeyF" ||
      e.code === "KeyX" ||
      e.code === "KeyK" ||
      e.code === "ShiftLeft" ||
      e.code === "ShiftRight" ||
      e.code === "Enter"
    ) {
      e.preventDefault();
      btnAttack.classList.add("pressed");
      triggerAttack();
    }
  });

  window.addEventListener("keyup", function (e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      controls.keyLeft = false;
      btnLeft.classList.remove("pressed");
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      controls.keyRight = false;
      btnRight.classList.remove("pressed");
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      controls.keyUp = false;
      btnUp.classList.remove("pressed");
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      controls.keyDown = false;
      btnDown.classList.remove("pressed");
    } else if (e.code === "Space") {
      btnJump.classList.remove("pressed");
    } else if (
      e.code === "KeyF" ||
      e.code === "KeyX" ||
      e.code === "KeyK" ||
      e.code === "ShiftLeft" ||
      e.code === "ShiftRight" ||
      e.code === "Enter"
    ) {
      btnAttack.classList.remove("pressed");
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
    startLevel(gameState.levelId, gameState.forceBossOnly);
  });

  document.getElementById("btn-victory-replay").addEventListener("click", function () {
    window.GameAudio.click();
    startLevel(gameState.levelId, false);
  });

  document.getElementById("btn-victory-maps").addEventListener("click", function () {
    window.GameAudio.click();
    victoryModal.classList.add("hidden");
    showScreen("map");
  });

  document.getElementById("btn-victory-next").addEventListener("click", function () {
    window.GameAudio.click();
    const triggerBoss = parkoursSinceBoss >= 5;
    if (triggerBoss) {
      if (window.PartyClient.isInParty()) {
        window.PartyClient.startWinningLevel(gameState.levelId, true);
      } else {
        startLevel(gameState.levelId, true);
      }
      return;
    }

    const nextLvl = gameState.levelId < 120 ? gameState.levelId + 1 : 1;
    if (window.PartyClient.isInParty()) {
      window.PartyClient.voteLevel(nextLvl);
      window.PartyClient.startWinningLevel(nextLvl, false);
    } else {
      startLevel(nextLvl, false);
    }
  });

  // Service Worker Kaydı
  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  // Başlangıç
  buildAvatarCards();
  nameInput.value = playerName;
  renderWorldTabsAndLevels();
  showScreen("avatar");
  requestAnimationFrame(mainLoop);
})();
