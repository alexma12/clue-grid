# Clue Grid

A phone party game of one-word clues on a 5×5 word grid. Phones connect
peer-to-peer (WebRTC via PeerJS); the host's phone runs the game, so there is
no server or database.

- **Co-op (2–3 players):** everyone has their own secret map. Take turns giving
  a one-word clue and a number; find every target before the turns run out,
  and don't tap a bomb on the clue giver's map.
- **Teams (4–8 players):** ☀️ Sun vs 🌙 Moon. One clue giver per team sees the
  map. First team to find all its words wins; the bomb loses on the spot.
- Bots 🤖 can fill seats for testing.

```bash
npm install
npm run dev      # http://localhost:5173, phones on the same Wi-Fi can join
npm run build
```

Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).
