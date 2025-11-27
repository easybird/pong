# Pong RL

A reinforcement learning demo where a Q-learning agent learns to play Pong in your browser.

📖 **[Game Rules](GAME_RULES.md)** - Complete game mechanics and RL setup

---

## Setup

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`

---

## Controls

- **Arrow Up** or **W** - Move paddle up
- **Arrow Down** or **S** - Move paddle down
- **Start/Pause** button - Toggle game running
- **Reset** button - Reset game to initial state
- **Speed** buttons - Control game speed (1x or 5x)

---

## Project Structure

```
src/
├── game/
│   ├── types.ts        # GameState, Action, StepResult
│   ├── constants.ts    # Arena size, speeds, etc.
│   ├── physics.ts      # step(), collision detection
│   ├── state.ts        # createInitialState(), resetBall()
│   └── discretize.ts   # State → Q-table key
├── components/
│   ├── GameCanvas.tsx  # Canvas rendering
│   └── StatsPanel.tsx  # Metrics display
├── hooks/
│   ├── useGameLoop.ts  # Main game loop
│   ├── useKeyboardControls.ts
│   └── useStats.ts     # Episode tracking
└── App.tsx
```

