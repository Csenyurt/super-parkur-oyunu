/* ==========================================================================
   Süper Parkur Dünyası - Web & Çok Oyunculu Parti / Oylama Sunucusu
   Hiçbir harici npm paketi gerektirmez (Saf Node.js HTTP + RFC-6455 WebSocket)
   ========================================================================== */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3020;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const server = http.createServer((req, res) => {
  const cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);

  if (cleanUrl === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }

  const relPath = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
  const fullPath = path.resolve(ROOT, relPath);

  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Erisim engellendi");
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bulunamadi");
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const base = path.basename(fullPath).toLowerCase();
    const headers = {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    };

    // Kod güncellemelerinin tablet ve tarayıcılara anında yansıması için
    if (base === "sw.js" || base === "manifest.json" || base === "index.html" || ext === ".js" || ext === ".css") {
      headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
    } else {
      headers["Cache-Control"] = "public, max-age=3600";
    }

    res.writeHead(200, headers);
    res.end(data);
  });
});

/* ==========================================================================
   PARTİ ODALARI, HARİTA OYLAMASI VE CANLI EŞZAMANLI OYUN (WebSocket)
   ========================================================================== */

const MAX_MSG_BYTES = 24 * 1024;
const MAX_PARTY_SIZE = 12;
const CODE_RE = /^[A-Z0-9]{3,10}$/;

const rooms = new Map(); // code -> { code, hostId, clients: Set, currentLevelId, status }
let nextClientId = 1;

function wsFrame(text) {
  const payload = Buffer.from(text, "utf8");
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  header[0] = 0x81;
  return Buffer.concat([header, payload]);
}

function wsSendRaw(client, buf) {
  if (!client.closed) {
    try {
      client.sock.write(buf);
    } catch (e) {
      dropClient(client);
    }
  }
}

function wsSend(client, obj) {
  wsSendRaw(client, wsFrame(JSON.stringify(obj)));
}

function generatePartyCode() {
  for (let tries = 0; tries < 50; tries++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = String(num);
    if (!rooms.has(code)) return code;
  }
  return String(Math.floor(10000 + Math.random() * 90000));
}

function computeWinningLevel(room) {
  const counts = new Map();
  const firstSeenOrder = [];
  for (const c of room.clients) {
    const v = Number(c.voteLevelId) || 0;
    if (v >= 1 && v <= 120) {
      if (!counts.has(v)) firstSeenOrder.push(v);
      counts.set(v, (counts.get(v) || 0) + 1);
    }
  }

  let bestLevel = room.currentLevelId || 1;
  let bestCount = 0;
  for (const lvl of firstSeenOrder) {
    const cnt = counts.get(lvl);
    if (cnt > bestCount) {
      bestCount = cnt;
      bestLevel = lvl;
    }
  }

  const tally = {};
  for (const [lvl, cnt] of counts.entries()) {
    tally[lvl] = cnt;
  }

  return { winningLevelId: bestLevel, winningVotes: bestCount, tally };
}

function broadcastRoomState(room) {
  if (!room) return;
  const voteInfo = computeWinningLevel(room);
  const members = [];
  for (const c of room.clients) {
    members.push({
      id: c.id,
      name: c.name || "Oyuncu",
      avatarId: c.avatarId || "star_princess",
      voteLevelId: c.voteLevelId || null,
      isHost: c.id === room.hostId,
      finished: !!c.finished
    });
  }

  const msg = wsFrame(
    JSON.stringify({
      t: "party_state",
      code: room.code,
      hostId: room.hostId,
      status: room.status,
      currentLevelId: room.currentLevelId,
      winningLevelId: voteInfo.winningLevelId,
      winningVotes: voteInfo.winningVotes,
      tally: voteInfo.tally,
      members
    })
  );

  for (const c of room.clients) {
    wsSendRaw(c, msg);
  }
}

function broadcastPeersSync(room) {
  if (!room) return;
  const peers = [];
  for (const c of room.clients) {
    if (c.state) {
      peers.push({
        id: c.id,
        name: c.name,
        avatarId: c.avatarId,
        s: c.state
      });
    }
  }
  const buf = wsFrame(JSON.stringify({ t: "peers", peers }));
  for (const c of room.clients) {
    wsSendRaw(c, buf);
  }
}

