/* ==========================================================================
   Çok Oyunculu Parti, Kod ile Katılma, Harita Oylaması ve Canlı Senkronizasyon
   ========================================================================== */

(function () {
  let ws = null;
  let connecting = false;
  let myId = null;
  let roomCode = null;
  let partyState = null;
  let remotePeers = new Map(); // id -> { id, name, avatarId, x, y, z, tx, ty, tz, facing, grounded, atk, lvl, lastSeen }

  const listeners = {
    onState: null,
    onError: null,
    onLaunch: null,
    onCoopEvent: null
  };

  function getWsUrl() {
    if (location.protocol === "https:") {
      return "wss://" + location.host + "/ws";
    } else if (location.protocol === "http:") {
      return "ws://" + location.host + "/ws";
    }
    return null;
  }

  function ensureSocket(onReady) {
    const url = getWsUrl();
    if (!url) {
      if (listeners.onError) {
        listeners.onError("Parti modu için oyunun sunucu üzerinden (https://parkur.cengizhansenyurt.cloud) açılması gerekir.");
      }
      return;
    }

    if (ws && ws.readyState === WebSocket.OPEN) {
      if (onReady) onReady();
      return;
    }

    if (connecting && ws) {
      const prevOpen = ws.onopen;
      ws.onopen = function (e) {
        if (prevOpen) prevOpen(e);
        if (onReady) onReady();
      };
      return;
    }

    connecting = true;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      connecting = false;
      if (listeners.onError) listeners.onError("Sunucuya bağlanılamadı.");
      return;
    }

    ws.onopen = function () {
      connecting = false;
      if (onReady) onReady();
    };

    ws.onmessage = function (ev) {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch (e) {
        return;
      }
      if (!msg || typeof msg !== "object") return;

      if (msg.t === "joined_party") {
        myId = msg.you;
        roomCode = msg.code;
        remotePeers.clear();
      } else if (msg.t === "left_party") {
        roomCode = null;
        partyState = null;
        remotePeers.clear();
        if (listeners.onState) listeners.onState(null);
      } else if (msg.t === "party_error") {
        if (listeners.onError) listeners.onError(msg.msg || "Parti hatası");
      } else if (msg.t === "party_state") {
        roomCode = msg.code;
        partyState = msg;
        if (listeners.onState) listeners.onState(partyState);
      } else if (msg.t === "party_launch") {
        if (listeners.onLaunch) listeners.onLaunch(msg.levelId, !!msg.forceBoss, msg.votes || 0);
      } else if (msg.t === "peers") {
        const now = performance.now();
        const seen = new Set();
        const list = msg.peers || [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          if (!p || p.id === myId || !p.s) continue;
          seen.add(p.id);
          let entry = remotePeers.get(p.id);
          if (!entry) {
            entry = {
              id: p.id,
              name: p.name || "Arkadaş",
              avatarId: p.avatarId || "astronaut",
              x: p.s.x,
              y: p.s.y,
              z: p.s.z || 0,
              tx: p.s.x,
              ty: p.s.y,
              tz: p.s.z || 0,
              facing: p.s.facing || 1,
              grounded: !!p.s.grounded,
              atk: !!p.s.atk,
              lvl: p.s.lvl || 1,
              lastSeen: now
            };
            remotePeers.set(p.id, entry);
          } else {
            entry.name = p.name || entry.name;
            entry.avatarId = p.avatarId || entry.avatarId;
            entry.tx = p.s.x;
            entry.ty = p.s.y;
            entry.tz = p.s.z || 0;
            entry.facing = p.s.facing || 1;
            entry.grounded = !!p.s.grounded;
            entry.atk = !!p.s.atk;
            entry.lvl = p.s.lvl || 1;
            entry.lastSeen = now;
          }
        }
        for (const [id, ent] of remotePeers.entries()) {
          if (!seen.has(id) && now - ent.lastSeen > 5000) {
            remotePeers.delete(id);
          }
        }
      } else if (msg.t === "coop_event") {
        if (listeners.onCoopEvent) listeners.onCoopEvent(msg);
      }
    };

    ws.onclose = function () {
      connecting = false;
      ws = null;
    };

    ws.onerror = function () {
      connecting = false;
    };
  }

  function sendJson(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
    }
  }

  window.PartyClient = {
    on: function (eventKey, fn) {
      listeners[eventKey] = fn;
    },
    isInParty: function () {
      return !!roomCode;
    },
    getCode: function () {
      return roomCode;
    },
    getMyId: function () {
      return myId;
    },
    getState: function () {
      return partyState;
    },
    createParty: function (name, avatarId, voteLevelId) {
      ensureSocket(function () {
        sendJson({
          t: "create_party",
          name: name,
          avatarId: avatarId,
          voteLevelId: voteLevelId || 1
        });
      });
    },
    joinParty: function (code, name, avatarId, voteLevelId) {
      ensureSocket(function () {
        sendJson({
          t: "join_party",
          code: code,
          name: name,
          avatarId: avatarId,
          voteLevelId: voteLevelId || 1
        });
      });
    },
    leaveParty: function () {
      if (ws && ws.readyState === WebSocket.OPEN) {
        sendJson({ t: "leave_party" });
      }
      roomCode = null;
      partyState = null;
      remotePeers.clear();
      if (listeners.onState) listeners.onState(null);
    },
    updateProfile: function (name, avatarId) {
      if (!roomCode) return;
      sendJson({ t: "update_profile", name: name, avatarId: avatarId });
    },
    voteLevel: function (levelId) {
      if (!roomCode) return;
      sendJson({ t: "vote_map", levelId: levelId });
    },
    startWinningLevel: function (fallbackLevelId, forceBoss) {
      if (!roomCode) return;
      sendJson({
        t: "start_party_game",
        fallbackLevelId: fallbackLevelId || 1,
        forceBoss: !!forceBoss
      });
    },
    syncState: function (s) {
      if (!roomCode || !ws || ws.readyState !== WebSocket.OPEN) return;
      sendJson({ t: "sync", s: s });
    },
    sendCoopEvent: function (kind, targetId, dmg) {
      if (!roomCode || !ws || ws.readyState !== WebSocket.OPEN) return;
      sendJson({ t: "coop_event", kind: kind, targetId: targetId, dmg: dmg || 1 });
    },
    updatePeersInterpolation: function (dt) {
      const blend = Math.min(1, dt * 14);
      for (const peer of remotePeers.values()) {
        peer.x += (peer.tx - peer.x) * blend;
        peer.y += (peer.ty - peer.y) * blend;
        peer.z += (peer.tz - peer.z) * blend;
      }
    },
    getPeersForLevel: function (levelId) {
      const arr = [];
      for (const peer of remotePeers.values()) {
        if (peer.lvl === levelId) arr.push(peer);
      }
      return arr;
    }
  };
})();
