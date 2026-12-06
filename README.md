# Impostor

A phone-friendly, real-time party game. One player is secretly the impostor; everyone else sees the same word. The impostor gets a related word as a clue.

The interface and word-and-hint deck are available in English and Greek. The host chooses the language, and it is shared with everyone in the room.

## Run locally

```sh
npm install
npm start
```

Open `http://localhost:3000` on a phone or computer. To play with friends on the same Wi-Fi, share the host computer's local network address and port `3000`.

## Play

- Create a room and share its five-character code. Rooms need at least three players and support up to twelve.
- Choose private rooms for invite-code access or public rooms that appear in the lobby browser until the game starts.
- Hosts can display a QR code or copy an invite link; scanning it opens the game with the room code filled in.
- Each player uses their own phone and gets a private role card.
- Discuss the word, vote to skip if you want to move on, or end the discussion and vote for the impostor.
- Once every connected player votes, reveal the results. The next round starts when everyone marks themselves ready.
- Use **Leave room** in the top bar to exit the current game.
- No score is kept. Each language has 1,140 unique word-and-hint cases, shuffled before repeating.

Rooms live in server memory and reset when the server restarts.

## Run tests

```sh
npm test
```
