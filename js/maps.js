/* ==========================================================================
   6 Özel Parkur Haritası:
   1. Yıldız Parkuru
   2. Doğa Parkuru
   3. Uzay Parkuru
   4. Cennet Parkuru
   5. Okyanus Parkuru
   6. Yanardağ Parkuru
   ========================================================================== */

(function () {
  /**
   * Adım dizisinden (segmentlerden) tam bir parkur haritası üreten yardımcı:
   * Her adım önceki platformun sağ ucundan güvenli mesafede oluşturulur;
   * böylece hiçbir atlayış imkansız olmaz ve yıldız kavisleri otomatik dizilir.
   */
  function buildCourse(steps) {
    const platforms = [];
    const stars = [];
    const checkpoints = [];
    const hazards = [];

    // Başlangıç Platformu
    let curX = 60;
    let curY = 420;
    platforms.push({
      x: curX,
      y: curY,
      w: 230,
      h: 34,
      type: "normal",
      isStart: true
    });
    curX += 230;

    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const gap = s.gap !== undefined ? s.gap : 105;
      const dy = s.dy !== undefined ? s.dy : 0;
      const w = s.w || 150;
      const h = s.h || 28;
      const nextX = curX + gap;
      const nextY = Math.max(150, Math.min(540, curY + dy));

      const plat = {
        x: nextX,
        y: nextY,
        w: w,
        h: h,
        type: s.type || "normal"
      };

      if (s.type === "moving") {
        plat.moveAxis = s.axis || "x";
        plat.moveRange = s.range || 70;
        plat.moveSpeed = s.speed || 1.7;
        plat.movePhase = i * 0.9;
      }

      platforms.push(plat);

      // Boşluk Üzerine Rehber Yıldız Kavisi
      if (s.arcStars !== false) {
        const midX = curX + gap / 2;
        const peakY = Math.min(curY, nextY) - (gap > 125 ? 62 : 48);
        stars.push({ x: midX, y: peakY, big: !!s.bigArc });
      }

      // Platform Üzeri Yıldızlar
      if (s.stars) {
        const count = s.stars;
        for (let k = 0; k < count; k++) {
          const ratio = count === 1 ? 0.5 : 0.25 + (0.5 * k) / (count - 1);
          stars.push({
            x: nextX + w * ratio,
            y: nextY - 30,
            big: false
          });
        }
      }

      // Büyük Özel Yıldız
      if (s.bigStar) {
        stars.push({
          x: nextX + w * 0.5,
          y: nextY - (s.type === "bouncy" ? 135 : 58),
          big: true
        });
      }

      // Kayıt Bayrağı (Checkpoint)
      if (s.checkpoint) {
        checkpoints.push({
          x: nextX + w * 0.5,
          y: nextY,
          reached: false
        });
      }

      // Küçük Engel (Sadece geniş platformların ortasında, üzerinden kolayca atlanır)
      if (s.hazard && w >= 165) {
        hazards.push({
          x: nextX + w * 0.52,
          y: nextY,
          r: 13
        });
      }

      // Hareketli X platformlarından sonra bir sonraki platform ekstra pay bırakır
      curX = nextX + w + (s.type === "moving" && (s.axis || "x") === "x" ? (s.range || 70) * 0.55 : 0);
      curY = nextY;
    }

    // Bitiş (Şampiyonluk Kapısı) Platformu
    const finishX = curX + 95;
    const finishY = curY;
    platforms.push({
      x: finishX,
      y: finishY,
      w: 250,
      h: 36,
      type: "normal",
      isFinish: true
    });

    const finishGate = {
      x: finishX + 135,
      y: finishY
    };

    return {
      platforms: platforms,
      stars: stars,
      checkpoints: checkpoints,
      hazards: hazards,
      finishGate: finishGate,
      fallLimitY: 740
    };
  }

  const MAPS = [
    // ========================================================================
    // 1. YILDIZ PARKURU
    // ========================================================================
    {
      id: "yildiz",
      order: 1,
      title: "1. Yıldız Parkuru",
      shortDesc: "Parlayan takımyıldızlar ve yıldız trambolinleri!",
      emoji: "⭐",
      cardGradient: "linear-gradient(135deg, #27156b 0%, #5b2bc4 55%, #f59e0b 140%)",
      gravityScale: 0.96,
      skyTop: "#120938",
      skyMid: "#2c1770",
      skyBottom: "#512da8",
      theme: {
        platTop: "#ffd166",
        platBody: "#482896",
        platBorder: "#fff3b0",
        bounceColor: "#ffbe0b",
        movingColor: "#7b2cbf",
        crumbleColor: "#9d4edd",
        speedColor: "#00f5d4",
        hazardColor: "#ff4d6d",
        particleColor: "#ffe066"
      },
      build: function () {
        return buildCourse([
          { gap: 85, dy: -20, w: 155, stars: 2 },
          { gap: 95, dy: -30, w: 145, stars: 2 },
          { gap: 95, dy: 15, w: 130, type: "bouncy", bigStar: true },
          { gap: 115, dy: -135, w: 175, stars: 3 },
          { gap: 100, dy: 25, w: 185, checkpoint: true },
          { gap: 95, dy: -15, w: 135, type: "moving", axis: "x", range: 55, speed: 1.5, stars: 1 },
          { gap: 95, dy: -25, w: 155, type: "speed", stars: 2 },
          { gap: 125, dy: 10, w: 150, stars: 2 },
          { gap: 95, dy: 20, w: 125, type: "bouncy", bigStar: true },
          { gap: 115, dy: -140, w: 185, checkpoint: true },
          { gap: 100, dy: 30, w: 140, stars: 2 },
          { gap: 105, dy: -35, w: 135, type: "moving", axis: "y", range: 50, speed: 1.7, stars: 1 },
          { gap: 105, dy: -20, w: 160, stars: 2 },
          { gap: 100, dy: -30, w: 145, bigStar: true },
          { gap: 95, dy: 25, w: 165, stars: 3 }
        ]);
      }
    },

    // ========================================================================
    // 2. DOĞA PARKURU
    // ========================================================================
    {
      id: "doga",
      order: 2,
      title: "2. Doğa Parkuru",
      shortDesc: "Yemyeşil ağaçlar, zıpzıp mantarlar ve çiçekli köprüler!",
      emoji: "🌿",
      cardGradient: "linear-gradient(135deg, #136f49 0%, #2dc653 65%, #70e000 120%)",
      gravityScale: 1.0,
      skyTop: "#38b6ff",
      skyMid: "#7bdff2",
      skyBottom: "#c7f9cc",
      theme: {
        platTop: "#38b000",
        platBody: "#8d5524",
        platBorder: "#b9fbc0",
        bounceColor: "#ef233c",
        movingColor: "#a47148",
        crumbleColor: "#9ef01a",
        speedColor: "#ffd166",
        hazardColor: "#7209b7",
        particleColor: "#b9fbc0"
      },
      build: function () {
        return buildCourse([
          { gap: 95, dy: -25, w: 160, stars: 2 },
          { gap: 100, dy: -30, w: 140, stars: 2 },
          { gap: 95, dy: 30, w: 120, type: "bouncy", bigStar: true },
          { gap: 115, dy: -145, w: 170, stars: 2 },
          { gap: 105, dy: 35, w: 150, stars: 1 },
          { gap: 95, dy: 0, w: 185, checkpoint: true },
          { gap: 100, dy: -20, w: 135, type: "moving", axis: "x", range: 65, speed: 1.7, stars: 1 },
          { gap: 100, dy: -35, w: 140, stars: 2 },
          { gap: 105, dy: 25, w: 120, type: "bouncy", bigStar: true },
          { gap: 120, dy: -150, w: 175, stars: 3 },
          { gap: 105, dy: 40, w: 185, checkpoint: true },
          { gap: 100, dy: -15, w: 165, type: "speed", stars: 2 },
          { gap: 130, dy: -10, w: 145, stars: 2 },
          { gap: 100, dy: -30, w: 135, type: "moving", axis: "y", range: 55, speed: 1.9, bigStar: true },
          { gap: 105, dy: -15, w: 165, stars: 2 },
          { gap: 95, dy: 20, w: 155, stars: 2 }
        ]);
      }
    },

    // ========================================================================
    // 3. UZAY PARKURU
    // ========================================================================
    {
      id: "uzay",
      order: 3,
      title: "3. Uzay Parkuru",
      shortDesc: "Düşük yerçekimi, uçan UFO'lar ve halkalı gezegenler!",
      emoji: "🚀",
      cardGradient: "linear-gradient(135deg, #0b132b 0%, #1d4ed8 55%, #9333ea 115%)",
      gravityScale: 0.82,
      skyTop: "#050816",
      skyMid: "#111936",
      skyBottom: "#241754",
      theme: {
        platTop: "#4cc9f0",
        platBody: "#2b2d42",
        platBorder: "#90e0ef",
        bounceColor: "#f72585",
        movingColor: "#4361ee",
        crumbleColor: "#7209b7",
        speedColor: "#00f5d4",
        hazardColor: "#ff2a5f",
        particleColor: "#4cc9f0"
      },
      build: function () {
        return buildCourse([
          { gap: 115, dy: -30, w: 155, stars: 2 },
          { gap: 125, dy: -40, w: 140, stars: 2 },
          { gap: 110, dy: 15, w: 130, type: "moving", axis: "x", range: 70, speed: 1.8, stars: 1 },
          { gap: 120, dy: -35, w: 185, hazard: true, stars: 2 },
          { gap: 110, dy: 20, w: 185, checkpoint: true },
          { gap: 115, dy: 15, w: 120, type: "bouncy", bigStar: true },
          { gap: 135, dy: -165, w: 165, stars: 3 },
          { gap: 125, dy: 35, w: 135, type: "moving", axis: "y", range: 65, speed: 1.9, stars: 1 },
          { gap: 120, dy: -25, w: 165, type: "speed", stars: 2 },
          { gap: 145, dy: -15, w: 185, checkpoint: true },
          { gap: 120, dy: -35, w: 180, hazard: true, stars: 2 },
          { gap: 115, dy: 25, w: 125, type: "bouncy", bigStar: true },
          { gap: 135, dy: -160, w: 160, stars: 2 },
          { gap: 120, dy: 30, w: 135, type: "moving", axis: "x", range: 75, speed: 2.0, bigStar: true },
          { gap: 120, dy: -20, w: 165, stars: 3 }
        ]);
      }
    },

    // ========================================================================
    // 4. CENNET PARKURU
    // ========================================================================
    {
      id: "cennet",
      order: 4,
      title: "4. Cennet Parkuru",
      shortDesc: "Pamuk bulutlar, gökkuşağı köprüleri ve altın kanatlar!",
      emoji: "🌈",
      cardGradient: "linear-gradient(135deg, #38bdf8 0%, #a855f7 52%, #ec4899 105%)",
      gravityScale: 0.93,
      skyTop: "#60a5fa",
      skyMid: "#c4b5fd",
      skyBottom: "#fbcfe8",
      theme: {
        platTop: "#ffffff",
        platBody: "#f9a8d4",
        platBorder: "#fde047",
        bounceColor: "#fbbf24",
        movingColor: "#c084fc",
        crumbleColor: "#bae6fd",
        speedColor: "#ff70a6",
        hazardColor: "#fb7185",
        particleColor: "#fffbeb"
      },
      build: function () {
        return buildCourse([
          { gap: 100, dy: -25, w: 155, stars: 2 },
          { gap: 105, dy: -30, w: 140, type: "crumble", stars: 1 },
          { gap: 100, dy: -20, w: 155, stars: 2 },
          { gap: 95, dy: 20, w: 125, type: "bouncy", bigStar: true },
          { gap: 120, dy: -150, w: 185, checkpoint: true },
          { gap: 105, dy: 25, w: 165, type: "speed", stars: 2 },
          { gap: 135, dy: -10, w: 140, type: "crumble", stars: 1 },
          { gap: 105, dy: -25, w: 145, type: "moving", axis: "x", range: 65, speed: 1.8, stars: 2 },
          { gap: 105, dy: 20, w: 120, type: "bouncy", bigStar: true },
          { gap: 120, dy: -145, w: 185, checkpoint: true },
          { gap: 105, dy: 30, w: 135, type: "crumble", stars: 1 },
          { gap: 105, dy: -15, w: 135, type: "crumble", stars: 1 },
          { gap: 105, dy: -30, w: 145, type: "moving", axis: "y", range: 60, speed: 2.0, bigStar: true },
          { gap: 110, dy: -15, w: 170, type: "speed", stars: 3 },
          { gap: 130, dy: 10, w: 160, stars: 2 }
        ]);
      }
    },

    // ========================================================================
    // 5. OKYANUS PARKURU
    // ========================================================================
    {
      id: "okyanus",
      order: 5,
      title: "5. Okyanus Parkuru",
      shortDesc: "Mercan kayalıkları, zıplayan denizanaları ve inciler!",
      emoji: "🌊",
      cardGradient: "linear-gradient(135deg, #023e8a 0%, #0096c7 55%, #00f5d4 115%)",
      gravityScale: 0.9,
      skyTop: "#005f99",
      skyMid: "#0096c7",
      skyBottom: "#023e8a",
      theme: {
        platTop: "#ff758f",
        platBody: "#e9c46a",
        platBorder: "#90e0ef",
        bounceColor: "#ff4d94",
        movingColor: "#00bbf9",
        crumbleColor: "#48cae4",
        speedColor: "#00f5d4",
        hazardColor: "#7209b7",
        particleColor: "#caf0f8"
      },
      build: function () {
        return buildCourse([
          { gap: 105, dy: -25, w: 155, stars: 2 },
          { gap: 105, dy: -30, w: 180, hazard: true, stars: 2 },
          { gap: 100, dy: 20, w: 120, type: "bouncy", bigStar: true },
          { gap: 125, dy: -150, w: 160, stars: 2 },
          { gap: 105, dy: 30, w: 135, type: "moving", axis: "y", range: 55, speed: 1.9, stars: 1 },
          { gap: 105, dy: -10, w: 185, checkpoint: true },
          { gap: 110, dy: -25, w: 140, type: "crumble", stars: 1 },
          { gap: 105, dy: -20, w: 185, hazard: true, stars: 2 },
          { gap: 100, dy: 25, w: 120, type: "bouncy", bigStar: true },
          { gap: 125, dy: -155, w: 185, checkpoint: true },
          { gap: 110, dy: 35, w: 135, type: "moving", axis: "x", range: 75, speed: 2.0, stars: 2 },
          { gap: 110, dy: -20, w: 165, type: "speed", stars: 2 },
          { gap: 135, dy: -10, w: 140, type: "crumble", stars: 1 },
          { gap: 110, dy: -30, w: 180, hazard: true, bigStar: true },
          { gap: 110, dy: 15, w: 165, stars: 3 }
        ]);
      }
    },

    // ========================================================================
    // 6. YANARDAĞ PARKURU
    // ========================================================================
    {
      id: "yanardag",
      order: 6,
      title: "6. Yanardağ Parkuru",
      shortDesc: "Lav gayzerleri, volkanik kayalar ve büyük şampiyonluk kupası!",
      emoji: "🌋",
      cardGradient: "linear-gradient(135deg, #450a0a 0%, #dc2626 55%, #f97316 105%)",
      gravityScale: 1.0,
      skyTop: "#1f0808",
      skyMid: "#5c1111",
      skyBottom: "#b91c1c",
      theme: {
        platTop: "#ff7b00",
        platBody: "#2b2129",
        platBorder: "#ffd166",
        bounceColor: "#ff4800",
        movingColor: "#6a1b1a",
        crumbleColor: "#9a3412",
        speedColor: "#ffbe0b",
        hazardColor: "#ff0054",
        particleColor: "#ff9e00"
      },
      build: function () {
        return buildCourse([
          { gap: 100, dy: -25, w: 155, stars: 2 },
          { gap: 105, dy: -30, w: 180, hazard: true, stars: 2 },
          { gap: 105, dy: -20, w: 135, type: "crumble", stars: 1 },
          { gap: 100, dy: 25, w: 120, type: "bouncy", bigStar: true },
          { gap: 120, dy: -150, w: 185, checkpoint: true },
          { gap: 105, dy: 25, w: 135, type: "moving", axis: "x", range: 75, speed: 2.1, stars: 2 },
          { gap: 105, dy: -25, w: 135, type: "crumble", stars: 1 },
          { gap: 105, dy: -20, w: 185, hazard: true, stars: 2 },
          { gap: 100, dy: 20, w: 120, type: "bouncy", bigStar: true },
          { gap: 120, dy: -145, w: 185, checkpoint: true },
          { gap: 105, dy: 30, w: 165, type: "speed", stars: 2 },
          { gap: 135, dy: -15, w: 135, type: "crumble", stars: 1 },
          { gap: 105, dy: -25, w: 135, type: "moving", axis: "y", range: 65, speed: 2.1, stars: 1 },
          { gap: 110, dy: -25, w: 185, hazard: true, bigStar: true },
          { gap: 105, dy: -20, w: 135, type: "crumble", stars: 1 },
          { gap: 105, dy: 15, w: 165, stars: 3 }
        ]);
      }
    }
  ];

  /**
   * Haritaya Özgü Çok Katmanlı Paralaks Arka Plan Çizimi
   */
  function drawMapBackground(ctx, map, w, h, camX, time) {
    // Gökyüzü Gradyanı
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, map.skyTop);
    grad.addColorStop(0.55, map.skyMid);
    grad.addColorStop(1, map.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (map.id === "yildiz") {
      // Hilal Ay
      ctx.save();
      ctx.fillStyle = "#fff3b0";
      ctx.shadowColor = "#ffd166";
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.2, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = map.skyTop;
      ctx.beginPath();
      ctx.arc(w * 0.82 - 14, h * 0.2 - 8, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Parlayan Takımyıldızlar
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 173 - camX * 0.12) % (w + 80) + (w + 80)) % (w + 80) - 40;
        const sy = ((i * 97) % (h * 0.72)) + 24;
        const pulse = 0.55 + 0.45 * Math.sin(time * 3 + i);
        ctx.fillStyle = "rgba(255, 232, 140, " + pulse.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (map.id === "doga") {
      // Güneş
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(w * 0.85, h * 0.18, 44, 0, Math.PI * 2);
      ctx.fill();

      // Bulutlar
      ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 260 - camX * 0.15 + time * 12) % (w + 200) + (w + 200)) % (w + 200) - 100;
        const cy = 65 + (i % 3) * 45;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
        ctx.arc(cx + 46, cy, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Uzak Yeşil Tepeler ve Çam Ağaçları
      ctx.fillStyle = "rgba(45, 165, 92, 0.45)";
      for (let i = 0; i < 7; i++) {
        const hx = ((i * 280 - camX * 0.22) % (w + 320) + (w + 320)) % (w + 320) - 160;
        ctx.beginPath();
        ctx.arc(hx, h, 185, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    } else if (map.id === "uzay") {
      // Uzak Yıldızlar
      for (let i = 0; i < 45; i++) {
        const sx = ((i * 151 - camX * 0.08) % (w + 60) + (w + 60)) % (w + 60) - 30;
        const sy = (i * 83) % (h * 0.85);
        ctx.fillStyle = i % 4 === 0 ? "#4cc9f0" : "#ffffff";
        ctx.fillRect(sx, sy, 2.2, 2.2);
      }

      // Halkalı Gezegen (Satürn)
      const px = w * 0.76 - ((camX * 0.05) % 120);
      const py = h * 0.25;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.25);
      ctx.strokeStyle = "rgba(76, 201, 240, 0.55)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 78, 20, 0, 0, Math.PI * 2);
      ctx.stroke();

      const pGrad = ctx.createLinearGradient(-35, -35, 35, 35);
      pGrad.addColorStop(0, "#f72585");
      pGrad.addColorStop(1, "#4361ee");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (map.id === "cennet") {
      // Büyük Gökkuşağı Kemeri
      const rainbowCols = [
        "rgba(255, 99, 132, 0.28)",
        "rgba(255, 179, 71, 0.28)",
        "rgba(255, 235, 100, 0.28)",
        "rgba(110, 231, 183, 0.28)",
        "rgba(96, 165, 250, 0.28)",
        "rgba(192, 132, 252, 0.28)"
      ];
      for (let r = 0; r < rainbowCols.length; r++) {
        ctx.strokeStyle = rainbowCols[r];
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.92, Math.min(w, h) * 0.68 - r * 14, Math.PI, Math.PI * 2);
        ctx.stroke();
      }

      // Yumuşak Pembe-Beyaz Bulut Kümeleri
      ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
      for (let i = 0; i < 7; i++) {
        const cx = ((i * 230 - camX * 0.16) % (w + 220) + (w + 220)) % (w + 220) - 110;
        const cy = h * 0.78 + (i % 2) * 26;
        ctx.beginPath();
        ctx.arc(cx, cy, 48, 0, Math.PI * 2);
        ctx.arc(cx + 42, cy - 12, 56, 0, Math.PI * 2);
        ctx.arc(cx + 84, cy, 46, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (map.id === "okyanus") {
      // Su Yüzeyi Işık Hüzmeleri
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const rx = ((i * 260 - camX * 0.1) % (w + 240) + (w + 240)) % (w + 240) - 120;
        ctx.fillStyle = "rgba(144, 224, 239, 0.11)";
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 70, 0);
        ctx.lineTo(rx + 150, h);
        ctx.lineTo(rx - 20, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Yüzen Arka Plan Balıkları ve Kabarcıklar
      for (let i = 0; i < 14; i++) {
        const bx = ((i * 140 - camX * 0.2) % (w + 80) + (w + 80)) % (w + 80) - 40;
        const by = ((h - (time * 35 + i * 67) % h) + h) % h;
        ctx.strokeStyle = "rgba(202, 240, 248, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let f = 0; f < 5; f++) {
        const fx = ((f * 290 + time * 32 - camX * 0.18) % (w + 120) + (w + 120)) % (w + 120) - 60;
        const fy = 110 + f * 75 + Math.sin(time * 2 + f) * 12;
        ctx.fillStyle = f % 2 === 0 ? "rgba(255, 183, 3, 0.5)" : "rgba(255, 117, 143, 0.5)";
        ctx.beginPath();
        ctx.ellipse(fx, fy, 16, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - 15, fy);
        ctx.lineTo(fx - 25, fy - 7);
        ctx.lineTo(fx - 25, fy + 7);
        ctx.closePath();
        ctx.fill();
      }
    } else if (map.id === "yanardag") {
      // Arka Plan Dev Yanardağ Silüeti
      const vx = w * 0.65 - ((camX * 0.08) % 220);
      ctx.fillStyle = "rgba(38, 10, 14, 0.72)";
      ctx.beginPath();
      ctx.moveTo(vx - 260, h);
      ctx.lineTo(vx - 55, h * 0.34);
      ctx.lineTo(vx + 55, h * 0.34);
      ctx.lineTo(vx + 260, h);
      ctx.closePath();
      ctx.fill();

      // Krater Parlaması
      ctx.fillStyle = "rgba(255, 123, 0, 0.55)";
      ctx.beginPath();
      ctx.ellipse(vx, h * 0.34, 54, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Yükselen Kor Kıvılcımlar
      for (let i = 0; i < 22; i++) {
        const ex = ((i * 130 - camX * 0.22 + Math.sin(time + i) * 20) % (w + 60) + (w + 60)) % (w + 60) - 30;
        const ey = ((h - (time * 48 + i * 53) % h) + h) % h;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255, 183, 3, 0.65)" : "rgba(255, 72, 0, 0.65)";
        ctx.beginPath();
        ctx.arc(ex, ey, 2.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }

      // En Altta Parlayan Lav Denizi Şeridi
      const lavaGrad = ctx.createLinearGradient(0, h - 34, 0, h);
      lavaGrad.addColorStop(0, "rgba(255, 123, 0, 0.75)");
      lavaGrad.addColorStop(1, "rgba(255, 209, 102, 0.95)");
      ctx.fillStyle = lavaGrad;
      ctx.fillRect(0, h - 26, w, 26);
    }
  }

  window.MAPS = MAPS;
  window.drawMapBackground = drawMapBackground;
})();