const pendingSyncRooms = new Set();
function schedulePeersSync(room) {
  if (!room || pendingSyncRooms.has(room.code)) return;
  pendingSyncRooms.add(room.code);
  setTimeout(() => {
    pendingSyncRooms.delete(room.code);
    const activeRoom = rooms.get(room.code);
    if (activeRoom) broadcastPeersSync(activeRoom);
  }, 45);
}

function leaveParty(client) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  client.roomCode = null;
  if (!room) return;

  room.clients.delete(client);
  if (room.clients.size === 0) {
    rooms.delete(room.code);
  } else {
    if (room.hostId === client.id) {
      const firstRemaining = room.clients.values().next().value;
      if (firstRemaining) room.hostId = firstRemaining.id;
    }
    broadcastRoomState(room);
    schedulePeersSync(room);
  }
}

function dropClient(client) {
  if (client.closed) return;
  client.closed = true;
  leaveParty(client);
  try {
    client.sock.destroy();
  } catch (e) {}
}

function handleMessage(client, rawText) {
  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch (e) {
    return;
  }
  if (!msg || typeof msg !== "object") return;

  const now = Date.now();
  if (now - client.rateStart > 1000) {
    client.rateStart = now;
    client.rateCount = 0;
  }
  if (++client.rateCount > 65) return;

  if (msg.t === "create_party") {
    leaveParty(client);
    const code = generatePartyCode();
    client.name = String(msg.name || "Oyuncu").slice(0, 18);
    client.avatarId = String(msg.avatarId || "star_princess").slice(0, 32);
    client.voteLevelId = Number(msg.voteLevelId) || 1;
    client.finished = false;

    const room = {
      code,
      hostId: client.id,
      clients: new Set([client]),
      currentLevelId: 1,
      status: "lobby",
      completedCount: 0
    };
    rooms.set(code, room);
    client.roomCode = code;

    wsSend(client, { t: "joined_party", you: client.id, code });
    broadcastRoomState(room);
  } else if (msg.t === "join_party") {
    const code = String(msg.code || "")
      .trim()
      .toUpperCase();
    if (!CODE_RE.test(code)) {
      wsSend(client, { t: "party_error", msg: "Geçersiz parti kodu! (Örn: 4829)" });
      return;
    }

    leaveParty(client);
    let room = rooms.get(code);
    if (!room) {
      // Arkadaş kodu yazıp odayı ilk açan da olabilir
      room = {
        code,
        hostId: client.id,
        clients: new Set(),
        currentLevelId: 1,
        status: "lobby",
        completedCount: 0
      };
      rooms.set(code, room);
    }

    if (room.clients.size >= MAX_PARTY_SIZE) {
      wsSend(client, { t: "party_error", msg: "Bu parti dolu!" });
      return;
    }

    client.name = String(msg.name || "Oyuncu").slice(0, 18);
    client.avatarId = String(msg.avatarId || "star_princess").slice(0, 32);
    client.voteLevelId = Number(msg.voteLevelId) || room.currentLevelId || 1;
    client.finished = false;

    room.clients.add(client);
    client.roomCode = code;

    wsSend(client, { t: "joined_party", you: client.id, code });
    broadcastRoomState(room);
  } else if (msg.t === "leave_party") {
    leaveParty(client);
    wsSend(client, { t: "left_party" });
  } else if (msg.t === "update_profile" && client.roomCode) {
    const room = rooms.get(client.roomCode);
    if (!room) return;
    if (msg.name) client.name = String(msg.name).slice(0, 18);
    if (msg.avatarId) client.avatarId = String(msg.avatarId).slice(0, 32);
    broadcastRoomState(room);
  } else if (msg.t === "vote_map" && client.roomCode) {
    const room = rooms.get(client.roomCode);
    if (!room) return;
    const lvl = Math.max(1, Math.min(120, Number(msg.levelId) || 1));
    client.voteLevelId = lvl;
    broadcastRoomState(room);
  } else if (msg.t === "start_party_game" && client.roomCode) {
    const room = rooms.get(client.roomCode);
    if (!room) return;
    const voteInfo = computeWinningLevel(room);
    const chosenLevel = msg.forceBoss
      ? room.currentLevelId
      : (voteInfo.winningLevelId || Number(msg.fallbackLevelId) || 1);

    room.currentLevelId = chosenLevel;
    room.status = "playing";
    for (const c of room.clients) {
      c.finished = false;
    }

    const launchBuf = wsFrame(
      JSON.stringify({
        t: "party_launch",
        levelId: chosenLevel,
        votes: voteInfo.winningVotes,
        forceBoss: !!msg.forceBoss
      })
    );
    for (const c of room.clients) {
      wsSendRaw(c, launchBuf);
    }
    broadcastRoomState(room);
  } else if (msg.t === "sync" && client.roomCode) {
    const room = rooms.get(client.roomCode);
    if (!room || !msg.s || typeof msg.s !== "object") return;
    client.state = {
      x: Number(msg.s.x) || 0,
      y: Number(msg.s.y) || 0,
      z: Number(msg.s.z) || 0,
      vx: Number(msg.s.vx) || 0,
      vy: Number(msg.s.vy) || 0,
      facing: msg.s.facing === -1 ? -1 : 1,
      grounded: !!msg.s.grounded,
      atk: !!msg.s.atk,
      lvl: Number(msg.s.lvl) || 1
    };
    schedulePeersSync(room);
  } else if (msg.t === "coop_event" && client.roomCode) {
    // Canavar öldürme, boss hasarı veya bitiş çizgisi kutlamasını partiye ilet
    const room = rooms.get(client.roomCode);
    if (!room) return;
    if (msg.kind === "finish") {
      client.finished = true;
      broadcastRoomState(room);
    }
    const relayBuf = wsFrame(
      JSON.stringify({
        t: "coop_event",
        from: client.id,
        fromName: client.name,
        kind: String(msg.kind || ""),
        targetId: msg.targetId,
        dmg: Number(msg.dmg) || 1
      })
    );
    for (const c of room.clients) {
      if (c.id !== client.id) wsSendRaw(c, relayBuf);
    }
  }
}

