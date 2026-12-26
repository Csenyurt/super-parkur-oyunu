/* ==========================================================================
   3 Boyutlu (3D) Perspektif Parkur Çizim Motoru (Roblox Obby Kamera Açısı)
   Hiçbir harici kütüphane gerektirmez - %100 çevrimdışı ve tablet dostu 60 FPS!
   ========================================================================== */

(function () {
  const cam3D = {
    x: -160,
    y: 260,
    z: 0,
    pitch: 0.25,
    cosP: Math.cos(0.25),
    sinP: Math.sin(0.25),
    focal: 460,
    centerX: 480,
    centerY: 235
  };

  function updateCamera3D(player, viewW, viewH, dt, shakeX, shakeY) {
    const targetX = player.x - 235;
    const targetY = player.y - 152;
    const targetZ = player.z * 0.76;

    const k = dt ? Math.min(1, dt * 9) : 1;
    cam3D.x += (targetX - cam3D.x) * k;
    cam3D.y += (targetY - cam3D.y) * k;
    cam3D.z += (targetZ - cam3D.z) * k;

    cam3D.focal = viewH * 0.88;
    cam3D.centerX = viewW * 0.5 + (shakeX || 0);
    cam3D.centerY = viewH * 0.44 + (shakeY || 0);
  }

  // Dünya (wx, wy, wz) -> Kamera Uzayı (u: sağ, v: aşağı, depth: ileri)
  function toCamSpace(wx, wy, wz) {
    const dx = wx - cam3D.x;
    const dy = wy - cam3D.y;
    const dz = wz - cam3D.z;
    return {
      u: dz,
      v: dy * cam3D.cosP - dx * cam3D.sinP,
      d: dx * cam3D.cosP + dy * cam3D.sinP
    };
  }

  function projectCamPt(cp) {
    const inv = cam3D.focal / cp.d;
    return {
      sx: cam3D.centerX + cp.u * inv,
      sy: cam3D.centerY + cp.v * inv,
      scale: inv,
      d: cp.d
    };
  }

  function projectWorld(wx, wy, wz) {
    const cp = toCamSpace(wx, wy, wz);
    if (cp.d < 16) return null;
    return projectCamPt(cp);
  }

  // Yakın düzlem (d = 18) kırpıcısı: Uzun 3D platformlar kameranın altına girerken bozulmaz!
  function clipAndProjectQuad(ptsWorld) {
    const nearD = 18;
    const camPts = [];
    for (let i = 0; i < ptsWorld.length; i++) {
      const p = ptsWorld[i];
      camPts.push(toCamSpace(p[0], p[1], p[2]));
    }

    const clipped = [];
    for (let i = 0; i < camPts.length; i++) {
      const cur = camPts[i];
      const nxt = camPts[(i + 1) % camPts.length];
      const curIn = cur.d >= nearD;
      const nxtIn = nxt.d >= nearD;

      if (curIn) clipped.push(cur);
      if (curIn !== nxtIn) {
        const t = (nearD - cur.d) / (nxt.d - cur.d);
        clipped.push({
          u: cur.u + (nxt.u - cur.u) * t,
          v: cur.v + (nxt.v - cur.v) * t,
          d: nearD
        });
      }
    }

    if (clipped.length < 3) return null;
    const screenPts = [];
    for (let i = 0; i < clipped.length; i++) {
      screenPts.push(projectCamPt(clipped[i]));
    }
    return screenPts;
  }

  function fillProjectedPoly(ctx, screenPts, fillStyle, strokeStyle, lineWidth) {
    if (!screenPts || screenPts.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(screenPts[0].sx, screenPts[0].sy);
    for (let i = 1; i < screenPts.length; i++) {
      ctx.lineTo(screenPts[i].sx, screenPts[i].sy);
    }
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth || 1.4;
      ctx.stroke();
    }
  }

  function draw3DBox(ctx, x1, y1, z1, x2, y2, z2, colors) {
    // 5 görünür yüz: Alt-arka hariç Sol, Sağ, Ön(kameraya bakan x1), Üst
    // Kameraya bakan yan yüzleri sırala
    const midZ = (z1 + z2) * 0.5;
    if (midZ < cam3D.z) {
      // Sağ yüz (+z2) kameraya dönük
      const rightQuad = clipAndProjectQuad([
        [x1, y1, z2],
        [x2, y1, z2],
        [x2, y2, z2],
        [x1, y2, z2]
      ]);
      fillProjectedPoly(ctx, rightQuad, colors.side, colors.border, 1.1);
    } else {
      // Sol yüz (z1) kameraya dönük
      const leftQuad = clipAndProjectQuad([
        [x1, y1, z1],
        [x2, y1, z1],
        [x2, y2, z1],
        [x1, y2, z1]
      ]);
      fillProjectedPoly(ctx, leftQuad, colors.side, colors.border, 1.1);
    }

    // Kameraya bakan Ön Yüz (x1)
    if (x1 > cam3D.x - 10) {
      const frontQuad = clipAndProjectQuad([
        [x1, y1, z1],
        [x1, y1, z2],
        [x1, y2, z2],
        [x1, y2, z1]
      ]);
      fillProjectedPoly(ctx, frontQuad, colors.front, colors.border, 1.2);
    }

    // Üst Yüz (y1)
    const topQuad = clipAndProjectQuad([
      [x1, y1, z1],
      [x2, y1, z1],
      [x2, y1, z2],
      [x1, y1, z2]
    ]);
    fillProjectedPoly(ctx, topQuad, colors.top, colors.border, 1.6);
    return topQuad;
  }

  function findShadowY(course, x, y, z) {
    let bestY = null;
    for (let i = 0; i < course.platforms.length; i++) {
      const p = course.platforms[i];
      if (p.type === "crumble" && p.crumbleState === "gone") continue;
      const halfD = (p.d || 150) * 0.52;
      const pz = p.curZ || 0;
      if (x >= p.curX - 8 && x <= p.curX + p.w + 8 && z >= pz - halfD && z <= pz + halfD) {
        if (p.curY >= y - 6 && (bestY === null || p.curY < bestY)) {
          bestY = p.curY;
        }
      }
    }
    return bestY;
  }

  function drawShadow3D(ctx, x, shadowY, z, radius) {
    if (shadowY === null) return;
    const pr = projectWorld(x, shadowY - 0.5, z);
    if (!pr) return;
    const rw = Math.max(4, radius * pr.scale);
    const rh = Math.max(2, rw * 0.42);
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(pr.sx, pr.sy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function render3DWorld(ctx, gameState, selectedAvatarId, displayName, remotePeers) {
    const w = gameState.viewW;
    const h = gameState.viewH;
    const course = gameState.course;
    const world = course.world;
    const th = world.theme;
    const time = gameState.worldTime;

    // 1. Gökyüzü ve Ufuk Arka Planı
    window.drawMapBackground(ctx, world, w, h, cam3D.x * 0.4, time);

    // 3D Ufuk Perspektif Çizgileri (Derinlik Hissi)
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let gz = -360; gz <= 360; gz += 120) {
      const pNear = projectWorld(cam3D.x + 80, 720, gz);
      const pFar = projectWorld(cam3D.x + 2200, 720, gz);
      if (pNear && pFar) {
        ctx.beginPath();
        ctx.moveTo(pNear.sx, pNear.sy);
        ctx.lineTo(pFar.sx, pFar.sy);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Çizilecek Tüm 3D Öğeleri Mesafeye Göre (Arkadan Öne - Painter's Algorithm) Sırala
    const renderQueue = [];

    // Platformlar
    for (let i = 0; i < course.platforms.length; i++) {
      const p = course.platforms[i];
      if (p.curX + p.w < cam3D.x - 40 || p.curX > cam3D.x + 2300) continue;
      const midX = p.curX + p.w * 0.5;
      const midY = p.curY + p.h * 0.5;
      const midZ = p.curZ || 0;
      const cp = toCamSpace(midX, midY, midZ);
      renderQueue.push({ kind: "plat", dist: cp.d + 35, obj: p });
    }

    // Parçalanan Kaya Parçaları (3D Debris)
    for (let i = 0; i < gameState.debris.length; i++) {
      const db = gameState.debris[i];
      const cp = toCamSpace(db.x, db.y, db.z);
      if (cp.d > 20 && cp.d < 2200) {
        renderQueue.push({ kind: "debris", dist: cp.d, obj: db });
      }
    }

    // Yıldızlar
    for (let i = 0; i < course.stars.length; i++) {
      const st = course.stars[i];
      if (st.collected) continue;
      if (st.x < cam3D.x || st.x > cam3D.x + 2100) continue;
      const cp = toCamSpace(st.x, st.y, st.z || 0);
      if (cp.d > 20) renderQueue.push({ kind: "star", dist: cp.d, obj: st, idx: i });
    }

    // Kayıt Bayrakları
    for (let i = 0; i < course.checkpoints.length; i++) {
      const ckp = course.checkpoints[i];
      if (ckp.x < cam3D.x - 20 || ckp.x > cam3D.x + 2200) continue;
      const cp = toCamSpace(ckp.x, ckp.y - 25, ckp.z || 0);
      if (cp.d > 20) renderQueue.push({ kind: "checkpoint", dist: cp.d, obj: ckp });
    }

    // Bitiş Kapısı
    {
      const fg = course.finishGate;
      const cp = toCamSpace(fg.x, fg.y - 30, fg.z || 0);
      if (cp.d > 20 && cp.d < 2500) {
        renderQueue.push({ kind: "finish", dist: cp.d, obj: fg });
      }
    }

    // Sabit Tuzaklar
    for (let i = 0; i < course.hazards.length; i++) {
      const hz = course.hazards[i];
      const cp = toCamSpace(hz.x, hz.y - 10, hz.z || 0);
      if (cp.d > 20 && cp.d < 2000) renderQueue.push({ kind: "hazard", dist: cp.d, obj: hz });
    }

    // Minik Saldıran Canavarlar
    for (let i = 0; i < course.monsters.length; i++) {
      const m = course.monsters[i];
      if (m.dead) continue;
      const cp = toCamSpace(m.x, m.y - 14, m.z || 0);
      if (cp.d > 18 && cp.d < 2100) renderQueue.push({ kind: "monster", dist: cp.d, obj: m });
    }

    // Dev Boss
    if (course.boss && !course.boss.dead) {
      const cp = toCamSpace(course.boss.x, course.boss.y - 35, course.boss.z || 0);
      if (cp.d > 18 && cp.d < 2400) renderQueue.push({ kind: "boss", dist: cp.d, obj: course.boss });
    }

    // Gökten Düşen Meteorlar & Uyarı Halkaları
    for (let i = 0; i < gameState.meteors.length; i++) {
      const mt = gameState.meteors[i];
      const cp = toCamSpace(mt.x, mt.y, mt.z || 0);
      if (cp.d > 18 && cp.d < 2400) renderQueue.push({ kind: "meteor", dist: cp.d, obj: mt });
      const tcp = toCamSpace(mt.targetX, mt.targetY - 1, mt.targetZ || 0);
      if (tcp.d > 18 && tcp.d < 2400) renderQueue.push({ kind: "meteor_ring", dist: tcp.d + 4, obj: mt });
    }

    // Oyuncu Saldırı Mermileri ve Boss Ateş Topları
    for (let i = 0; i < gameState.projectiles.length; i++) {
      const prj = gameState.projectiles[i];
      const cp = toCamSpace(prj.x, prj.y, prj.z || 0);
      if (cp.d > 16 && cp.d < 2200) renderQueue.push({ kind: "proj", dist: cp.d, obj: prj });
    }

    // Partideki Arkadaşlar
    for (let i = 0; i < remotePeers.length; i++) {
      const peer = remotePeers[i];
      const cp = toCamSpace(peer.x, peer.y - 24, peer.z || 0);
      if (cp.d > 16 && cp.d < 2300) renderQueue.push({ kind: "peer", dist: cp.d, obj: peer });
    }

    // Ana Oyuncu
    {
      const pl = gameState.player;
      const cp = toCamSpace(pl.x, pl.y - 24, pl.z || 0);
      if (cp.d > 16) renderQueue.push({ kind: "player", dist: cp.d, obj: pl });
    }

    // Prenses Ceylin Kurtarma Sahnesi
    if (gameState.ceylin.active) {
      const cy = gameState.ceylin;
      const cp = toCamSpace(cy.x, cy.y - 26, cy.z || 0);
      if (cp.d > 16) renderQueue.push({ kind: "ceylin", dist: cp.d - 5, obj: cy });
    }

    // Parçacıklar
    for (let i = 0; i < gameState.particles.length; i++) {
      const pt = gameState.particles[i];
      const cp = toCamSpace(pt.x, pt.y, pt.z || 0);
      if (cp.d > 18 && cp.d < 1800) renderQueue.push({ kind: "particle", dist: cp.d, obj: pt });
    }

    // Uzaktan yakına sırala
    renderQueue.sort(function (a, b) {
      return b.dist - a.dist;
    });

    // 3. Sıralı 3D Çizim Döngüsü
    for (let i = 0; i < renderQueue.length; i++) {
      const item = renderQueue[i];
      const k = item.kind;
      const o = item.obj;

      if (k === "plat") {
        const halfD = (o.d || 150) * 0.5;
        const pz = o.curZ || 0;

        if (o.type === "crumble" && o.crumbleState === "gone") {
          const ghostTop = clipAndProjectQuad([
            [o.curX, o.curY, pz - halfD],
            [o.curX + o.w, o.curY, pz - halfD],
            [o.curX + o.w, o.curY, pz + halfD],
            [o.curX, o.curY, pz + halfD]
          ]);
          ctx.save();
          ctx.setLineDash([5, 5]);
          fillProjectedPoly(ctx, ghostTop, "rgba(255,255,255,0.06)", "rgba(255,255,255,0.35)", 1.5);
          ctx.restore();
          continue;
        }

        let sx = 0;
        let sz = 0;
        if (o.type === "crumble" && o.crumbleState === "shaking") {
          sx = Math.sin(time * 55) * 3.5;
          sz = Math.cos(time * 50) * 3.5;
        }

        const yOff = -o.bounceAnim * 8;
        let topCol = th.platTop;
        let frontCol = th.platBody;
        let sideCol = th.platSide || th.platBody;

        if (o.type === "bouncy") topCol = th.bounceColor;
        else if (o.type === "speed") topCol = th.speedColor;
        else if (o.type === "moving") frontCol = th.movingColor;
        else if (o.type === "crumble" || o.shatterable) {
          if (o.crumbleState === "shaking") topCol = "#ff4d6d";
          else if (o.type === "crumble") topCol = th.crumbleColor;
        }

        draw3DBox(
          ctx,
          o.curX + sx,
          o.curY + yOff,
          pz - halfD + sz,
          o.curX + o.w + sx,
          o.curY + o.h + yOff,
          pz + halfD + sz,
          { top: topCol, front: frontCol, side: sideCol, border: th.platBorder }
        );

        // Parçalanabilir Volkan/Cehennem platformlarında çatlak çizgisi işareti
        if (o.shatterable && o.type !== "bouncy") {
          const c1 = projectWorld(o.curX + o.w * 0.3, o.curY - 0.5, pz - halfD * 0.4);
          const c2 = projectWorld(o.curX + o.w * 0.52, o.curY - 0.5, pz + halfD * 0.15);
          const c3 = projectWorld(o.curX + o.w * 0.72, o.curY - 0.5, pz - halfD * 0.25);
          if (c1 && c2 && c3) {
            ctx.save();
            ctx.strokeStyle = o.crumbleState === "shaking" ? "#ffffff" : "rgba(255, 215, 100, 0.75)";
            ctx.lineWidth = Math.max(1.2, 2.2 * c2.scale);
            ctx.beginPath();
            ctx.moveTo(c1.sx, c1.sy);
            ctx.lineTo(c2.sx, c2.sy);
            ctx.lineTo(c3.sx, c3.sy);
            ctx.stroke();
            ctx.restore();
          }
        }

        if (o.type === "bouncy") {
          const pr = projectWorld(o.curX + o.w * 0.5, o.curY - 2 + yOff, pz);
          if (pr) {
            ctx.save();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(1.5, 3 * pr.scale);
            ctx.beginPath();
            ctx.ellipse(pr.sx, pr.sy, 22 * pr.scale, 10 * pr.scale, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (k === "debris") {
        const s = o.size;
        draw3DBox(
          ctx,
          o.x - s,
          o.y - s,
          o.z - s,
          o.x + s,
          o.y + s,
          o.z + s,
          { top: o.colorTop, front: o.colorBody, side: o.colorBody, border: "#ffd166" }
        );
      } else if (k === "meteor_ring") {
        const pr = projectWorld(o.targetX, o.targetY - 1, o.targetZ || 0);
        if (pr) {
          const pulse = 0.75 + 0.25 * Math.sin(time * 22);
          ctx.save();
          ctx.strokeStyle = "rgba(255, 30, 60, 0.95)";
          ctx.fillStyle = "rgba(255, 50, 20, 0.28)";
          ctx.lineWidth = Math.max(2, 3.5 * pr.scale);
          ctx.beginPath();
          ctx.ellipse(pr.sx, pr.sy, 38 * pr.scale * pulse, 17 * pr.scale * pulse, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (k === "meteor") {
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          const r = Math.max(5, 19 * pr.scale);
          ctx.save();
          // Alev Kuyruğu
          const tailPr = projectWorld(o.x - o.vx * 0.12, o.y - o.vy * 0.12, o.z || 0);
          if (tailPr) {
            const grad = ctx.createLinearGradient(pr.sx, pr.sy, tailPr.sx, tailPr.sy);
            grad.addColorStop(0, "rgba(255, 140, 0, 0.9)");
            grad.addColorStop(1, "rgba(255, 0, 50, 0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = r * 1.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(pr.sx, pr.sy);
            ctx.lineTo(tailPr.sx, tailPr.sy);
            ctx.stroke();
          }
          ctx.fillStyle = "#ff4800";
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffe066";
          ctx.beginPath();
          ctx.arc(pr.sx - r * 0.2, pr.sy - r * 0.2, r * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (k === "star") {
        const bob = Math.sin(time * 4.2 + item.idx) * 5;
        const pr = projectWorld(o.x, o.y + bob, o.z || 0);
        if (pr) {
          const r = Math.max(4, (o.big ? 17 : 11) * pr.scale);
          ctx.save();
          ctx.fillStyle = o.big ? "#ffbe0b" : "#ffe066";
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = Math.max(1, 1.8 * pr.scale);
          ctx.beginPath();
          for (let s = 0; s < 10; s++) {
            const rad = s % 2 === 0 ? r : r * 0.46;
            const a = time * 2.2 + (Math.PI / 5) * s - Math.PI / 2;
            const px = pr.sx + Math.cos(a) * rad;
            const py = pr.sy + Math.sin(a) * rad;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (k === "checkpoint") {
        const base = projectWorld(o.x, o.y, o.z || 0);
        const top = projectWorld(o.x, o.y - 58, o.z || 0);
        if (base && top) {
          ctx.save();
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = Math.max(2, 4 * base.scale);
          ctx.beginPath();
          ctx.moveTo(base.sx, base.sy);
          ctx.lineTo(top.sx, top.sy);
          ctx.stroke();

          ctx.fillStyle = o.reached ? "#16db93" : "#ff5d8f";
          const fw = 30 * top.scale;
          const fh = 18 * top.scale;
          ctx.beginPath();
          ctx.moveTo(top.sx, top.sy);
          ctx.lineTo(top.sx + fw, top.sy + fh * 0.5);
          ctx.lineTo(top.sx, top.sy + fh);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (k === "finish") {
        const leftP = projectWorld(o.x, o.y, (o.z || 0) - 65);
        const rightP = projectWorld(o.x, o.y, (o.z || 0) + 65);
        const topP = projectWorld(o.x, o.y - 88, o.z || 0);
        const midP = projectWorld(o.x, o.y - 32 + Math.sin(time * 4) * 5, o.z || 0);
        if (leftP && rightP && topP && midP) {
          const bossLocked = course.boss && !course.boss.dead;
          ctx.save();
          ctx.strokeStyle = bossLocked ? "#ff4d6d" : "#ffd166";
          ctx.lineWidth = Math.max(3, 7 * midP.scale);
          ctx.beginPath();
          ctx.moveTo(leftP.sx, leftP.sy);
          ctx.quadraticCurveTo(topP.sx, topP.sy - 30 * topP.scale, rightP.sx, rightP.sy);
          ctx.stroke();

          ctx.font = Math.max(16, Math.round(34 * midP.scale)) + "px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(bossLocked ? "🔒" : "🏆", midP.sx, midP.sy);
          ctx.restore();
        }
      } else if (k === "hazard") {
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          const r = Math.max(4, 14 * pr.scale);
          ctx.save();
          ctx.fillStyle = th.hazardColor;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(pr.sx - r, pr.sy);
          ctx.lineTo(pr.sx, pr.sy - r * 1.4);
          ctx.lineTo(pr.sx + r, pr.sy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (k === "monster") {
        const shY = findShadowY(course, o.x, o.y, o.z || 0);
        drawShadow3D(ctx, o.x, shY, o.z || 0, 14);
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          ctx.save();
          ctx.translate(pr.sx, pr.sy);
          const sc = Math.max(0.25, Math.min(2.2, pr.scale));
          ctx.scale(sc, sc);
          window.drawMonster2D(ctx, { id: o.id, x: 0, y: 0, facing: 1, hitFlash: o.hitFlash, dead: false }, world.id, time);
          ctx.restore();
        }
      } else if (k === "boss") {
        const shY = findShadowY(course, o.x, o.y, o.z || 0);
        drawShadow3D(ctx, o.x, shY, o.z || 0, 38);
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          ctx.save();
          ctx.translate(pr.sx, pr.sy);
          const sc = Math.max(0.3, Math.min(2.2, pr.scale));
          ctx.scale(sc, sc);
          window.drawBoss2D(
            ctx,
            {
              x: 0,
              y: 0,
              name: o.name,
              hp: o.hp,
              maxHp: o.maxHp,
              color: o.color,
              accentColor: o.accentColor,
              hitFlash: o.hitFlash,
              facing: 1,
              dead: false
            },
            time
          );
          ctx.restore();
        }
      } else if (k === "proj") {
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          const r = Math.max(3.5, (o.fromBoss ? 12 : 9) * pr.scale);
          ctx.save();
          ctx.fillStyle = o.color || "#ffd166";
          ctx.shadowColor = o.color || "#ffd166";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (k === "peer") {
        const shY = findShadowY(course, o.x, o.y, o.z || 0);
        drawShadow3D(ctx, o.x, shY, o.z || 0, 15);
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          const sc = Math.max(0.3, Math.min(2.3, pr.scale));
          window.drawAvatar(ctx, o.avatarId, pr.sx, pr.sy, {
            scale: sc,
            facing: 1,
            time: time,
            isRunning: true,
            isGrounded: o.grounded,
            attackAnim: o.atk ? 0.8 : 0
          });
          window.drawNameTag(ctx, pr.sx, pr.sy - 66 * sc, "🤝 " + o.name, "#38b6ff");
        }
      } else if (k === "player") {
        const shY = findShadowY(course, o.x, o.y, o.z || 0);
        drawShadow3D(ctx, o.x, shY, o.z || 0, 16);
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          const av = window.getAvatarById(selectedAvatarId);
          const blinkHide = o.invulnTimer > 0 && Math.floor(o.invulnTimer * 16) % 2 === 0;
          const sc = Math.max(0.4, Math.min(2.2, pr.scale));
          if (!blinkHide) {
            window.drawAvatar(ctx, av, pr.sx, pr.sy, {
              scale: sc,
              facing: o.vz < -15 ? -1 : 1,
              time: time,
              isRunning: Math.abs(o.vx) > 22 || Math.abs(o.vz) > 22,
              isGrounded: o.grounded,
              vy: o.vy,
              squashX: o.squashX,
              squashY: o.squashY,
              attackAnim: o.attackTimer > 0 ? o.attackTimer / 0.25 : 0
            });
          }
          window.drawNameTag(ctx, pr.sx, pr.sy - 68 * sc, displayName, av.secondaryColor);
        }
      } else if (k === "ceylin") {
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          const sc = Math.max(0.4, Math.min(2.3, pr.scale));
          window.drawPrincessCeylin(ctx, pr.sx, pr.sy, time, o.phase, sc * 1.12);

          // Sihirli Değnek Işınları (3D Uzayda Düşmanlara!)
          if (o.phase === "cast" && o.beams) {
            for (let b = 0; b < o.beams.length; b++) {
              const bm = o.beams[b];
              const tp = projectWorld(bm.tx, bm.ty - 14, bm.tz || 0);
              if (tp) {
                ctx.save();
                ctx.strokeStyle = b % 2 === 0 ? "#ffd166" : "#ff70a6";
                ctx.lineWidth = Math.max(2.5, 5 * sc);
                ctx.shadowColor = "#ffd166";
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.moveTo(pr.sx + 18 * sc, pr.sy - 24 * sc);
                ctx.lineTo(tp.sx, tp.sy);
                ctx.stroke();
                ctx.restore();
              }
            }
          }
        }
      } else if (k === "particle") {
        const pr = projectWorld(o.x, o.y, o.z || 0);
        if (pr) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, o.life / o.maxLife);
          ctx.fillStyle = o.color;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, Math.max(1.5, o.size * pr.scale), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }

  window.Renderer3D = {
    updateCamera: updateCamera3D,
    render: render3DWorld
  };
})();
