(() => {
  const socket = io();
  const screen = document.querySelector("#screen");
  const toast = document.querySelector("#toast");
  const leaveButton = document.querySelector("#leave-room");
  const topbarNote = document.querySelector(".topbar-note");
  const storageKeys = { playerId: "impostor-player-id", roomCode: "impostor-room-code", name: "impostor-player-name" };

  let roomState = null;
  let privateRole = null;
  let selectedVote = "";
  let toastTimer;
  let connectionError = "";
  const playerId = localStorage.getItem(storageKeys.playerId) || crypto.randomUUID();
  localStorage.setItem(storageKeys.playerId, playerId);

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function currentName() {
    return document.querySelector("#player-name")?.value.trim() || localStorage.getItem(storageKeys.name) || "";
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  function emitWithName(eventName, payload = {}) {
    const name = currentName();
    if (!name) {
      showToast("Add your name first.");
      document.querySelector("#player-name")?.focus();
      return;
    }
    localStorage.setItem(storageKeys.name, name);
    socket.emit(eventName, { ...payload, name, playerId });
  }

  function playerRow(player, options = {}) {
    const host = player.id === roomState.hostId ? '<span class="host-tag">HOST</span>' : "";
    const status = options.ready
      ? `<span class="player-status">${player.ready ? "READY" : "WAITING"}</span>`
      : player.online ? "" : '<span class="offline-tag">OFFLINE</span>';
    return `<div class="player-row">
      <span class="player-avatar">${escapeHtml(player.name.slice(0, 1).toUpperCase())}</span>
      <span class="player-name">${escapeHtml(player.name)}${host}</span>${status}
    </div>`;
  }

  function renderHome() {
    const savedName = escapeHtml(localStorage.getItem(storageKeys.name) || "");
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="home-content">
        <p class="eyebrow">THE PARTY GAME FOR EVERY PHONE</p>
        <h1>One word.<br><span class="hero-accent">One impostor.</span></h1>
        <p class="intro">Everyone gets the same secret word... except one player. Can you spot who's bluffing?</p>
        <div class="home-grid">
          <div class="form-panel">
            <label class="field-label" for="player-name">Your name</label>
            <input id="player-name" class="input" maxlength="20" autocomplete="nickname" placeholder="What should we call you?" value="${savedName}">
            <button id="create-room" class="button" style="margin-top: 14px">Create a room <span aria-hidden="true">→</span></button>
            <div class="divider">OR JOIN A ROOM</div>
            <form id="join-form" class="join-form">
              <input id="room-code" class="input code-input" maxlength="5" autocomplete="off" placeholder="ROOM CODE" aria-label="Room code" required>
              <button class="button secondary" type="submit">Join</button>
            </form>
          </div>
          <div class="how-card">
            <div class="how-item"><span class="how-number">01 / SECRET</span><p>Get a word—or a sneaky hint if you're the impostor.</p></div>
            <div class="how-item"><span class="how-number">02 / BLUFF</span><p>Talk it out. Figure out who's pretending.</p></div>
            <div class="how-item"><span class="how-number">03 / VOTE</span><p>Vote for the impostor, then play another round.</p></div>
          </div>
        </div>
      </div>`;
    document.querySelector("#create-room").addEventListener("click", () => emitWithName("create-room"));
    document.querySelector("#join-form").addEventListener("submit", (event) => {
      event.preventDefault();
      emitWithName("join-room", { code: document.querySelector("#room-code").value });
    });
  }

  function renderLobby() {
    const online = roomState.players.filter((player) => player.online).length;
    const isHost = roomState.hostId === playerId;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="room-content">
        <div class="room-heading">
          <div><p class="eyebrow">THE LOBBY</p><h2>You're in.</h2></div>
          <div class="room-code"><span class="code-display">${escapeHtml(roomState.code)}</span>
            <button id="copy-code" class="button small ghost" type="button" aria-label="Copy room code">Copy</button>
          </div>
        </div>
        <div class="room-card">
          <div class="section-heading"><h3>Players</h3><span class="count-pill">${online} online</span></div>
          <div class="player-list">${roomState.players.map((player) => playerRow(player)).join("")}</div>
        </div>
        <div class="room-card code-share">
          <div><p>Invite your friends</p><strong>${escapeHtml(roomState.code)}</strong></div>
          <span aria-hidden="true" style="font-size: 24px">✳</span>
        </div>
        ${isHost
          ? `<button id="start-game" class="button" ${online < 3 ? "disabled" : ""}>Start game <span aria-hidden="true">→</span></button>
             <p class="hint">${online < 3 ? "Invite at least 2 friends to get started." : "Everyone's here? Deal the first word."}</p>`
          : '<p class="callout">Waiting for the host to start. You need at least 3 players.</p>'}
      </div>`;
    document.querySelector("#copy-code").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(roomState.code);
        showToast("Room code copied.");
      } catch {
        showToast(`Share code: ${roomState.code}`);
      }
    });
    document.querySelector("#start-game")?.addEventListener("click", () => socket.emit("start-game"));
  }

  function renderActive() {
    const isImpostor = privateRole?.role === "impostor";
    const alreadyVotedToSkip = (roomState.skipVoteIds || []).includes(playerId);
    const roleCard = isImpostor
      ? `<div class="game-card role-card impostor-card">
          <div class="role-icon" aria-hidden="true">◉</div><p class="eyebrow" style="color:var(--violet)">YOUR SECRET ROLE</p>
          <h2>You're the impostor.</h2><p class="role-description">Blend in. Your friends know the word—use this related word as your clue.</p>
          <p class="secret-label">Your hint</p><p class="secret-word">${escapeHtml(privateRole?.hint || "…")}</p>
          <p class="secret-note">Keep your hint to yourself.</p>
        </div>`
      : `<div class="game-card role-card">
          <div class="role-icon" aria-hidden="true">✦</div><p class="eyebrow">YOUR SECRET ROLE</p>
          <h2>You're in the know.</h2><p class="role-description">Talk about the word without making it too obvious. Find the player who doesn't know it.</p>
          <p class="secret-label">The word is</p><p class="secret-word">${escapeHtml(privateRole?.word || "…")}</p>
          <p class="secret-note">Don't show this screen to anyone.</p>
        </div>`;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="game-content">
        <div class="round-meta"><span class="round-badge">ROUND ${roomState.roundNumber}</span><span class="round-status">Discussion time</span></div>
        ${roleCard}
        <div class="room-card">
          <div class="section-heading"><h3>Talk it out</h3><span class="count-pill">${roomState.players.filter((player) => player.online).length} playing</span></div>
          <p class="hint" style="margin-top:0">Take turns giving a clue. Keep it subtle, and listen for anything suspicious.</p>
        </div>
        <div class="button-row">
          <button id="skip-vote" class="button ${alreadyVotedToSkip ? "secondary" : "danger"}" aria-pressed="${alreadyVotedToSkip}">${alreadyVotedToSkip ? "Remove skip vote" : "Vote to skip"} <span class="vote-count">${roomState.skipVotes}</span></button>
          <button id="open-vote" class="button">End discussion &amp; vote →</button>
        </div>
        <p class="hint">${roomState.skipVotes} ${roomState.skipVotes === 1 ? "vote" : "votes"} to skip. A majority moves everyone to the impostor vote.</p>
      </div>`;
    document.querySelector("#skip-vote").addEventListener("click", () => socket.emit("skip-vote"));
    document.querySelector("#open-vote").addEventListener("click", () => socket.emit("open-vote"));
    if (!privateRole) {
      document.querySelector(".role-card").innerHTML = '<p class="empty-state">Your private role is loading…</p>';
    }
  }

  function renderVoting() {
    const others = roomState.players.filter((player) => player.online && player.id !== playerId);
    const voted = roomState.voteCount;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="game-content">
        <div class="round-meta"><span class="round-badge">ROUND ${roomState.roundNumber}</span><span class="round-status">${voted} / ${roomState.players.filter((player) => player.online).length} votes in</span></div>
        <p class="eyebrow">TIME TO DECIDE</p><h2>Who is the impostor?</h2>
        <p class="intro" style="font-size:14px;margin-bottom:20px">Choose the player you think is bluffing. Votes stay private until everyone has voted.</p>
        ${roomState.skipped ? '<div class="callout">The group voted to skip this word. Cast your impostor vote to finish the round.</div>' : ""}
        ${privateRole?.role === "impostor" ? '<div class="callout" style="margin-bottom:14px">You are the impostor. Vote for who you think suspects you.</div>' : ""}
        <div class="vote-options">${others.map((player) => `<button class="vote-option ${selectedVote === player.id ? "selected" : ""}" data-player="${escapeHtml(player.id)}" type="button">
          <span class="player-avatar">${escapeHtml(player.name.slice(0, 1).toUpperCase())}</span><span class="player-name">${escapeHtml(player.name)}</span>${selectedVote === player.id ? '<span class="selected-mark">✓</span>' : ""}
        </button>`).join("")}</div>
        <button id="submit-vote" class="button" ${selectedVote ? "" : "disabled"}>Lock in my vote</button>
        <p class="hint">Only your vote is private. The results appear after all active players vote.</p>
      </div>`;
    document.querySelectorAll(".vote-option").forEach((option) => option.addEventListener("click", () => {
      selectedVote = option.dataset.player;
      render();
    }));
    document.querySelector("#submit-vote").addEventListener("click", () => {
      if (selectedVote) socket.emit("cast-vote", { targetId: selectedVote });
    });
  }

  function renderResults() {
    const tally = roomState.voteTally || {};
    const maxVotes = Math.max(0, ...Object.values(tally));
    const rows = roomState.players.filter((player) => Number(tally[player.id] || 0) > 0);
    const impostor = roomState.players.find((player) => player.id === roomState.impostorId);
    const me = roomState.players.find((player) => player.id === playerId);
    const ready = me?.ready;
    const readyCount = roomState.players.filter((player) => player.online && player.ready).length;
    const totalOnline = roomState.players.filter((player) => player.online).length;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="game-content">
        <div class="round-meta"><span class="round-badge">ROUND ${roomState.roundNumber} · RESULTS</span><span class="round-status">No scores, just bragging rights</span></div>
        <div class="game-card">
          <p class="eyebrow">THE IMPOSTOR WAS</p><h2>${escapeHtml(impostor?.name || "Unknown")}</h2>
          <p class="role-description" style="margin-bottom:0">${roomState.skipped ? "The group skipped this word, so it stays a secret." : "Did you catch them bluffing?"}</p>
          ${roomState.skipped ? "" : `<div style="margin-top:22px"><p class="secret-label">The secret word</p><p class="secret-word">${escapeHtml(roomState.word || "")}</p></div>`}
        </div>
        <div class="room-card">
          <div class="section-heading"><h3>How the votes landed</h3><span class="count-pill">${roomState.voteCount} votes</span></div>
          ${rows.length ? `<div class="results-list">${rows.map((player) => `<div class="result-row ${Number(tally[player.id]) === maxVotes ? "vote-winner" : ""}">
            <span>${escapeHtml(player.name)}${player.id === roomState.impostorId ? " · impostor" : ""}</span><span class="vote-total">${tally[player.id]} ${tally[player.id] === 1 ? "vote" : "votes"}</span>
          </div>`).join("")}</div>` : '<p class="hint">No votes were cast.</p>'}
          ${rows.length && rows.filter((player) => Number(tally[player.id]) === maxVotes).length > 1 ? '<p class="hint">It was a tie!</p>' : ""}
        </div>
        <button id="ready-next" class="button ${ready ? "secondary" : ""}" ${totalOnline < 3 ? "disabled" : ""}>${totalOnline < 3 ? "Waiting for 3 players" : ready ? "You're ready ✓" : "Ready for next round →"}</button>
        <p class="wait-note">${totalOnline < 3 ? "At least 3 players must be connected to start another round." : `${readyCount} of ${totalOnline} players ready. The next round starts when everyone is ready.`}</p>
      </div>`;
    document.querySelector("#ready-next").addEventListener("click", () => socket.emit("next-round-ready"));
  }

  function render() {
    leaveButton.hidden = !roomState;
    topbarNote.hidden = Boolean(roomState);
    if (!roomState) return renderHome();
    if (roomState.phase === "lobby") return renderLobby();
    if (roomState.phase === "voting") return renderVoting();
    if (roomState.phase === "results") return renderResults();
    renderActive();
  }

  socket.on("connect", () => {
    connectionError = "";
    const code = localStorage.getItem(storageKeys.roomCode);
    if (code) socket.emit("resume-room", { code, playerId });
    else render();
  });

  socket.on("disconnect", () => {
    connectionError = "Connection lost. Trying to reconnect…";
    render();
  });

  socket.on("connect_error", () => {
    connectionError = "Can't reach the game server. Retrying…";
    render();
  });

  socket.on("room-created", ({ code, playerId: returnedId }) => {
    localStorage.setItem(storageKeys.playerId, returnedId);
    localStorage.setItem(storageKeys.roomCode, code);
  });

  socket.on("room-joined", ({ code, playerId: returnedId }) => {
    localStorage.setItem(storageKeys.playerId, returnedId);
    localStorage.setItem(storageKeys.roomCode, code);
  });

  socket.on("room-state", (state) => {
    const newRound = state.roundNumber !== roomState?.roundNumber;
    roomState = state;
    if (newRound) {
      selectedVote = "";
      if (privateRole?.roundNumber !== state.roundNumber) privateRole = null;
    }
    localStorage.setItem(storageKeys.roomCode, state.code);
    render();
  });

  socket.on("private-role", (role) => {
    privateRole = role;
    if (roomState) render();
  });

  socket.on("room-left", () => {
    roomState = null;
    privateRole = null;
    selectedVote = "";
    connectionError = "";
    localStorage.removeItem(storageKeys.roomCode);
    render();
  });

  socket.on("game-error", (message) => {
    if (message === "Your previous room is no longer available.") {
      roomState = null;
      privateRole = null;
      selectedVote = "";
      connectionError = "The room ended when the game server restarted. Start or join a new room.";
      localStorage.removeItem(storageKeys.roomCode);
      render();
      return;
    }
    showToast(message);
  });

  leaveButton.addEventListener("click", () => socket.emit("leave-room"));

  render();
})();