server.on("upgrade", (req, sock) => {
  const key = req.headers["sec-websocket-key"];
  if (!key || (req.headers.upgrade || "").toLowerCase() !== "websocket") {
    sock.destroy();
    return;
  }

  const accept = crypto
    .createHash("sha1")
    .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
    .digest("base64");

  sock.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
      "Upgrade: websocket\r\n" +
      "Connection: Upgrade\r\n" +
      "Sec-WebSocket-Accept: " +
      accept +
      "\r\n\r\n"
  );
  sock.setNoDelay(true);

  const client = {
    id: nextClientId++,
    sock,
    closed: false,
    roomCode: null,
    name: "Oyuncu",
    avatarId: "star_princess",
    voteLevelId: 1,
    state: null,
    finished: false,
    rateStart: Date.now(),
    rateCount: 0
  };

  let buf = Buffer.alloc(0);

  sock.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    if (buf.length > MAX_MSG_BYTES * 2) {
      dropClient(client);
      return;
    }

    while (buf.length >= 2) {
      const b0 = buf[0];
      const b1 = buf[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;

      if (!masked) {
        dropClient(client);
        return;
      }
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2);
        offset = 4;
      } else if (len === 127) {
        if (buf.length < 10) return;
        const bigLen = buf.readBigUInt64BE(2);
        if (bigLen > BigInt(MAX_MSG_BYTES)) {
          dropClient(client);
          return;
        }
        len = Number(bigLen);
        offset = 10;
      }

      if (len > MAX_MSG_BYTES) {
        dropClient(client);
        return;
      }
      if (buf.length < offset + 4 + len) return;

      const mask = buf.subarray(offset, offset + 4);
      const payload = Buffer.from(buf.subarray(offset + 4, offset + 4 + len));
      buf = buf.subarray(offset + 4 + len);

      for (let i = 0; i < payload.length; i++) {
        payload[i] ^= mask[i & 3];
      }

      if (opcode === 0x8) {
        dropClient(client);
        return;
      } else if (opcode === 0x9) {
        // Ping -> Pong
        const pong = Buffer.alloc(2 + payload.length);
        pong[0] = 0x8a;
        pong[1] = payload.length;
        payload.copy(pong, 2);
        wsSendRaw(client, pong);
      } else if (opcode === 0x1) {
        handleMessage(client, payload.toString("utf8"));
      }
    }
  });

  sock.on("close", () => dropClient(client));
  sock.on("error", () => dropClient(client));

  const pingTimer = setInterval(() => {
    if (client.closed) {
      clearInterval(pingTimer);
    } else {
      wsSendRaw(client, Buffer.from([0x89, 0x00]));
    }
  }, 25000);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Super Parkur Dunyasi + Parti Sunucusu calisiyor -> port ${PORT}`);
});
