(() => {
  const socket = io();
  const screen = document.querySelector("#screen");
  const toast = document.querySelector("#toast");
  const leaveButton = document.querySelector("#leave-room");
  const topbarNote = document.querySelector(".topbar-note");
  const languageSelect = document.querySelector("#language-select");
  const languageLabel = document.querySelector("#language-label");
  const footer = document.querySelector("#footer");
  const brandHome = document.querySelector("#brand-home");
  const qrDialog = document.querySelector("#qr-dialog");
  const qrImage = document.querySelector("#room-qr");
  const storageKeys = { playerId: "impostor-player-id", roomCode: "impostor-room-code", name: "impostor-player-name" };

  const translations = {
    en: {
      homeEyebrow: "THE PARTY GAME FOR EVERY PHONE",
      heroFirst: "One word.",
      heroSecond: "One impostor.",
      homeIntro: "Everyone gets the same secret word... except one player. Can you spot who's bluffing?",
      yourName: "Your name",
      namePlaceholder: "What should we call you?",
      createRoom: "Create a room",
      orJoin: "OR JOIN A ROOM",
      roomCode: "ROOM CODE",
      join: "Join",
      roomType: "Room visibility",
      privateRoom: "Private",
      privateRoomHint: "Only people with the room code can join.",
      publicRoom: "Public",
      publicRoomHint: "Anyone can find and join while the lobby is open.",
      publicRooms: "Public rooms",
      noPublicRooms: "No public rooms are open right now.",
      joinRoom: "Join room",
      roomPlayers: "{count} / {capacity} players",
      english: "English",
      greek: "Greek",
      qrInvite: "INVITE FRIENDS",
      qrTitle: "Scan to join",
      qrHint: "Scan this code with your phone camera to open the room.",
      copyInvite: "Copy invite link",
      close: "Close",
      inviteCopied: "Invite link copied.",
      secretStep: "01 / SECRET",
      secretStepText: "Get a word—or a sneaky hint if you're the impostor.",
      bluffStep: "02 / BLUFF",
      bluffStepText: "Talk it out. Figure out who's pretending.",
      voteStep: "03 / VOTE",
      voteStepText: "Vote for the impostor, then play another round.",
      lobby: "THE LOBBY",
      youreIn: "You're in.",
      copy: "Copy",
      copied: "Room code copied.",
      shareCode: "Share code: {code}",
      players: "Players",
      online: "{count} online",
      inviteFriends: "Invite your friends",
      host: "HOST",
      offline: "OFFLINE",
      ready: "READY",
      waiting: "WAITING",
      startGame: "Start game",
      needTwoFriends: "Invite at least 2 friends to get started.",
      readyToDeal: "Everyone's here? Deal the first word.",
      waitingHost: "Waiting for the host to start. You need at least 3 players.",
      round: "ROUND {number}",
      resultsRound: "ROUND {number} · RESULTS",
      discussionTime: "Discussion time",
      secretRole: "YOUR SECRET ROLE",
      impostorTitle: "You're the impostor.",
      impostorDescription: "Blend in. Your friends know the word—use this related word as your clue.",
      yourHint: "Your hint",
      keepHint: "Keep your hint to yourself.",
      inTheKnow: "You're in the know.",
      playerDescription: "Talk about the word without making it too obvious. Find the player who doesn't know it.",
      theWordIs: "The word is",
      dontShow: "Don't show this screen to anyone.",
      roleLoading: "Your private role is loading…",
      talkItOut: "Talk it out",
      playing: "{count} playing",
      talkHint: "Take turns giving a clue. Keep it subtle, and listen for anything suspicious.",
      removeSkipVote: "Remove skip vote",
      voteToSkip: "Vote to skip",
      skipVoteCount: "{count} vote",
      skipVotesCount: "{count} votes",
      endDiscussion: "End discussion & vote",
      skipHelp: "A majority moves everyone to the impostor vote.",
      timeToDecide: "TIME TO DECIDE",
      whoImpostor: "Who is the impostor?",
      choosePlayer: "Choose the player you think is bluffing. Votes stay private until everyone has voted.",
      skippedCallout: "The group voted to skip this word. Cast your impostor vote to finish the round.",
      impostorVoteHint: "You are the impostor. Vote for who you think suspects you.",
      lockVote: "Lock in my vote",
      privateVoteHint: "Only your vote is private. The results appear after all active players vote.",
      votesIn: "{votes} / {players} votes in",
      impostorWas: "THE IMPOSTOR WAS",
      noScores: "No scores, just bragging rights",
      skippedWord: "The group skipped this word, so it stays a secret.",
      didYouCatch: "Did you catch them bluffing?",
      secretWord: "The secret word",
      voteResults: "How the votes landed",
      voteCountOne: "{count} vote",
      voteCountMany: "{count} votes",
      voteCount: "{count} votes",
      noVotes: "No votes were cast.",
      impostorLabel: " · impostor",
      tie: "It was a tie!",
      waitingThree: "Waiting for 3 players",
      needThree: "At least 3 players must be connected to start another round.",
      readyNext: "Ready for next round",
      readyCheck: "You're ready ✓",
      readyStatus: "{ready} of {total} players ready. The next round starts when everyone is ready.",
      leaveRoom: "Leave room",
      footer: "A little bluffing. A lot of laughing.",
      description: "A quick, private-word party game for your phones.",
      homeLabel: "Impostor home",
      language: "Language",
      playTogether: "PLAY TOGETHER",
      addName: "Add your name first.",
      connecting: "Connection lost. Trying to reconnect…",
      cannotReach: "Can't reach the game server. Retrying…",
      roomEnded: "The room ended when the game server restarted. Start or join a new room.",
      roomMissing: "That room code wasn't found.",
      onlyHostLanguage: "Only the host can change the language.",
      chooseLanguage: "Choose a supported language.",
      notHost: "Only the host can start the game.",
      needThreePlayers: "At least 3 players are needed to start.",
      alreadyStarted: "The game has already started.",
      fullRoom: "This room is full (12 players max).",
      playerAlreadyConnected: "That player is already connected.",
      playerElsewhere: "This player is already connected in another tab.",
      roomUnavailable: "Your previous room is no longer available.",
      enterNameCreate: "Enter your name to create a room.",
      enterNameJoin: "Enter your name before joining.",
      chooseAnother: "Choose another player to vote for.",
      chooseOnline: "Choose a player who is still connected."
    },
    el: {
      homeEyebrow: "ΤΟ ΠΑΙΧΝΙΔΙ ΠΑΡΕΑΣ ΓΙΑ ΚΑΘΕ ΚΙΝΗΤΟ",
      heroFirst: "Μία λέξη.",
      heroSecond: "Ένας απατεώνας.",
      homeIntro: "Όλοι βλέπουν την ίδια μυστική λέξη... εκτός από έναν παίκτη. Θα καταλάβεις ποιος μπλοφάρει;",
      yourName: "Το όνομά σου",
      namePlaceholder: "Πώς να σε φωνάζουμε;",
      createRoom: "Δημιουργία δωματίου",
      orJoin: "Ή ΜΠΕΣ ΣΕ ΔΩΜΑΤΙΟ",
      roomCode: "ΚΩΔΙΚΟΣ ΔΩΜΑΤΙΟΥ",
      join: "Σύνδεση",
      roomType: "Ορατότητα δωματίου",
      privateRoom: "Ιδιωτικό",
      privateRoomHint: "Μπαίνουν μόνο όσοι έχουν τον κωδικό.",
      publicRoom: "Δημόσιο",
      publicRoomHint: "Όλοι μπορούν να το βρουν και να μπουν όσο περιμένει η παρέα.",
      publicRooms: "Δημόσια δωμάτια",
      noPublicRooms: "Δεν υπάρχουν ανοιχτά δημόσια δωμάτια αυτή τη στιγμή.",
      joinRoom: "Είσοδος στο δωμάτιο",
      roomPlayers: "{count} / {capacity} παίκτες",
      english: "Αγγλικά",
      greek: "Ελληνικά",
      qrInvite: "ΠΡΟΣΚΑΛΕΣΕ ΦΙΛΟΥΣ",
      qrTitle: "Σάρωσε για να μπεις",
      qrHint: "Σάρωσε τον κωδικό με την κάμερα του κινητού για να ανοίξεις το δωμάτιο.",
      copyInvite: "Αντιγραφή συνδέσμου",
      close: "Κλείσιμο",
      inviteCopied: "Ο σύνδεσμος πρόσκλησης αντιγράφηκε.",
      secretStep: "01 / ΜΥΣΤΙΚΟ",
      secretStepText: "Μάθε τη λέξη — ή μια πονηρή υπόδειξη αν είσαι ο απατεώνας.",
      bluffStep: "02 / ΜΠΛΟΦΑ",
      bluffStepText: "Συζητήστε και βρείτε ποιος προσποιείται.",
      voteStep: "03 / ΨΗΦΟΣ",
      voteStepText: "Ψηφίστε τον απατεώνα και παίξτε άλλον έναν γύρο.",
      lobby: "ΑΙΘΟΥΣΑ ΑΝΑΜΟΝΗΣ",
      youreIn: "Μπήκες!",
      copy: "Αντιγραφή",
      copied: "Ο κωδικός αντιγράφηκε.",
      shareCode: "Κοινοποίησε τον κωδικό: {code}",
      players: "Παίκτες",
      online: "{count} σε σύνδεση",
      inviteFriends: "Προσκάλεσε τους φίλους σου",
      host: "ΟΙΚΟΔΕΣΠΟΤΗΣ",
      offline: "ΕΚΤΟΣ ΣΥΝΔΕΣΗΣ",
      ready: "ΕΤΟΙΜΟΣ",
      waiting: "ΑΝΑΜΟΝΗ",
      startGame: "Έναρξη παιχνιδιού",
      needTwoFriends: "Προσκάλεσε τουλάχιστον 2 φίλους για να ξεκινήσετε.",
      readyToDeal: "Ήρθαν όλοι; Μοιράστε την πρώτη λέξη.",
      waitingHost: "Περιμένουμε τον οικοδεσπότη. Χρειάζονται τουλάχιστον 3 παίκτες.",
      round: "ΓΥΡΟΣ {number}",
      resultsRound: "ΓΥΡΟΣ {number} · ΑΠΟΤΕΛΕΣΜΑΤΑ",
      discussionTime: "Ώρα για συζήτηση",
      secretRole: "Ο ΜΥΣΤΙΚΟΣ ΣΟΥ ΡΟΛΟΣ",
      impostorTitle: "Είσαι ο απατεώνας.",
      impostorDescription: "Προσπάθησε να ταιριάξεις με τους άλλους. Ξέρουν τη λέξη — χρησιμοποίησε τη σχετική λέξη ως στοιχείο.",
      yourHint: "Η υπόδειξή σου",
      keepHint: "Μην αποκαλύψεις την υπόδειξή σου.",
      inTheKnow: "Εσύ ξέρεις τη λέξη.",
      playerDescription: "Μιλήστε για τη λέξη χωρίς να την αποκαλύψετε. Βρες ποιος δεν την ξέρει.",
      theWordIs: "Η λέξη είναι",
      dontShow: "Μην δείξεις αυτή την οθόνη σε κανέναν.",
      roleLoading: "Φορτώνεται ο μυστικός σου ρόλος…",
      talkItOut: "Συζητήστε",
      playing: "{count} παίκτες",
      talkHint: "Δώστε από ένα στοιχείο με τη σειρά. Μην είστε πολύ προφανείς και προσέξτε τις ύποπτες απαντήσεις.",
      removeSkipVote: "Ακύρωση ψήφου παράλειψης",
      voteToSkip: "Ψήφος παράλειψης",
      skipVoteCount: "{count} ψήφος",
      skipVotesCount: "{count} ψήφοι",
      endDiscussion: "Τέλος συζήτησης & ψήφος",
      skipHelp: "Με την πλειοψηφία ξεκινά η ψηφοφορία για τον απατεώνα.",
      timeToDecide: "ΩΡΑ ΝΑ ΑΠΟΦΑΣΙΣΕΙΣ",
      whoImpostor: "Ποιος είναι ο απατεώνας;",
      choosePlayer: "Διάλεξε ποιος πιστεύεις ότι μπλοφάρει. Οι ψήφοι μένουν κρυφές μέχρι να ψηφίσουν όλοι.",
      skippedCallout: "Η ομάδα παρέλειψε αυτή τη λέξη. Ψήφισε τον απατεώνα για να ολοκληρωθεί ο γύρος.",
      impostorVoteHint: "Είσαι ο απατεώνας. Ψήφισε ποιος νομίζεις ότι σε υποψιάζεται.",
      lockVote: "Καταχώριση ψήφου",
      privateVoteHint: "Μόνο η δική σου ψήφος είναι κρυφή. Τα αποτελέσματα θα εμφανιστούν μόλις ψηφίσουν όλοι.",
      votesIn: "{votes} / {players} ψήφισαν",
      impostorWas: "Ο ΑΠΑΤΕΩΝΑΣ ΗΤΑΝ",
      noScores: "Χωρίς βαθμολογία, μόνο περηφάνια",
      skippedWord: "Η ομάδα παρέλειψε αυτή τη λέξη, οπότε παραμένει μυστική.",
      didYouCatch: "Τον κατάλαβες να μπλοφάρει;",
      secretWord: "Η μυστική λέξη",
      voteResults: "Αποτελέσματα ψήφων",
      voteCountOne: "{count} ψήφος",
      voteCountMany: "{count} ψήφοι",
      voteCount: "{count} ψήφοι",
      noVotes: "Δεν δόθηκαν ψήφοι.",
      impostorLabel: " · απατεώνας",
      tie: "Ισοπαλία!",
      waitingThree: "Αναμονή για 3 παίκτες",
      needThree: "Χρειάζονται τουλάχιστον 3 συνδεδεμένοι παίκτες για τον επόμενο γύρο.",
      readyNext: "Έτοιμος για τον επόμενο γύρο",
      readyCheck: "Είσαι έτοιμος ✓",
      readyStatus: "{ready} από {total} παίκτες έτοιμοι. Ο επόμενος γύρος αρχίζει όταν ετοιμαστούν όλοι.",
      leaveRoom: "Έξοδος",
      footer: "Λίγη μπλόφα. Πολύ γέλιο.",
      description: "Ένα γρήγορο παιχνίδι λέξεων για να παίξετε με τα κινητά σας.",
      homeLabel: "Απατεώνας — αρχική",
      language: "Γλώσσα",
      playTogether: "ΠΑΙΞΤΕ ΜΑΖΙ",
      addName: "Γράψε πρώτα το όνομά σου.",
      connecting: "Η σύνδεση χάθηκε. Γίνεται επανασύνδεση…",
      cannotReach: "Δεν είναι δυνατή η σύνδεση με τον διακομιστή. Νέα προσπάθεια…",
      roomEnded: "Το δωμάτιο έκλεισε όταν επανεκκινήθηκε ο διακομιστής. Δημιούργησε ή μπες σε νέο δωμάτιο.",
      roomMissing: "Δεν βρέθηκε δωμάτιο με αυτόν τον κωδικό.",
      onlyHostLanguage: "Μόνο ο οικοδεσπότης μπορεί να αλλάξει τη γλώσσα.",
      chooseLanguage: "Επίλεξε μια διαθέσιμη γλώσσα.",
      notHost: "Μόνο ο οικοδεσπότης μπορεί να ξεκινήσει το παιχνίδι.",
      needThreePlayers: "Χρειάζονται τουλάχιστον 3 παίκτες για να ξεκινήσει το παιχνίδι.",
      alreadyStarted: "Το παιχνίδι έχει ήδη ξεκινήσει.",
      fullRoom: "Το δωμάτιο είναι γεμάτο (έως 12 παίκτες).",
      playerAlreadyConnected: "Αυτός ο παίκτης είναι ήδη συνδεδεμένος.",
      playerElsewhere: "Αυτός ο παίκτης είναι ήδη συνδεδεμένος σε άλλη καρτέλα.",
      roomUnavailable: "Το προηγούμενο δωμάτιό σου δεν είναι πλέον διαθέσιμο.",
      enterNameCreate: "Γράψε το όνομά σου για να δημιουργήσεις δωμάτιο.",
      enterNameJoin: "Γράψε το όνομά σου πριν συνδεθείς.",
      chooseAnother: "Διάλεξε κάποιον άλλο παίκτη για να ψηφίσεις.",
      chooseOnline: "Διάλεξε έναν παίκτη που είναι ακόμη συνδεδεμένος."
    }
  };

  let language = "en";
  let roomState = null;
  let publicRooms = [];
  let privateRole = null;
  let selectedVote = "";
  let toastTimer;
  let connectionError = "";
  const playerId = localStorage.getItem(storageKeys.playerId) || crypto.randomUUID();
  localStorage.setItem(storageKeys.playerId, playerId);

  function t(key, values = {}) {
    return (translations[language][key] || translations.en[key] || key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  }

  function voteCount(count) {
    return t(count === 1 ? "voteCountOne" : "voteCountMany", { count });
  }

  function setLanguage(nextLanguage) {
    language = nextLanguage === "el" ? "el" : "en";
    document.documentElement.lang = language;
    document.title = language === "el" ? "Απατεώνας — παιχνίδι παρέας" : "Impostor — a party game";
    languageLabel.textContent = t("language");
    languageSelect.value = language;
    languageSelect.disabled = Boolean(roomState && roomState.hostId !== playerId);
    topbarNote.innerHTML = `<span class="live-dot"></span> ${t("playTogether")}`;
    footer.textContent = t("footer");
    leaveButton.textContent = t("leaveRoom");
    brandHome.setAttribute("aria-label", t("homeLabel"));
    document.querySelector('meta[name="description"]').content = t("description");
    document.querySelector("#qr-eyebrow").textContent = t("qrInvite");
    document.querySelector("#qr-title").textContent = t("qrTitle");
    document.querySelector("#qr-hint").textContent = t("qrHint");
    document.querySelector("#copy-invite").textContent = t("copyInvite");
    document.querySelector("#close-qr").setAttribute("aria-label", t("close"));
    qrImage.alt = t("qrTitle");
  }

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
      showToast(t("addName"));
      document.querySelector("#player-name")?.focus();
      return;
    }
    localStorage.setItem(storageKeys.name, name);
    socket.emit(eventName, { ...payload, name, playerId });
  }

  function playerRow(player, options = {}) {
    const host = player.id === roomState.hostId ? `<span class="host-tag">${t("host")}</span>` : "";
    const status = options.ready
      ? `<span class="player-status">${player.ready ? t("ready") : t("waiting")}</span>`
      : player.online ? "" : `<span class="offline-tag">${t("offline")}</span>`;
    return `<div class="player-row">
      <span class="player-avatar">${escapeHtml(player.name.slice(0, 1).toUpperCase())}</span>
      <span class="player-name">${escapeHtml(player.name)}${host}</span>${status}
    </div>`;
  }

  function renderHome() {
    const savedName = escapeHtml(
      document.querySelector("#player-name")?.value || localStorage.getItem(storageKeys.name) || ""
    );
    const joinCode = escapeHtml(
      document.querySelector("#room-code")?.value || new URLSearchParams(location.search).get("join") || ""
    );
    const selectedVisibility = document.querySelector("#room-visibility")?.value || "private";
    const publicRoomRows = publicRooms.length
      ? publicRooms.map((room) => `<div class="public-room-row">
          <div class="public-room-info">
            <span class="public-room-code">${escapeHtml(room.code)}</span>
            <span class="public-room-meta">${t("roomPlayers", { count: room.playerCount, capacity: room.capacity })} · ${t(room.language === "el" ? "greek" : "english")}</span>
          </div>
          <button class="button small public-room-join" data-room-code="${escapeHtml(room.code)}" type="button">${t("joinRoom")}</button>
        </div>`).join("")
      : `<p class="public-room-empty">${t("noPublicRooms")}</p>`;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="home-content">
        <p class="eyebrow">${t("homeEyebrow")}</p>
        <h1>${t("heroFirst")}<br><span class="hero-accent">${t("heroSecond")}</span></h1>
        <p class="intro">${t("homeIntro")}</p>
        <div class="home-grid">
          <div class="form-panel">
            <label class="field-label" for="player-name">${t("yourName")}</label>
            <input id="player-name" class="input" maxlength="20" autocomplete="nickname" placeholder="${t("namePlaceholder")}" value="${savedName}">
            <label class="field-label" for="room-visibility" style="margin-top: 15px">${t("roomType")}</label>
            <select id="room-visibility" class="visibility-select">
              <option value="private" ${selectedVisibility === "private" ? "selected" : ""}>${t("privateRoom")}</option>
              <option value="public" ${selectedVisibility === "public" ? "selected" : ""}>${t("publicRoom")}</option>
            </select>
            <p id="visibility-help" class="visibility-help">${t(selectedVisibility === "public" ? "publicRoomHint" : "privateRoomHint")}</p>
            <button id="create-room" class="button" style="margin-top: 14px">${t("createRoom")} <span aria-hidden="true">→</span></button>
            <div class="divider">${t("orJoin")}</div>
            <form id="join-form" class="join-form">
              <input id="room-code" class="input code-input" maxlength="5" autocomplete="off" placeholder="${t("roomCode")}" aria-label="${t("roomCode")}" value="${joinCode}" required>
              <button class="button secondary" type="submit">${t("join")}</button>
            </form>
          </div>
          <div class="how-card">
            <div class="how-item"><span class="how-number">${t("secretStep")}</span><p>${t("secretStepText")}</p></div>
            <div class="how-item"><span class="how-number">${t("bluffStep")}</span><p>${t("bluffStepText")}</p></div>
            <div class="how-item"><span class="how-number">${t("voteStep")}</span><p>${t("voteStepText")}</p></div>
          </div>
        </div>
        <div class="room-card" style="margin-top: 14px">
          <div class="section-heading"><h3>${t("publicRooms")}</h3><span class="count-pill">${publicRooms.length}</span></div>
          <div class="public-room-list">${publicRoomRows}</div>
        </div>
      </div>`;
    document.querySelector("#create-room").addEventListener("click", () => emitWithName("create-room", {
      language,
      visibility: document.querySelector("#room-visibility").value
    }));
    document.querySelector("#room-visibility").addEventListener("change", (event) => {
      document.querySelector("#visibility-help").textContent = t(event.target.value === "public" ? "publicRoomHint" : "privateRoomHint");
    });
    document.querySelector("#join-form").addEventListener("submit", (event) => {
      event.preventDefault();
      emitWithName("join-room", { code: document.querySelector("#room-code").value });
    });
    document.querySelectorAll(".public-room-join").forEach((button) => {
      button.addEventListener("click", () => emitWithName("join-room", { code: button.dataset.roomCode }));
    });
  }

  function renderLobby() {
    const online = roomState.players.filter((player) => player.online).length;
    const isHost = roomState.hostId === playerId;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="room-content">
        <div class="room-heading">
          <div><p class="eyebrow">${t("lobby")}</p><h2>${t("youreIn")}</h2></div>
          <div class="room-code"><span class="code-display">${escapeHtml(roomState.code)}</span>
            <button id="copy-code" class="button small ghost" type="button" aria-label="${t("copy")}">${t("copy")}</button>
          </div>
        </div>
        <div class="room-card">
          <div class="section-heading"><h3>${t("players")}</h3><span class="count-pill">${t("online", { count: online })}</span></div>
          <div class="player-list">${roomState.players.map((player) => playerRow(player)).join("")}</div>
        </div>
        <div class="room-card code-share">
          <div><p>${t("inviteFriends")}</p><strong>${escapeHtml(roomState.code)}</strong></div>
          <span aria-hidden="true" style="font-size: 24px">✳</span>
        </div>
        ${isHost ? `<button id="show-qr" class="button secondary" style="margin-bottom: 14px" type="button">${t("qrInvite")}</button>` : ""}
        ${isHost
          ? `<button id="start-game" class="button" ${online < 3 ? "disabled" : ""}>${t("startGame")} <span aria-hidden="true">→</span></button>
             <p class="hint">${online < 3 ? t("needTwoFriends") : t("readyToDeal")}</p>`
          : `<p class="callout">${t("waitingHost")}</p>`}
      </div>`;
    document.querySelector("#copy-code").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(roomState.code);
        showToast(t("copied"));
      } catch {
        showToast(t("shareCode", { code: roomState.code }));
      }
    });
    document.querySelector("#show-qr")?.addEventListener("click", () => {
      qrImage.src = `/api/rooms/${encodeURIComponent(roomState.code)}/qr.svg`;
      qrDialog.showModal();
    });
    document.querySelector("#start-game")?.addEventListener("click", () => socket.emit("start-game"));
  }

  function renderActive() {
    const isImpostor = privateRole?.role === "impostor";
    const alreadyVotedToSkip = (roomState.skipVoteIds || []).includes(playerId);
    const roleCard = isImpostor
      ? `<div class="game-card role-card impostor-card">
          <div class="role-icon" aria-hidden="true">◉</div><p class="eyebrow" style="color:var(--violet)">${t("secretRole")}</p>
          <h2>${t("impostorTitle")}</h2><p class="role-description">${t("impostorDescription")}</p>
          <p class="secret-label">${t("yourHint")}</p><p class="secret-word">${escapeHtml(privateRole?.hint || "…")}</p>
          <p class="secret-note">${t("keepHint")}</p>
        </div>`
      : `<div class="game-card role-card">
          <div class="role-icon" aria-hidden="true">✦</div><p class="eyebrow">${t("secretRole")}</p>
          <h2>${t("inTheKnow")}</h2><p class="role-description">${t("playerDescription")}</p>
          <p class="secret-label">${t("theWordIs")}</p><p class="secret-word">${escapeHtml(privateRole?.word || "…")}</p>
          <p class="secret-note">${t("dontShow")}</p>
        </div>`;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="game-content">
        <div class="round-meta"><span class="round-badge">${t("round", { number: roomState.roundNumber })}</span><span class="round-status">${t("discussionTime")}</span></div>
        ${roleCard}
        <div class="room-card">
          <div class="section-heading"><h3>${t("talkItOut")}</h3><span class="count-pill">${t("playing", { count: roomState.players.filter((player) => player.online).length })}</span></div>
          <p class="hint" style="margin-top:0">${t("talkHint")}</p>
        </div>
        <div class="button-row">
          <button id="skip-vote" class="button ${alreadyVotedToSkip ? "secondary" : "danger"}" aria-pressed="${alreadyVotedToSkip}">${alreadyVotedToSkip ? t("removeSkipVote") : t("voteToSkip")} <span class="vote-count">${roomState.skipVotes}</span></button>
          <button id="open-vote" class="button">${t("endDiscussion")} →</button>
        </div>
        <p class="hint">${t(roomState.skipVotes === 1 ? "skipVoteCount" : "skipVotesCount", { count: roomState.skipVotes })} · ${t("skipHelp")}</p>
      </div>`;
    document.querySelector("#skip-vote").addEventListener("click", () => socket.emit("skip-vote"));
    document.querySelector("#open-vote").addEventListener("click", () => socket.emit("open-vote"));
    if (!privateRole) {
      document.querySelector(".role-card").innerHTML = `<p class="empty-state">${t("roleLoading")}</p>`;
    }
  }

  function renderVoting() {
    const others = roomState.players.filter((player) => player.online && player.id !== playerId);
    const voted = roomState.voteCount;
    screen.innerHTML = `${connectionError ? `<div class="connection-warning">${escapeHtml(connectionError)}</div>` : ""}
      <div class="game-content">
        <div class="round-meta"><span class="round-badge">${t("round", { number: roomState.roundNumber })}</span><span class="round-status">${t("votesIn", { votes: voted, players: roomState.players.filter((player) => player.online).length })}</span></div>
        <p class="eyebrow">${t("timeToDecide")}</p><h2>${t("whoImpostor")}</h2>
        <p class="intro" style="font-size:14px;margin-bottom:20px">${t("choosePlayer")}</p>
        ${roomState.skipped ? `<div class="callout">${t("skippedCallout")}</div>` : ""}
        ${privateRole?.role === "impostor" ? `<div class="callout" style="margin-bottom:14px">${t("impostorVoteHint")}</div>` : ""}
        <div class="vote-options">${others.map((player) => `<button class="vote-option ${selectedVote === player.id ? "selected" : ""}" data-player="${escapeHtml(player.id)}" type="button">
          <span class="player-avatar">${escapeHtml(player.name.slice(0, 1).toUpperCase())}</span><span class="player-name">${escapeHtml(player.name)}</span>${selectedVote === player.id ? '<span class="selected-mark">✓</span>' : ""}
        </button>`).join("")}</div>
        <button id="submit-vote" class="button" ${selectedVote ? "" : "disabled"}>${t("lockVote")}</button>
        <p class="hint">${t("privateVoteHint")}</p>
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
        <div class="round-meta"><span class="round-badge">${t("resultsRound", { number: roomState.roundNumber })}</span><span class="round-status">${t("noScores")}</span></div>
        <div class="game-card">
          <p class="eyebrow">${t("impostorWas")}</p><h2>${escapeHtml(impostor?.name || "—")}</h2>
          <p class="role-description" style="margin-bottom:0">${roomState.skipped ? t("skippedWord") : t("didYouCatch")}</p>
          ${roomState.skipped ? "" : `<div style="margin-top:22px"><p class="secret-label">${t("secretWord")}</p><p class="secret-word">${escapeHtml(roomState.word || "")}</p></div>`}
        </div>
        <div class="room-card">
          <div class="section-heading"><h3>${t("voteResults")}</h3><span class="count-pill">${voteCount(roomState.voteCount)}</span></div>
          ${rows.length ? `<div class="results-list">${rows.map((player) => `<div class="result-row ${Number(tally[player.id]) === maxVotes ? "vote-winner" : ""}">
            <span>${escapeHtml(player.name)}${player.id === roomState.impostorId ? t("impostorLabel") : ""}</span><span class="vote-total">${voteCount(tally[player.id])}</span>
          </div>`).join("")}</div>` : `<p class="hint">${t("noVotes")}</p>`}
          ${rows.length && rows.filter((player) => Number(tally[player.id]) === maxVotes).length > 1 ? `<p class="hint">${t("tie")}</p>` : ""}
        </div>
        <button id="ready-next" class="button ${ready ? "secondary" : ""}" ${totalOnline < 3 ? "disabled" : ""}>${totalOnline < 3 ? t("waitingThree") : ready ? t("readyCheck") : t("readyNext") + " →"}</button>
        <p class="wait-note">${totalOnline < 3 ? t("needThree") : t("readyStatus", { ready: readyCount, total: totalOnline })}</p>
      </div>`;
    document.querySelector("#ready-next").addEventListener("click", () => socket.emit("next-round-ready"));
  }

  function render() {
    setLanguage(roomState?.language || language);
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
    socket.emit("list-public-rooms");
    const code = localStorage.getItem(storageKeys.roomCode);
    if (code) socket.emit("resume-room", { code, playerId });
    else render();
  });

  socket.on("disconnect", () => {
    connectionError = t("connecting");
    render();
  });

  socket.on("connect_error", () => {
    connectionError = t("cannotReach");
    render();
  });

  socket.on("room-created", ({ code, playerId: returnedId }) => {
    localStorage.setItem(storageKeys.playerId, returnedId);
    localStorage.setItem(storageKeys.roomCode, code);
  });

  socket.on("room-joined", ({ code, playerId: returnedId }) => {
    localStorage.setItem(storageKeys.playerId, returnedId);
    localStorage.setItem(storageKeys.roomCode, code);
    history.replaceState(null, "", `${location.pathname}${location.hash}`);
  });

  socket.on("public-rooms", (rooms) => {
    publicRooms = rooms;
    if (!roomState) render();
  });

  socket.on("room-state", (state) => {
    const newRound = state.roundNumber !== roomState?.roundNumber;
    roomState = state;
    setLanguage(state.language);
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
    socket.emit("list-public-rooms");
    render();
  });

  socket.on("game-error", (message) => {
    if (message === "Your previous room is no longer available.") {
      roomState = null;
      privateRole = null;
      selectedVote = "";
      connectionError = t("roomEnded");
      localStorage.removeItem(storageKeys.roomCode);
      render();
      return;
    }
    const errorKeys = {
      "That room code wasn't found.": "roomMissing",
      "Only the host can change the language.": "onlyHostLanguage",
      "Choose a supported language.": "chooseLanguage",
      "Only the host can start the game.": "notHost",
      "At least 3 players are needed to start.": "needThreePlayers",
      "The game has already started.": "alreadyStarted",
      "This room is full (12 players max).": "fullRoom",
      "That player is already connected.": "playerAlreadyConnected",
      "This player is already connected in another tab.": "playerElsewhere",
      "Enter your name to create a room.": "enterNameCreate",
      "Enter your name before joining.": "enterNameJoin",
      "Choose another player to vote for.": "chooseAnother",
      "Choose a player who is still connected.": "chooseOnline"
    };
    showToast(t(errorKeys[message]) || message);
  });

  leaveButton.addEventListener("click", () => socket.emit("leave-room"));
  document.querySelector("#close-qr").addEventListener("click", () => qrDialog.close());
  qrDialog.addEventListener("click", (event) => {
    if (event.target === qrDialog) qrDialog.close();
  });
  document.querySelector("#copy-invite").addEventListener("click", async () => {
    const inviteUrl = new URL("/", location.href);
    inviteUrl.searchParams.set("join", roomState.code);
    try {
      await navigator.clipboard.writeText(inviteUrl.toString());
      showToast(t("inviteCopied"));
    } catch {
      showToast(inviteUrl.toString());
    }
  });
  languageSelect.addEventListener("change", () => {
    const nextLanguage = languageSelect.value;
    if (roomState) {
      if (roomState.hostId === playerId) socket.emit("set-language", { language: nextLanguage });
      return;
    }
    setLanguage(nextLanguage);
    render();
  });

  setLanguage(language);
  render();
})();
