/* ==========================================================================
   7 Büyülü Dünya & 120 Eşsiz, Giderek Zorlaşan Parkur + Boss Arenaları!
   1. Yıldız Parkuru   (Parkur 1 - 15)
   2. Doğa Parkuru     (Parkur 16 - 30)
   3. Uzay Parkuru     (Parkur 31 - 45)
   4. Cennet Parkuru   (Parkur 46 - 60)
   5. Okyanus Parkuru  (Parkur 61 - 75)
   6. Yanardağ Parkuru (Parkur 76 - 95)  -> Gökten Meteorlar + Parçalanan Platformlar!
   7. Cehennem Parkuru (Parkur 96 - 120) -> ÇOK ZOR! Meteor Fırtınası + Cehennem İblisleri!
   + Her 5 parkurda bir büyük BOSS Savaşı!
   ========================================================================== */

(function () {
  const WORLDS = [
    {
      id: "yildiz",
      order: 1,
      title: "1. Yıldız Parkuru",
      shortDesc: "Parlayan takımyıldızlar, yıldız trambolinleri ve kozmik nöbetçiler!",
      emoji: "⭐",
      startLevel: 1,
      endLevel: 15,
      difficultyLabel: "Kolay → Orta",
      cardGradient: "linear-gradient(135deg, #27156b 0%, #5b2bc4 55%, #f59e0b 140%)",
      gravityScale: 0.96,
      meteors: false,
      shatterRatio: 0.12,
      skyTop: "#120938",
      skyMid: "#2c1770",
      skyBottom: "#512da8",
      bossName: "Kozmik Yıldız Ejderi",
      bossColor: "#5a189a",
      bossAccent: "#ffd166",
      theme: {
        platTop: "#ffd166",
        platBody: "#482896",
        platSide: "#31186e",
        platBorder: "#fff3b0",
        bounceColor: "#ffbe0b",
        movingColor: "#7b2cbf",
        crumbleColor: "#9d4edd",
        speedColor: "#00f5d4",
        hazardColor: "#ff4d6d",
        particleColor: "#ffe066"
      }
    },
    {
      id: "doga",
      order: 2,
      title: "2. Doğa Parkuru",
      shortDesc: "Yemyeşil ağaçlar, zıpzıp mantarlar ve orman canavarları!",
      emoji: "🌿",
      startLevel: 16,
      endLevel: 30,
      difficultyLabel: "Orta",
      cardGradient: "linear-gradient(135deg, #136f49 0%, #2dc653 65%, #70e000 120%)",
      gravityScale: 1.0,
      meteors: false,
      shatterRatio: 0.18,
      skyTop: "#38b6ff",
      skyMid: "#7bdff2",
      skyBottom: "#c7f9cc",
      bossName: "Kadim Orman Golemi",
      bossColor: "#2d6a4f",
      bossAccent: "#95d5b2",
      theme: {
        platTop: "#38b000",
        platBody: "#8d5524",
        platSide: "#603813",
        platBorder: "#b9fbc0",
        bounceColor: "#ef233c",
        movingColor: "#a47148",
        crumbleColor: "#9ef01a",
        speedColor: "#ffd166",
        hazardColor: "#7209b7",
        particleColor: "#b9fbc0"
      }
    },
    {
      id: "uzay",
      order: 3,
      title: "3. Uzay Parkuru",
      shortDesc: "Düşük yerçekimi, halkalı gezegenler ve uzay dronları!",
      emoji: "🚀",
      startLevel: 31,
      endLevel: 45,
      difficultyLabel: "Orta → Zor",
      cardGradient: "linear-gradient(135deg, #0b132b 0%, #1d4ed8 55%, #9333ea 115%)",
      gravityScale: 0.82,
      meteors: false,
      shatterRatio: 0.25,
      skyTop: "#050816",
      skyMid: "#111936",
      skyBottom: "#241754",
      bossName: "Galaktik Mega-Robot",
      bossColor: "#1d3557",
      bossAccent: "#4cc9f0",
      theme: {
        platTop: "#4cc9f0",
        platBody: "#2b2d42",
        platSide: "#1a1b28",
        platBorder: "#90e0ef",
        bounceColor: "#f72585",
        movingColor: "#4361ee",
        crumbleColor: "#7209b7",
        speedColor: "#00f5d4",
        hazardColor: "#ff2a5f",
        particleColor: "#4cc9f0"
      }
    },
    {
      id: "cennet",
      order: 4,
      title: "4. Cennet Parkuru",
      shortDesc: "Pamuk bulutlar, gökkuşağı hız köprüleri ve fırtına cinleri!",
      emoji: "🌈",
      startLevel: 46,
      endLevel: 60,
      difficultyLabel: "Zor",
      cardGradient: "linear-gradient(135deg, #38bdf8 0%, #a855f7 52%, #ec4899 105%)",
      gravityScale: 0.93,
      meteors: false,
      shatterRatio: 0.36,
      skyTop: "#60a5fa",
      skyMid: "#c4b5fd",
      skyBottom: "#fbcfe8",
      bossName: "Gök Gürültüsü Titanı",
      bossColor: "#7e22ce",
      bossAccent: "#fde047",
      theme: {
        platTop: "#ffffff",
        platBody: "#f9a8d4",
        platSide: "#f472b6",
        platBorder: "#fde047",
        bounceColor: "#fbbf24",
        movingColor: "#c084fc",
        crumbleColor: "#bae6fd",
        speedColor: "#ff70a6",
        hazardColor: "#fb7185",
        particleColor: "#fffbeb"
      }
    },
    {
      id: "okyanus",
      order: 5,
      title: "5. Okyanus Parkuru",
      shortDesc: "Mercan kayalıkları, zıplayan denizanaları ve öfkeli yengeçler!",
      emoji: "🌊",
      startLevel: 61,
      endLevel: 75,
      difficultyLabel: "Zor",
      cardGradient: "linear-gradient(135deg, #023e8a 0%, #0096c7 55%, #00f5d4 115%)",
      gravityScale: 0.9,
      meteors: false,
      shatterRatio: 0.42,
      skyTop: "#005f99",
      skyMid: "#0096c7",
      skyBottom: "#023e8a",
      bossName: "Derin Deniz Kraken'i",
      bossColor: "#0077b6",
      bossAccent: "#00f5d4",
      theme: {
        platTop: "#ff758f",
        platBody: "#e9c46a",
        platSide: "#bc963f",
        platBorder: "#90e0ef",
        bounceColor: "#ff4d94",
        movingColor: "#00bbf9",
        crumbleColor: "#48cae4",
        speedColor: "#00f5d4",
        hazardColor: "#7209b7",
        particleColor: "#caf0f8"
      }
    },
    {
      id: "yanardag",
      order: 6,
      title: "6. Yanardağ Parkuru",
      shortDesc: "Gökten düşen alevli meteorlar ve parçalanan volkanik platformlar!",
      emoji: "🌋",
      startLevel: 76,
      endLevel: 95,
      difficultyLabel: "Çok Zor ☄️",
      cardGradient: "linear-gradient(135deg, #450a0a 0%, #dc2626 55%, #f97316 105%)",
      gravityScale: 1.0,
      meteors: true,
      meteorInterval: 1.85,
      shatterRatio: 0.68,
      skyTop: "#1f0808",
      skyMid: "#5c1111",
      skyBottom: "#b91c1c",
      bossName: "Volkan Magma Lordu",
      bossColor: "#9d0208",
      bossAccent: "#ff9e00",
      theme: {
        platTop: "#ff7b00",
        platBody: "#2b2129",
        platSide: "#1a1218",
        platBorder: "#ffd166",
        bounceColor: "#ff4800",
        movingColor: "#6a1b1a",
        crumbleColor: "#9a3412",
        speedColor: "#ffbe0b",
        hazardColor: "#ff0054",
        particleColor: "#ff9e00"
      }
    },
    {
      id: "cehennem",
      order: 7,
      title: "7. Cehennem Parkuru",
      shortDesc: "EFSANEVİ ZORLUK! Meteor fırtınası, çöken kor köprüler ve Cehennem İblisleri!",
      emoji: "🔥",
      startLevel: 96,
      endLevel: 120,
      difficultyLabel: "KÂBUS / ÇOK ZOR 💀🔥",
      cardGradient: "linear-gradient(135deg, #090204 0%, #640d14 45%, #ff002b 100%)",
      gravityScale: 1.04,
      meteors: true,
      meteorInterval: 1.22,
      shatterRatio: 0.82,
      skyTop: "#070104",
      skyMid: "#2b050d",
      skyBottom: "#800f2f",
      bossName: "Cehennem İblis Kralı",
      bossColor: "#38040e",
      bossAccent: "#ff0054",
      theme: {
        platTop: "#ff003c",
        platBody: "#16070c",
        platSide: "#0a0205",
        platBorder: "#ff7b00",
        bounceColor: "#ff2a00",
        movingColor: "#4a0817",
        crumbleColor: "#780000",
        speedColor: "#ff9e00",
        hazardColor: "#ffbe0b",
        particleColor: "#ff0054"
      }
    }
  ];

  // Deterministik rastgele sayı üreteci (aynı parkur numarası partideki herkeste %100 aynı üretilir!)
  function createRng(seed) {
    let a = (seed * 2654435761) >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 120 Eşsiz Parkur için Mimari Şablon ve Özel İsimler
  const ARCHETYPES = [
    { key: "stairs", name: "Yükselen Basamaklar" },
    { key: "zigzag", name: "Zigzag Uçurum" },
    { key: "trampoline", name: "Zıpzıp Kuleleri" },
    { key: "sprint", name: "Şimşek Koridoru" },
    { key: "boss_gate", name: "Boss Kalesi" },
    { key: "pendulum", name: "Sallanan Köprüler" },
    { key: "shatter_run", name: "Parçalanan Patika" },
    { key: "canyon", name: "Derin Kanyon" },
    { key: "gauntlet", name: "Canavar Kuşatması" },
    { key: "boss_citadel", name: "Kraliyet Muhafızı" },
    { key: "sky_spiral", name: "Gökyüzü Sarmalı" },
    { key: "razor_steps", name: "Keskin Adımlar" },
    { key: "turbo_leaps", name: "Süper Sıçrayış" },
    { key: "twin_waves", name: "Dalgalı Geçit" },
    { key: "boss_throne", name: "Büyük Boss Arenası" }
  ];

  function getWorldForLevel(levelId) {
    const id = Math.max(1, Math.min(120, Number(levelId) || 1));
    for (let i = 0; i < WORLDS.length; i++) {
      if (id >= WORLDS[i].startLevel && id <= WORLDS[i].endLevel) {
        return WORLDS[i];
      }
    }
    return WORLDS[0];
  }

  // 120 Eşsiz Parkurun Tam Kataloğu
  const ALL_LEVELS = [];
  for (let lvl = 1; lvl <= 120; lvl++) {
    const w = getWorldForLevel(lvl);
    const indexInWorld = lvl - w.startLevel + 1;
    const isBossLevel = lvl % 5 === 0;
    const arch = ARCHETYPES[(lvl - 1) % ARCHETYPES.length];
    const diffNorm = (lvl - 1) / 119; // 0.0 -> 1.0
    const starsDifficulty = Math.min(6, 1 + Math.floor(diffNorm * 5.6));

    let subName = arch.name;
    if (w.id === "yanardag" && !isBossLevel && indexInWorld % 2 === 0) {
      subName = "Meteor Yağmuru " + indexInWorld;
    } else if (w.id === "cehennem" && !isBossLevel && indexInWorld % 3 === 0) {
      subName = "Cehennem Alevi " + indexInWorld;
    }
    if (isBossLevel) {
      subName = "⚔️ BOSS: " + w.bossName;
    }

    ALL_LEVELS.push({
      id: lvl,
      worldId: w.id,
      worldOrder: w.order,
      worldTitle: w.title,
      emoji: isBossLevel ? "🐉" : w.emoji,
      indexInWorld: indexInWorld,
      isBossLevel: isBossLevel,
      archetype: arch.key,
      title: "Parkur #" + lvl + " • " + subName,
      shortTitle: "#" + lvl + " " + subName,
      difficultyStars: starsDifficulty,
      diffNorm: diffNorm
    });
  }

  /**
   * Seçilen Parkur (1..120) için Tam 3D/2D Parkur Dünyası Üretici
   * Koordinatlar:
   *   x: İleri parkur mesafesi
   *   y: Dikey yükseklik (küçük y = daha yüksek)
   *   z: 3D yatay derinlik (-110 .. +110)
   */
  function buildLevelCourse(levelId, forceBossOnly) {
    const lvlMeta = ALL_LEVELS[Math.max(0, Math.min(119, (Number(levelId) || 1) - 1))];
    const world = getWorldForLevel(lvlMeta.id);
    const rng = createRng(lvlMeta.id * 9781 + 137);
    const diff = lvlMeta.diffNorm; // 0.0 (Parkur 1) -> 1.0 (Parkur 120 Cehennem!)

    const platforms = [];
    const stars = [];
    const checkpoints = [];
    const hazards = [];
    const monsters = [];
    let monsterSeq = 1;

    // Başlangıç Platformu (Güvenli)
    let curX = 60;
    let curY = 420;
    let curZ = 0;
    platforms.push({
      index: 0,
      x: curX,
      y: curY,
      z: 0,
      w: 220,
      h: 34,
      d: 170,
      type: "normal",
      shatterable: false,
      isStart: true
    });
    curX += 220;

    // Parkur Uzunluğu: Seviye yükseldikçe 15 platformdan 34 platforma çıkar!
    const stepCount = forceBossOnly ? 4 : Math.round(15 + diff * 19);
    const isHell = world.id === "cehennem";
    const isVolcano = world.id === "yanardag";

    for (let i = 0; i < stepCount; i++) {
      const isCheckpointStep = !forceBossOnly && i > 0 && i % 6 === 0;

      // Zorluğa ve mimariye göre güvenli ama heyecanlı mesafe/boyut
      let baseGap = 86 + diff * 52 + rng() * 24;
      if (world.id === "uzay") baseGap += 18;
      if (isCheckpointStep) baseGap = 92;

      let platW = Math.max(108, Math.round(172 - diff * 52 + (rng() - 0.5) * 28));
      let platD = Math.max(96, Math.round(156 - diff * 46 + (rng() - 0.5) * 24));
      if (isCheckpointStep) {
        platW = 195;
        platD = 165;
      }

      // Yükseklik değişimi
      let dy = (rng() - 0.52) * (65 + diff * 35);
      if (lvlMeta.archetype === "stairs" || lvlMeta.archetype === "sky_spiral") {
        dy = -28 - rng() * 26;
      } else if (lvlMeta.archetype === "canyon") {
        dy = i % 2 === 0 ? -55 : 48;
      }

      // 3D Z Ekseni Zigzag Kayması
      let nextZ = (rng() - 0.5) * (60 + diff * 80);
      if (lvlMeta.archetype === "zigzag") {
        nextZ = (i % 2 === 0 ? 1 : -1) * (48 + diff * 40);
      }
      if (isCheckpointStep) nextZ = 0;
      // Ardışık iki platform arası Z farkını her zaman atlanabilir sınırda tut
      if (Math.abs(nextZ - curZ) > 85) {
        nextZ = curZ + Math.sign(nextZ - curZ) * 80;
      }

      // Platform Tipi Seçimi
      let pType = "normal";
      const roll = rng();
      const shatterChance = world.shatterRatio;

      if (!isCheckpointStep) {
        if ((lvlMeta.archetype === "trampoline" && i % 3 === 1) || roll < 0.13) {
          pType = "bouncy";
          platW = 128;
          dy = 20;
        } else if ((lvlMeta.archetype === "sprint" && i % 3 === 0) || (roll >= 0.13 && roll < 0.22)) {
          pType = "speed";
          platW = Math.max(platW, 155);
        } else if ((lvlMeta.archetype === "pendulum" && i % 2 === 1) || (roll >= 0.22 && roll < 0.38 + diff * 0.1)) {
          pType = "moving";
        } else if (roll < 0.38 + shatterChance * 0.62) {
          pType = "crumble"; // Yanardağ ve Cehennem'de büyük çoğunluk parçalanan platform olur!
        }
      }

      // Önceki platform trambolinse yüksek bir platforma fırlat!
      const prevPlat = platforms[platforms.length - 1];
      if (prevPlat && prevPlat.type === "bouncy") {
        dy = -138 - rng() * 22;
        baseGap = Math.min(baseGap, 122);
      }

      const nextX = Math.round(curX + baseGap);
      const nextY = Math.round(Math.max(135, Math.min(545, curY + dy)));

      const plat = {
        index: platforms.length,
        x: nextX,
        y: nextY,
        z: Math.round(nextZ),
        w: platW,
        h: 28,
        d: platD,
        type: pType,
        // Yanardağ ve Cehennem'de normal platformların bile çoğu meteor çarpınca parçalanabilir!
        shatterable: !isCheckpointStep && (pType === "crumble" || ((isVolcano || isHell) && rng() < world.shatterRatio)),
        crumbleDuration: isHell ? 0.68 : (isVolcano ? 0.85 : 1.12)
      };

      if (pType === "moving") {
        const axes = ["x", "y", "z"];
        plat.moveAxis = axes[Math.floor(rng() * (diff > 0.25 ? 3 : 2))];
        plat.moveRange = Math.round(48 + diff * 42);
        plat.moveSpeed = +(1.5 + diff * 1.35).toFixed(2);
        plat.movePhase = +(rng() * 6.28).toFixed(2);
      }

      platforms.push(plat);

      // Rehber Yıldız Kavisi
      const midX = curX + baseGap * 0.5;
      const peakY = Math.min(curY, nextY) - 52;
      stars.push({
        x: Math.round(midX),
        y: Math.round(peakY),
        z: Math.round((curZ + nextZ) * 0.5),
        big: pType === "bouncy"
      });

      // Platform Üzeri Yıldızlar
      const starCnt = pType === "bouncy" ? 1 : (rng() < 0.65 ? 2 : 1);
      for (let k = 0; k < starCnt; k++) {
        const ratio = starCnt === 1 ? 0.5 : 0.3 + 0.4 * k;
        stars.push({
          x: Math.round(nextX + platW * ratio),
          y: nextY - (pType === "bouncy" ? 125 : 30),
          z: plat.z,
          big: k === 0 && rng() < 0.16
        });
      }

      // Kayıt Noktası Bayrağı
      if (isCheckpointStep) {
        checkpoints.push({
          x: Math.round(nextX + platW * 0.5),
          y: nextY,
          z: plat.z,
          reached: false
        });
      }

      // HER PLATFORMDA MİNİK SALDIRAN CANAVARLAR! (Trambolin ve dar kayıt noktası hariç)
      if (!isCheckpointStep && pType !== "bouncy" && platW >= 108) {
        const monsterCount = (isHell || diff > 0.72) && platW >= 152 && rng() < 0.45 ? 2 : 1;
        for (let m = 0; m < monsterCount; m++) {
          const offsetRatio = monsterCount === 1 ? 0.55 : (m === 0 ? 0.34 : 0.72);
          const mHp = isHell && rng() < 0.5 ? 2 : 1;
          monsters.push({
            id: monsterSeq++,
            platIndex: plat.index,
            relX: platW * offsetRatio,
            relZ: (m === 0 ? 1 : -1) * (rng() * 14),
            x: nextX + platW * offsetRatio,
            y: nextY,
            z: plat.z,
            vx: 0,
            dir: rng() < 0.5 ? -1 : 1,
            facing: -1,
            speed: Math.round(48 + diff * 68 + rng() * 20),
            hp: mHp,
            maxHp: mHp,
            hitFlash: 0,
            dead: false
          });
        }
      }

      // Cehennem ve Zor Bölümlerde Ekstra Sabit Diken/Ateş Tuzakları
      if (!isCheckpointStep && pType === "normal" && platW >= 165 && rng() < (isHell ? 0.55 : diff * 0.35)) {
        hazards.push({
          platIndex: plat.index,
          x: Math.round(nextX + platW * 0.25),
          y: nextY,
          z: plat.z,
          r: 12
        });
      }

      curX = nextX + platW + (pType === "moving" && plat.moveAxis === "x" ? Math.round(plat.moveRange * 0.55) : 0);
      curY = nextY;
      curZ = plat.z;
    }

    // ========================================================================
    // BOSS ARENASI (Her 5. Parkurda VEYA 5 Parkur Sayacı Dolduğunda!)
    // ========================================================================
    let boss = null;
    const hasBoss = forceBossOnly || lvlMeta.isBossLevel;

    if (hasBoss) {
      // Boss Öncesi Kayıt Noktası
      const preX = curX + 85;
      platforms.push({
        index: platforms.length,
        x: preX,
        y: curY,
        z: 0,
        w: 160,
        h: 30,
        d: 160,
        type: "normal",
        shatterable: false
      });
      checkpoints.push({ x: preX + 80, y: curY, z: 0, reached: false });
      curX = preX + 160;

      // Dev Boss Savaş Platformu
      const arenaX = curX + 80;
      const arenaY = curY;
      const arenaW = 520;
      const arenaD = 230;
      const arenaPlatIndex = platforms.length;

      platforms.push({
        index: arenaPlatIndex,
        x: arenaX,
        y: arenaY,
        z: 0,
        w: arenaW,
        h: 38,
        d: arenaD,
        type: "normal",
        shatterable: false,
        isBossArena: true
      });

      // Boss'un kafasına zıplayabilmek için iki yanda süper trambolinler!
      platforms.push({
        index: platforms.length,
        x: arenaX + 36,
        y: arenaY - 12,
        z: -55,
        w: 78,
        h: 18,
        d: 78,
        type: "bouncy",
        shatterable: false
      });
      platforms.push({
        index: platforms.length,
        x: arenaX + arenaW - 114,
        y: arenaY - 12,
        z: 55,
        w: 78,
        h: 18,
        d: 78,
        type: "bouncy",
        shatterable: false
      });

      const bossTier = Math.max(1, Math.ceil(lvlMeta.id / 5));
      const bossHp = Math.round(8 + bossTier * 1.5 + (isHell ? 8 : 0));

      boss = {
        name: world.bossName,
        worldId: world.id,
        color: world.bossColor,
        accentColor: world.bossAccent,
        arenaX: arenaX,
        arenaW: arenaW,
        arenaY: arenaY,
        x: arenaX + arenaW * 0.68,
        y: arenaY,
        z: 0,
        vx: 0,
        vz: 0,
        facing: -1,
        hp: bossHp,
        maxHp: bossHp,
        speed: 95 + diff * 85,
        attackTimer: 1.8,
        jumpTimer: 2.9,
        vy: 0,
        grounded: true,
        hitFlash: 0,
        dead: false
      };

      curX = arenaX + arenaW;
      curY = arenaY;
      curZ = 0;
    }

    // Bitiş (Şampiyonluk Kapısı) Platformu
    const finishX = curX + 90;
    const finishY = curY;
    platforms.push({
      index: platforms.length,
      x: finishX,
      y: finishY,
      z: 0,
      w: 240,
      h: 36,
      d: 185,
      type: "normal",
      shatterable: false,
      isFinish: true
    });

    return {
      level: lvlMeta,
      world: world,
      platforms: platforms,
      stars: stars,
      checkpoints: checkpoints,
      hazards: hazards,
      monsters: monsters,
      boss: boss,
      finishGate: { x: finishX + 125, y: finishY, z: 0 },
      fallLimitY: 770
    };
  }

  /**
   * 7 Dünya İçin Paralaks Arka Plan Çizimi (Cehennem Dahil!)
   */
  function drawMapBackground(ctx, world, w, h, camX, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, world.skyTop);
    grad.addColorStop(0.55, world.skyMid);
    grad.addColorStop(1, world.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (world.id === "yildiz") {
      ctx.save();
      ctx.fillStyle = "#fff3b0";
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.19, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = world.skyTop;
      ctx.beginPath();
      ctx.arc(w * 0.82 - 13, h * 0.19 - 7, 33, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 34; i++) {
        const sx = ((i * 173 - camX * 0.12) % (w + 80) + (w + 80)) % (w + 80) - 40;
        const sy = ((i * 97) % (h * 0.72)) + 20;
        const pulse = 0.5 + 0.5 * Math.sin(time * 3 + i);
        ctx.fillStyle = "rgba(255, 232, 140, " + pulse.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world.id === "doga") {
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(w * 0.85, h * 0.17, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 260 - camX * 0.15 + time * 12) % (w + 200) + (w + 200)) % (w + 200) - 100;
        const cy = 62 + (i % 3) * 42;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.arc(cx + 20, cy - 8, 26, 0, Math.PI * 2);
        ctx.arc(cx + 42, cy, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "rgba(45, 165, 92, 0.42)";
      for (let i = 0; i < 6; i++) {
        const hx = ((i * 280 - camX * 0.22) % (w + 320) + (w + 320)) % (w + 320) - 160;
        ctx.beginPath();
        ctx.arc(hx, h, 175, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    } else if (world.id === "uzay") {
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 151 - camX * 0.08) % (w + 60) + (w + 60)) % (w + 60) - 30;
        const sy = (i * 83) % (h * 0.85);
        ctx.fillStyle = i % 4 === 0 ? "#4cc9f0" : "#ffffff";
        ctx.fillRect(sx, sy, 2.2, 2.2);
      }

      const px = w * 0.76 - ((camX * 0.04) % 120);
      const py = h * 0.23;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.25);
      ctx.strokeStyle = "rgba(76, 201, 240, 0.55)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 72, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#7209b7";
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (world.id === "cennet") {
      const rainbowCols = [
        "rgba(255, 99, 132, 0.26)",
        "rgba(255, 179, 71, 0.26)",
        "rgba(255, 235, 100, 0.26)",
        "rgba(110, 231, 183, 0.26)",
        "rgba(96, 165, 250, 0.26)"
      ];
      for (let r = 0; r < rainbowCols.length; r++) {
        ctx.strokeStyle = rainbowCols[r];
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.92, Math.min(w, h) * 0.65 - r * 13, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    } else if (world.id === "okyanus") {
      for (let i = 0; i < 12; i++) {
        const bx = ((i * 140 - camX * 0.2) % (w + 80) + (w + 80)) % (w + 80) - 40;
        const by = ((h - (time * 35 + i * 67) % h) + h) % h;
        ctx.strokeStyle = "rgba(202, 240, 248, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (world.id === "yanardag" || world.id === "cehennem") {
      const isHell = world.id === "cehennem";
      const vx = w * 0.62 - ((camX * 0.06) % 220);

      // Volkan / Cehennem Kuleleri Silüeti
      ctx.fillStyle = isHell ? "rgba(18, 2, 7, 0.85)" : "rgba(38, 10, 14, 0.75)";
      ctx.beginPath();
      ctx.moveTo(vx - 250, h);
      ctx.lineTo(vx - 52, h * 0.32);
      ctx.lineTo(vx + 52, h * 0.32);
      ctx.lineTo(vx + 250, h);
      ctx.closePath();
      ctx.fill();

      if (isHell) {
        // Cehennem Sivri Kaya Boynuzları
        for (let s = 0; s < 6; s++) {
          const sx = ((s * 220 - camX * 0.14) % (w + 160) + (w + 160)) % (w + 160) - 80;
          ctx.beginPath();
          ctx.moveTo(sx - 35, h);
          ctx.lineTo(sx, h * (0.42 + (s % 3) * 0.1));
          ctx.lineTo(sx + 35, h);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.fillStyle = isHell ? "rgba(255, 0, 60, 0.6)" : "rgba(255, 123, 0, 0.55)";
      ctx.beginPath();
      ctx.ellipse(vx, h * 0.32, 52, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Yükselen Kor Kıvılcımlar
      for (let i = 0; i < 24; i++) {
        const ex = ((i * 125 - camX * 0.22 + Math.sin(time * 2 + i) * 20) % (w + 60) + (w + 60)) % (w + 60) - 30;
        const ey = ((h - (time * 58 + i * 53) % h) + h) % h;
        ctx.fillStyle = isHell ? "rgba(255, 0, 84, 0.75)" : "rgba(255, 162, 0, 0.7)";
        ctx.beginPath();
        ctx.arc(ex, ey, 2.4 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }

      // Kaynayan Lav Denizi
      const lavaGrad = ctx.createLinearGradient(0, h - 32, 0, h);
      lavaGrad.addColorStop(0, isHell ? "rgba(255, 0, 60, 0.85)" : "rgba(255, 115, 0, 0.8)");
      lavaGrad.addColorStop(1, "#ffd166");
      ctx.fillStyle = lavaGrad;
      ctx.fillRect(0, h - 26, w, 26);
    }
  }

  window.WORLDS = WORLDS;
  window.MAPS = WORLDS; // Geriye dönük uyumluluk
  window.ALL_LEVELS = ALL_LEVELS;
  window.getWorldForLevel = getWorldForLevel;
  window.buildLevelCourse = buildLevelCourse;
  window.drawMapBackground = drawMapBackground;
})();
