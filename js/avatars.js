/* ==========================================================================
   Sevimli Animasyonlu Karakterler (Avatarlar) & İsim Etiketi Çizici
   ========================================================================== */

(function () {
  const AVATARS = [
    {
      id: "star_princess",
      name: "Yıldız Prenses",
      desc: "Altın Taçlı",
      bodyColor: "#ff5ca8",
      secondaryColor: "#ffd166",
      skinColor: "#ffe0c8",
      hairColor: "#6d2e91",
      trailColors: ["#ffd166", "#ff85c0", "#ffffff"]
    },
    {
      id: "unicorn",
      name: "Sihirli Unicorn",
      desc: "Gökkuşağı İzli",
      bodyColor: "#b388ff",
      secondaryColor: "#72efdd",
      skinColor: "#fff5ff",
      hairColor: "#ff70a6",
      trailColors: ["#ff70a6", "#ffd166", "#72efdd", "#b388ff"]
    },
    {
      id: "astronaut",
      name: "Cesur Astronot",
      desc: "Uzay Kaşifi",
      bodyColor: "#f1f5ff",
      secondaryColor: "#38b6ff",
      skinColor: "#ffe0c8",
      hairColor: "#2b2d42",
      trailColors: ["#38b6ff", "#90e0ef", "#ffffff"]
    },
    {
      id: "cute_cat",
      name: "Zıpzıp Kedi",
      desc: "Sevimli Pati",
      bodyColor: "#ff9f1c",
      secondaryColor: "#fff3b0",
      skinColor: "#ffb74d",
      hairColor: "#e85d04",
      trailColors: ["#ffbe0b", "#fb5607", "#fff3b0"]
    },
    {
      id: "forest_fairy",
      name: "Doğa Perisi",
      desc: "Işıltılı Kanatlar",
      bodyColor: "#16db93",
      secondaryColor: "#b9fbc0",
      skinColor: "#ffe2cc",
      hairColor: "#8d5524",
      trailColors: ["#16db93", "#b9fbc0", "#ffe066"]
    },
    {
      id: "ninja",
      name: "Rüzgar Ninja",
      desc: "Süper Çevik",
      bodyColor: "#2b2d42",
      secondaryColor: "#ef233c",
      skinColor: "#ffd8be",
      hairColor: "#1a1b26",
      trailColors: ["#ef233c", "#ffb703", "#8d99ae"]
    },
    {
      id: "ocean_hero",
      name: "Okyanus İncisi",
      desc: "Deniz Yıldızı",
      bodyColor: "#00bbf9",
      secondaryColor: "#ff758f",
      skinColor: "#ffe1c6",
      hairColor: "#0077b6",
      trailColors: ["#00f5d4", "#00bbf9", "#caf0f8"]
    },
    {
      id: "super_robot",
      name: "Süper Robot",
      desc: "Neon Enerji",
      bodyColor: "#7209b7",
      secondaryColor: "#4cc9f0",
      skinColor: "#dfe7fd",
      hairColor: "#4361ee",
      trailColors: ["#4cc9f0", "#f72585", "#ffffff"]
    }
  ];

  function getAvatarById(id) {
    for (let i = 0; i < AVATARS.length; i++) {
      if (AVATARS[i].id === id) return AVATARS[i];
    }
    return AVATARS[0];
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawTinyStar(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * Avatar Çizici
   * (x, y) karakterin ayaklarının bastığı alt-orta noktadır!
   */
  function drawAvatar(ctx, avatarOrId, x, y, opts) {
    const av = typeof avatarOrId === "string" ? getAvatarById(avatarOrId) : (avatarOrId || AVATARS[0]);
    const o = opts || {};
    const scale = o.scale || 1;
    const facing = o.facing === -1 ? -1 : 1;
    const time = o.time || 0;
    const isRunning = !!o.isRunning;
    const isGrounded = o.isGrounded !== undefined ? o.isGrounded : true;
    const vy = o.vy || 0;
    const squashX = o.squashX || 1;
    const squashY = o.squashY || 1;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing * squashX, scale * squashY);

    // Nefes alma / koşma zıplaması
    const idleBob = isGrounded && !isRunning ? Math.sin(time * 4.5) * 1.6 : 0;
    const runCycle = isRunning ? time * 15 : 0;
    const runBounce = isGrounded && isRunning ? Math.abs(Math.sin(runCycle)) * -3.5 : 0;
    const offsetY = idleBob + runBounce;

    // Bacak ve kol açıları
    let legSwing = 0;
    let armSwing = 0;
    if (!isGrounded) {
      legSwing = vy < 0 ? 0.45 : -0.25;
      armSwing = vy < 0 ? -0.85 : -0.45;
    } else if (isRunning) {
      legSwing = Math.sin(runCycle) * 0.55;
      armSwing = -Math.sin(runCycle) * 0.55;
    } else {
      armSwing = Math.sin(time * 3) * 0.08;
    }

    // Arka Aksesuarlar (Peri Kanatları, Kedi Kuyruğu, Ninja Kurdelesi, Astronot Çantası, Unicorn Yelesi)
    if (av.id === "forest_fairy") {
      const flap = Math.sin(time * (isGrounded ? 10 : 24)) * 0.22;
      ctx.save();
      ctx.translate(-6, -27 + offsetY);
      ctx.rotate(-0.3 + flap);
      ctx.fillStyle = "rgba(185, 251, 192, 0.82)";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-9, -4, 12, 7, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-7, 5, 9, 5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (av.id === "cute_cat") {
      ctx.save();
      ctx.strokeStyle = av.bodyColor;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      const wag = Math.sin(time * 7) * 5;
      ctx.beginPath();
      ctx.moveTo(-8, -15 + offsetY);
      ctx.quadraticCurveTo(-22, -20 + offsetY + wag, -19, -31 + offsetY + wag * 0.5);
      ctx.stroke();
      ctx.restore();
    } else if (av.id === "ninja") {
      const wave = Math.sin(time * 11) * 4;
      ctx.fillStyle = av.secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-10, -42 + offsetY);
      ctx.quadraticCurveTo(-22, -44 + wave + offsetY, -28, -38 + wave + offsetY);
      ctx.lineTo(-24, -33 + wave + offsetY);
      ctx.closePath();
      ctx.fill();
    } else if (av.id === "astronaut") {
      ctx.fillStyle = "#cfd8ea";
      ctx.strokeStyle = "#6c7a9c";
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, -15, -31 + offsetY, 9, 16, 4);
      ctx.fill();
      ctx.stroke();
    } else if (av.id === "unicorn") {
      const maneColors = ["#ff70a6", "#ffd166", "#72efdd"];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = maneColors[i];
        ctx.beginPath();
        ctx.arc(-12 - (i % 2) * 2, -43 + i * 6 + offsetY, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Arka Kol
    ctx.save();
    ctx.translate(-3, -27 + offsetY);
    ctx.rotate(-armSwing);
    ctx.fillStyle = av.secondaryColor;
    drawRoundedRect(ctx, -3.5, 0, 7, 13, 3.5);
    ctx.fill();
    ctx.restore();

    // Arka Bacak
    ctx.save();
    ctx.translate(-4, -13 + offsetY);
    ctx.rotate(-legSwing);
    ctx.fillStyle = "#3a2466";
    drawRoundedRect(ctx, -4, 0, 8, 13, 4);
    ctx.fill();
    ctx.restore();

    // Gövde / Kıyafet
    ctx.fillStyle = av.bodyColor;
    ctx.strokeStyle = "rgba(25, 12, 55, 0.45)";
    ctx.lineWidth = 1.6;
    if (av.id === "star_princess" || av.id === "forest_fairy" || av.id === "ocean_hero") {
      // Elbise kesimi
      ctx.beginPath();
      ctx.moveTo(-8, -30 + offsetY);
      ctx.lineTo(8, -30 + offsetY);
      ctx.lineTo(13, -11 + offsetY);
      ctx.quadraticCurveTo(0, -8 + offsetY, -13, -11 + offsetY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      drawRoundedRect(ctx, -10, -30 + offsetY, 20, 19, 7);
      ctx.fill();
      ctx.stroke();
    }

    // Gövde Ön Detayı
    if (av.id === "star_princess") {
      drawTinyStar(ctx, 2, -21 + offsetY, 5, 2.4, "#ffd166");
    } else if (av.id === "astronaut" || av.id === "super_robot") {
      ctx.fillStyle = av.secondaryColor;
      drawRoundedRect(ctx, -5, -25 + offsetY, 11, 7, 2.5);
      ctx.fill();
    } else if (av.id === "cute_cat") {
      ctx.fillStyle = av.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(1, -20 + offsetY, 6, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ön Bacak
    ctx.save();
    ctx.translate(4, -13 + offsetY);
    ctx.rotate(legSwing);
    ctx.fillStyle = av.secondaryColor;
    ctx.strokeStyle = "rgba(25, 12, 55, 0.4)";
    ctx.lineWidth = 1.3;
    drawRoundedRect(ctx, -4, 0, 8, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Ön Kol
    ctx.save();
    ctx.translate(4, -27 + offsetY);
    ctx.rotate(armSwing);
    ctx.fillStyle = av.bodyColor;
    ctx.strokeStyle = "rgba(25, 12, 55, 0.4)";
    ctx.lineWidth = 1.3;
    drawRoundedRect(ctx, -3.5, 0, 7, 13, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Baş (Kafa)
    const headY = -42 + offsetY;

    // Uzun arka saç (Prenses & Okyanus)
    if (av.id === "star_princess" || av.id === "ocean_hero") {
      ctx.fillStyle = av.hairColor;
      ctx.beginPath();
      ctx.arc(-5, headY + 3, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Kedi Kulakları
    if (av.id === "cute_cat") {
      ctx.fillStyle = av.bodyColor;
      ctx.beginPath();
      ctx.moveTo(-12, headY - 6);
      ctx.lineTo(-15, headY - 20);
      ctx.lineTo(-3, headY - 13);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(3, headY - 13);
      ctx.lineTo(13, headY - 20);
      ctx.lineTo(12, headY - 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ff8fab";
      ctx.beginPath();
      ctx.moveTo(-11, headY - 8);
      ctx.lineTo(-13, headY - 16);
      ctx.lineTo(-5, headY - 12);
      ctx.closePath();
      ctx.fill();
    }

    // Ana Kafa Şekli
    ctx.fillStyle = av.id === "astronaut" ? "#ffffff" : av.skinColor;
    ctx.strokeStyle = "rgba(25, 12, 55, 0.48)";
    ctx.lineWidth = 1.7;
    if (av.id === "super_robot") {
      drawRoundedRect(ctx, -14, headY - 13, 28, 25, 8);
    } else {
      ctx.beginPath();
      ctx.arc(0, headY, 14, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Özel Başlık / Maske / Saç / Vizör
    if (av.id === "astronaut") {
      // Uzay Kaskı Camı
      const visorGrad = ctx.createLinearGradient(-8, headY - 8, 10, headY + 8);
      visorGrad.addColorStop(0, "#1d3557");
      visorGrad.addColorStop(1, "#00b4d8");
      ctx.fillStyle = visorGrad;
      drawRoundedRect(ctx, -8, headY - 8, 19, 15, 7);
      ctx.fill();

      // Kask Cam Parlaması
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.ellipse(-2, headY - 4, 3.5, 1.8, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (av.id === "ninja") {
      // Ninja Maskesi (Sadece göz kısmı açık)
      ctx.fillStyle = av.bodyColor;
      ctx.beginPath();
      ctx.arc(0, headY, 14.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = av.skinColor;
      drawRoundedRect(ctx, -7, headY - 5, 18, 8, 4);
      ctx.fill();

      // Kırmızı Alın Bandı
      ctx.fillStyle = av.secondaryColor;
      ctx.fillRect(-13.5, headY - 8, 27, 4);
    } else if (av.id === "super_robot") {
      // Dijital Ekran Yüzü
      ctx.fillStyle = "#191233";
      drawRoundedRect(ctx, -10, headY - 8, 22, 15, 5);
      ctx.fill();
      // Robot Anteni
      ctx.strokeStyle = "#4cc9f0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, headY - 13);
      ctx.lineTo(0, headY - 21);
      ctx.stroke();
      ctx.fillStyle = "#f72585";
      ctx.beginPath();
      ctx.arc(0, headY - 22, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Saç Kakülü (Prenses, Peri, Okyanus)
      if (av.id !== "cute_cat" && av.id !== "unicorn") {
        ctx.fillStyle = av.hairColor;
        ctx.beginPath();
        ctx.arc(-1, headY - 3, 13.8, Math.PI * 0.98, Math.PI * 2.02);
        ctx.fill();
      }
    }

    // Gözler ve İfade (Astronot hariç görünür)
    if (av.id !== "astronaut") {
      const isBlinking = Math.sin(time * 1.9) > 0.96;
      const eyeColor = av.id === "super_robot" ? "#4cc9f0" : "#221242";

      if (isBlinking) {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-3, headY - 1);
        ctx.lineTo(1, headY - 1);
        ctx.moveTo(6, headY - 1);
        ctx.lineTo(10, headY - 1);
        ctx.stroke();
      } else {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.arc(-1, headY - 1, 2.3, 0, Math.PI * 2);
        ctx.arc(8, headY - 1, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Göz ışıltısı
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-0.3, headY - 1.8, 0.9, 0, Math.PI * 2);
        ctx.arc(8.7, headY - 1.8, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pembe yanaklar & gülümseme (Ninja ve Robot hariç)
      if (av.id !== "ninja" && av.id !== "super_robot") {
        ctx.fillStyle = "rgba(255, 105, 155, 0.45)";
        ctx.beginPath();
        ctx.ellipse(-4.5, headY + 3, 2.6, 1.6, 0, 0, Math.PI * 2);
        ctx.ellipse(10.5, headY + 3, 2.6, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#5c2a4a";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(3.8, headY + 3, 3, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }

      // Kedi Bıyıkları
      if (av.id === "cute_cat") {
        ctx.strokeStyle = "rgba(90, 45, 12, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-7, headY + 2);
        ctx.lineTo(-14, headY + 1);
        ctx.moveTo(-7, headY + 4.5);
        ctx.lineTo(-14, headY + 5.5);
        ctx.stroke();
      }
    }

    // Üst Taçlar / Boynuz / Çiçek Tacı
    if (av.id === "star_princess") {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-8, headY - 12);
      ctx.lineTo(-9, headY - 21);
      ctx.lineTo(-3, headY - 16);
      ctx.lineTo(1, headY - 24);
      ctx.lineTo(5, headY - 16);
      ctx.lineTo(10, headY - 21);
      ctx.lineTo(9, headY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (av.id === "unicorn") {
      // Altın Sihirli Boynuz
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#e09f3e";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, headY - 12);
      ctx.lineTo(7, headY - 28);
      ctx.lineTo(8, headY - 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (av.id === "forest_fairy") {
      // Çiçek Tacı
      const flowerCols = ["#ff70a6", "#ffd166", "#70d6ff"];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = flowerCols[i];
        ctx.beginPath();
        ctx.arc(-6 + i * 6, headY - 12, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (av.id === "ocean_hero") {
      // İnci Tacı
      ctx.fillStyle = "#caf0f8";
      ctx.beginPath();
      ctx.arc(-5, headY - 13, 3, 0, Math.PI * 2);
      ctx.arc(1, headY - 15, 4.2, 0, Math.PI * 2);
      ctx.arc(7, headY - 13, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Karakterin Başının Üstündeki Oyuncu İsmi Etiketi
   */
  function drawNameTag(ctx, x, y, name, accentColor) {
    const label = (name || "Oyuncu").trim() || "Oyuncu";
    ctx.save();
    ctx.font = "800 13px 'Trebuchet MS', 'Segoe UI', sans-serif";
    const textW = ctx.measureText(label).width;
    const padX = 10;
    const boxW = textW + padX * 2;
    const boxH = 23;
    const bx = x - boxW / 2;
    const by = y - boxH;

    ctx.fillStyle = "rgba(22, 11, 52, 0.76)";
    ctx.strokeStyle = accentColor || "#ffd166";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, bx, by, boxW, boxH, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, by + boxH / 2 + 0.5);
    ctx.restore();
  }

  window.AVATARS = AVATARS;
  window.getAvatarById = getAvatarById;
  window.drawAvatar = drawAvatar;
  window.drawNameTag = drawNameTag;
})();
