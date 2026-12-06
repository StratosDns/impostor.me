const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const http = require("node:http");
const QRCode = require("qrcode");
const { Server } = require("socket.io");
const casesByLanguage = require("./data/cases");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const rooms = new Map();
const PORT = process.env.PORT || 3000;
const ROOM_CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_PLAYERS = 12;

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/rooms/:code/qr.svg", async (req, res, next) => {
  const room = rooms.get(normalizeCode(req.params.code));
  if (!room) return res.sendStatus(404);

  const forwardedProtocol = req.get("x-forwarded-proto")?.split(",")[0];
  const protocol = forwardedProtocol === "https" || req.secure ? "https" : "http";
  const joinUrl = new URL("/", `${protocol}://${req.get("host")}`);
  joinUrl.searchParams.set("join", room.code);

  try {
    const svg = await QRCode.toString(joinUrl.toString(), { type: "svg", width: 256, margin: 1 });
    res.type("image/svg+xml").send(svg);
  } catch (error) {
    next(error);
  }
});

function cleanName(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 20) : "";
}

function normalizeCode(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

function normalizeLanguage(value) {
  return value === "el" ? "el" : "en";
}

function makeRoomCode() {
  let code;
  do {
    code = Array.from(
      { length: 5 },
      () => ROOM_CODE_CHARACTERS[crypto.randomInt(ROOM_CODE_CHARACTERS.length)]
    ).join("");
  } while (rooms.has(code));
  return code;
}

function onlinePlayers(room) {
  return [...room.players.values()].filter((player) => player.online);
}

function publicRoomList() {
  return [...rooms.values()]
    .filter((room) =>
      room.visibility === "public" &&
      !room.game &&
      onlinePlayers(room).length > 0 &&
      onlinePlayers(room).length < MAX_PLAYERS
    )
    .map((room) => ({
      code: room.code,
      language: room.language,
      playerCount: onlinePlayers(room).length,
      capacity: MAX_PLAYERS
    }));
}

function broadcastPublicRooms() {
  io.emit("public-rooms", publicRoomList());
}

function publicState(room) {
  const game = room.game;
  const players = [...room.players.values()].map(({ id, name, online, ready }) => ({
    id,
    name,
    online,
    ready: game?.phase === "results" ? ready : false
  }));
  const state = {
    code: room.code,
    hostId: room.hostId,
    language: room.language,
    visibility: room.visibility,
    players,
    phase: game?.phase || "lobby",
    roundNumber: game?.roundNumber || 0
  };

  if (!game) return state;

  state.skipped = game.skipped;
  state.skipVotes = game.skipVotes.size;
  state.skipVoteIds = [...game.skipVotes];
  state.voteCount = game.votes.size;
  if (game.phase === "results") {
    state.impostorId = game.impostorId;
    state.word = game.skipped ? null : game.word;
    state.voteTally = Object.fromEntries(game.votesByTarget);
  }

  return state;
}

function broadcastRoom(room) {
  io.to(room.code).emit("room-state", publicState(room));
}

function privateRole(room, player) {
  const game = room.game;
  if (!game || !player.online) return;
  io.to(player.id).emit("private-role", {
    roundNumber: game.roundNumber,
    role: player.id === game.impostorId ? "impostor" : "player",
    word: player.id === game.impostorId ? null : game.word,
    hint: player.id === game.impostorId ? game.hint : null
  });
}

function updateRoundLanguage(room) {
  const game = room.game;
  if (!game) return;
  const selectedCase = casesByLanguage[room.language][game.caseIndex];
  game.word = selectedCase.word;
  game.hint = selectedCase.hint;
  for (const player of room.players.values()) privateRole(room, player);
}

function beginRound(room) {
  const used = room.usedCases;
  const cases = casesByLanguage[room.language];
  if (used.size === cases.length) used.clear();
  let index;
  do {
    index = crypto.randomInt(cases.length);
  } while (used.has(index));
  used.add(index);

  const players = onlinePlayers(room);
  const impostor = players[crypto.randomInt(players.length)];
  const selectedCase = cases[index];
  room.game = {
    phase: "active",
    roundNumber: (room.game?.roundNumber || 0) + 1,
    caseIndex: index,
    word: selectedCase.word,
    hint: selectedCase.hint,
    impostorId: impostor.id,
    skipped: false,
    skipVotes: new Set(),
    votes: new Map(),
    votesByTarget: new Map()
  };
  for (const player of players) privateRole(room, player);
  broadcastRoom(room);
}

function findPlayer(socket) {
  const roomCode = socket.data.roomCode;
  const playerId = socket.data.playerId;
  const room = rooms.get(roomCode);
  const player = room?.players.get(playerId);
  return room && player ? { room, player } : null;
}

function sendError(socket, message) {
  socket.emit("game-error", message);
}

function updateVoteTally(game) {
  game.votesByTarget.clear();
  for (const targetId of game.votes.values()) {
    game.votesByTarget.set(targetId, (game.votesByTarget.get(targetId) || 0) + 1);
  }
}

function finishVotingIfReady(room) {
  const game = room.game;
  if (game?.phase !== "voting" || !onlinePlayers(room).every((player) => game.votes.has(player.id))) return;
  game.phase = "results";
  for (const participant of room.players.values()) participant.ready = false;
}

function joinRoom(socket, room, player) {
  socket.data.roomCode = room.code;
  socket.data.playerId = player.id;
  player.online = true;
  player.socketId = socket.id;
  socket.join(room.code);
  socket.join(player.id);
  socket.emit("room-joined", { code: room.code, playerId: player.id });
  if (room.game && room.game.phase !== "lobby") privateRole(room, player);
  broadcastRoom(room);
  broadcastPublicRooms();
}

io.on("connection", (socket) => {
  socket.on("create-room", ({ name, playerId, language, visibility } = {}) => {
    const clean = cleanName(name);
    if (!clean) return sendError(socket, "Enter your name to create a room.");
    const id = typeof playerId === "string" && playerId.length <= 64 ? playerId : crypto.randomUUID();
    const code = makeRoomCode();
    const player = { id, name: clean, online: true, socketId: socket.id, ready: false };
    const room = {
      code,
      hostId: id,
      language: normalizeLanguage(language),
      visibility: visibility === "public" ? "public" : "private",
      players: new Map([[id, player]]),
      game: null,
      usedCases: new Set()
    };
    rooms.set(code, room);
    joinRoom(socket, room, player);
    socket.emit("room-created", { code, playerId: id });
  });

  socket.on("list-public-rooms", () => {
    socket.emit("public-rooms", publicRoomList());
  });

  socket.on("join-room", ({ code, name, playerId } = {}) => {
    const clean = cleanName(name);
    const normalizedCode = normalizeCode(code);
    const room = rooms.get(normalizedCode);
    if (!clean) return sendError(socket, "Enter your name before joining.");
    if (!room) return sendError(socket, "That room code wasn't found.");
    const id = typeof playerId === "string" && playerId.length <= 64 ? playerId : crypto.randomUUID();
    const returningPlayer = room.players.get(id);
    if (returningPlayer) {
      if (returningPlayer.online) return sendError(socket, "That player is already connected.");
      returningPlayer.name = clean;
      return joinRoom(socket, room, returningPlayer);
    }
    if (room.game) return sendError(socket, "This game has already started.");
    if (onlinePlayers(room).length >= MAX_PLAYERS) return sendError(socket, "This room is full (12 players max).");
    const player = { id, name: clean, online: true, socketId: socket.id, ready: false };
    room.players.set(id, player);
    joinRoom(socket, room, player);
  });

  socket.on("resume-room", ({ code, playerId } = {}) => {
    const room = rooms.get(normalizeCode(code));
    const player = room?.players.get(playerId);
    if (!room || !player) return sendError(socket, "Your previous room is no longer available.");
    if (player.online) return sendError(socket, "This player is already connected in another tab.");
    joinRoom(socket, room, player);
  });

  socket.on("set-language", ({ language } = {}) => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    if (player.id !== room.hostId) return sendError(socket, "Only the host can change the language.");
    if (language !== "en" && language !== "el") return sendError(socket, "Choose a supported language.");
    room.language = language;
    updateRoundLanguage(room);
    broadcastRoom(room);
  });

  socket.on("leave-room", () => {
    const found = findPlayer(socket);
    if (!found) {
      socket.emit("room-left");
      return;
    }

    const { room, player } = found;
    const game = room.game;
    room.players.delete(player.id);
    socket.leave(room.code);
    socket.leave(player.id);
    socket.data.roomCode = null;
    socket.data.playerId = null;

    if (room.hostId === player.id) room.hostId = onlinePlayers(room)[0]?.id || null;

    if (game) {
      game.skipVotes.delete(player.id);
      for (const [voterId, targetId] of game.votes) {
        if (voterId === player.id || targetId === player.id) game.votes.delete(voterId);
      }
      updateVoteTally(game);

      if (game.phase === "active" && game.skipVotes.size > onlinePlayers(room).length / 2) {
        game.skipped = true;
        game.phase = "voting";
      }
      finishVotingIfReady(room);
      if (
        game.phase === "results" &&
        onlinePlayers(room).length >= 3 &&
        onlinePlayers(room).every((onlinePlayer) => onlinePlayer.ready)
      ) {
        beginRound(room);
      } else {
        broadcastRoom(room);
      }
    } else {
      broadcastRoom(room);
    }

    socket.emit("room-left");
    if (onlinePlayers(room).length === 0) rooms.delete(room.code);
    broadcastPublicRooms();
  });

  socket.on("start-game", () => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    if (player.id !== room.hostId) return sendError(socket, "Only the host can start the game.");
    if (onlinePlayers(room).length < 3) return sendError(socket, "At least 3 players are needed to start.");
    if (room.game) return sendError(socket, "The game has already started.");
    beginRound(room);
    broadcastPublicRooms();
  });

  socket.on("skip-vote", () => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    const game = room.game;
    if (!game || game.phase !== "active") return;
    if (game.skipVotes.has(player.id)) game.skipVotes.delete(player.id);
    else game.skipVotes.add(player.id);

    if (game.skipVotes.size > onlinePlayers(room).length / 2) {
      game.skipped = true;
      game.phase = "voting";
    }
    broadcastRoom(room);
  });

  socket.on("open-vote", () => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    if (!room.game || room.game.phase !== "active") return;
    if (player.online) room.game.phase = "voting";
    broadcastRoom(room);
  });

  socket.on("cast-vote", ({ targetId } = {}) => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    const game = room.game;
    if (!game || game.phase !== "voting") return;
    if (typeof targetId !== "string" || targetId === player.id) return sendError(socket, "Choose another player to vote for.");
    if (!room.players.has(targetId) || !room.players.get(targetId).online) return sendError(socket, "Choose a player who is still connected.");
    game.votes.set(player.id, targetId);
    updateVoteTally(game);
    finishVotingIfReady(room);
    broadcastRoom(room);
  });

  socket.on("next-round-ready", () => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    if (!room.game || room.game.phase !== "results") return;
    player.ready = !player.ready;
    const activePlayers = onlinePlayers(room);
    if (activePlayers.length >= 3 && activePlayers.every((activePlayer) => activePlayer.ready)) {
      beginRound(room);
      return;
    }
    broadcastRoom(room);
  });

  socket.on("disconnect", () => {
    const found = findPlayer(socket);
    if (!found) return;
    const { room, player } = found;
    if (player.socketId !== socket.id) return;
    player.online = false;
    player.socketId = null;
    if (room.hostId === player.id) {
      room.hostId = onlinePlayers(room)[0]?.id || room.hostId;
    }
    finishVotingIfReady(room);
    if (room.game?.phase === "active" && room.game.skipVotes.size > onlinePlayers(room).length / 2) {
      room.game.skipped = true;
      room.game.phase = "voting";
    }
    if (
      room.game?.phase === "results" &&
      onlinePlayers(room).length >= 3 &&
      onlinePlayers(room).every((onlinePlayer) => onlinePlayer.ready)
    ) {
      beginRound(room);
      return;
    }
    broadcastRoom(room);
    broadcastPublicRooms();
    if (onlinePlayers(room).length === 0) {
      setTimeout(() => {
        if (onlinePlayers(room).length === 0) {
          rooms.delete(room.code);
          broadcastPublicRooms();
        }
      }, 30 * 60 * 1000).unref();
    }
  });
});

server.listen(PORT, () => {
  console.log(`Impostor is ready at http://localhost:${PORT}`);
});
