# Pong RL - Product Requirements Document

## 🎯 Vision

Build a **live, watchable reinforcement learning demo** where a Q-learning agent learns to play Pong in your browser. No Python, no cloud, no heavy ML frameworks—just pure TypeScript magic.

**The magic moment**: You open the app, hit "Train", and watch a paddle go from completely random flailing to actually tracking and hitting the ball. All happening live, right in front of you.

---

## 1. Goals & Non-Goals

### Goals
- ✅ Single-page React app that runs entirely in the browser
- ✅ Real-time visualization of an RL agent learning Pong
- ✅ Visible improvement over ~5-10 minutes of training
- ✅ Persistent "brain" that survives page reloads
- ✅ Simple, educational, and fun to watch

### Non-Goals
- ❌ Deep learning / neural networks (Q-table only)
- ❌ Server-side training or cloud services
- ❌ Multiplayer or online features
- ❌ Production-grade game physics
- ❌ Mobile optimization (desktop-first)

---

## 2. Core Features

### 2.1 The Game

A minimalist Pong variant optimized for RL training:

| Element | Specification |
|---------|---------------|
| **Playing Field** | Fixed-size arena (e.g., 400×300 logical units) |
| **Paddle** | Left side only, moves up/down in discrete steps |
| **Ball** | Bounces off top/bottom walls, scores if passes paddle |
| **Opponent** | None - ball just bounces off right wall |
| **Scoring** | +1 reward for hitting ball, -1 for missing, small positive for surviving |

**Why single-paddle?** Simpler state space = faster learning = more satisfying to watch.

### 2.2 The Agent (Q-Learning)

#### State Representation
Discretized state vector encoded as a string key:

```typescript
interface DiscreteState {
  paddleY: number;      // 0-9 (paddle position buckets)
  ballX: number;        // 0-9 (ball X position buckets)  
  ballY: number;        // 0-9 (ball Y position buckets)
  ballVelX: number;     // -1, 0, +1 (ball horizontal direction)
  ballVelY: number;     // -1, 0, +1 (ball vertical direction)
}
// Example key: "5_3_7_1_-1"
```

#### Actions
Three discrete actions:
- `UP` - Move paddle up
- `STAY` - Don't move
- `DOWN` - Move paddle down

#### Learning Parameters
| Parameter | Default | Description |
|-----------|---------|-------------|
| `α` (learning rate) | 0.1 | How quickly Q-values update |
| `γ` (discount factor) | 0.95 | Future reward importance |
| `ε` (exploration rate) | 1.0 → 0.01 | Random action probability |
| `ε decay` | 0.995 | Multiplied each episode |

#### Q-Update Rule
```
Q(s,a) ← Q(s,a) + α[r + γ·max(Q(s',a')) - Q(s,a)]
```

### 2.3 Training & Visualization

#### Real-Time Learning
- Game runs continuously while training is enabled
- Each game step:
  1. Agent observes state → selects action (ε-greedy)
  2. Environment executes action → returns reward + new state
  3. Q-table updates immediately
  4. UI renders current frame

#### Visual Feedback
- **Game canvas**: Live rendering of paddle + ball
- **Learning indicators**:
  - Current ε value (exploration rate)
  - Episode counter
  - Steps survived this episode
  - Q-table size (unique states seen)

#### Performance Metrics
| Metric | Description |
|--------|-------------|
| **Episode Length** | Steps before ball passes paddle |
| **Average Reward** | Rolling average over last 100 episodes |
| **Best Rally** | Longest episode ever achieved |
| **Hit Rate** | % of balls successfully returned |

Display as:
- Numeric values updating in real-time
- Simple sparkline chart of episode lengths
- Color-coded "improvement indicator" (red → yellow → green)

### 2.4 Controls & Modes

#### Play Modes
| Mode | Behavior |
|------|----------|
| **Train** | Agent plays + learns (Q-table updates) |
| **Watch** | Agent plays with frozen Q-table (no learning) |
| **Pause** | Everything frozen |

#### Speed Controls
- **1x** - Real-time, ~60 FPS, watchable
- **5x** - Faster, still visible
- **Max** - Skip rendering, run thousands of steps/second

#### Hyperparameter Controls
- ε slider (0.0 - 1.0) with current value display
- Toggle: "Auto-decay ε"
- Learning rate slider (0.01 - 0.5)
- Reset ε to initial value button

### 2.5 Persistence

#### Automatic Saving
- Q-table saved to `localStorage` every 50 episodes
- Metadata saved: episode count, best score, current ε

#### Manual Controls
| Action | Description |
|--------|-------------|
| **Reset Brain** | Clear Q-table, start fresh |
| **Export Brain** | Download Q-table as `.json` file |
| **Import Brain** | Upload previously exported brain |
| **Reset Stats** | Clear metrics, keep Q-table |

#### Data Structure
```typescript
interface PersistedBrain {
  version: string;
  qTable: Record<string, number[]>;  // state → [Q(up), Q(stay), Q(down)]
  metadata: {
    episodesTrained: number;
    bestEpisodeLength: number;
    currentEpsilon: number;
    totalSteps: number;
    createdAt: string;
    updatedAt: string;
  };
}
```

---

## 3. Technical Architecture

### 3.1 Tech Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | React 18+ | Familiar, component-based |
| **Language** | TypeScript | Type safety, better DX |
| **Bundler** | Vite | Fast, simple config |
| **Rendering** | HTML Canvas | Performant for game rendering |
| **Styling** | Tailwind CSS | Rapid UI development |
| **State** | React hooks + Context | Simple, no Redux needed |
| **Charts** | Lightweight (custom SVG or minimal lib) | Small bundle |
| **Storage** | localStorage | Browser-native, no setup |

### 3.2 Project Structure

```
pong/
├── src/
│   ├── game/
│   │   ├── types.ts           # Game state types
│   │   ├── constants.ts       # Game configuration
│   │   ├── physics.ts         # Ball movement, collisions
│   │   ├── state.ts           # State creation, reset
│   │   └── discretize.ts      # State → discrete buckets
│   │
│   ├── rl/
│   │   ├── types.ts           # RL types (QTable, etc.)
│   │   ├── qlearning.ts       # Q-table operations
│   │   ├── policy.ts          # Action selection (ε-greedy)
│   │   └── rewards.ts         # Reward calculation
│   │
│   ├── persistence/
│   │   ├── storage.ts         # localStorage operations
│   │   └── export.ts          # JSON import/export
│   │
│   ├── components/
│   │   ├── GameCanvas.tsx     # Canvas rendering
│   │   ├── ControlPanel.tsx   # Buttons, sliders
│   │   ├── StatsPanel.tsx     # Metrics display
│   │   ├── SparklineChart.tsx # Episode length chart
│   │   └── BrainManager.tsx   # Import/export UI
│   │
│   ├── hooks/
│   │   ├── useGameLoop.ts     # Main training loop
│   │   ├── useQTable.ts       # Q-table state management
│   │   └── useStats.ts        # Metrics tracking
│   │
│   ├── App.tsx                # Main layout
│   └── main.tsx               # Entry point
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── PRD.md
```

### 3.3 Key Interfaces

```typescript
// === GAME ===
interface GameState {
  paddle: { y: number; height: number };
  ball: { x: number; y: number; vx: number; vy: number; radius: number };
  arena: { width: number; height: number };
  score: number;
  done: boolean;
}

type Action = 'UP' | 'STAY' | 'DOWN';

interface StepResult {
  nextState: GameState;
  reward: number;
  done: boolean;
}

// === RL ===
type StateKey = string;  // e.g., "5_3_7_1_-1"
type QTable = Map<StateKey, number[]>;  // [Q(UP), Q(STAY), Q(DOWN)]

interface RLConfig {
  learningRate: number;      // α
  discountFactor: number;    // γ
  explorationRate: number;   // ε
  explorationDecay: number;
  minExploration: number;
}

// === STATS ===
interface TrainingStats {
  currentEpisode: number;
  currentSteps: number;
  episodeLengths: number[];      // last N episodes
  averageReward: number;
  bestEpisodeLength: number;
  totalHits: number;
  totalMisses: number;
  qTableSize: number;
}
```

### 3.4 Game Loop Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    MAIN LOOP (60fps)                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐ │
│  │  OBSERVE    │───▶│   DECIDE    │───▶│    ACT      │ │
│  │  (state)    │    │  (ε-greedy) │    │   (step)    │ │
│  └─────────────┘    └─────────────┘    └─────────────┘ │
│         │                                     │         │
│         │                                     ▼         │
│         │           ┌─────────────┐    ┌─────────────┐ │
│         │           │   LEARN     │◀───│   REWARD    │ │
│         │           │  (Q-update) │    │  (compute)  │ │
│         │           └─────────────┘    └─────────────┘ │
│         │                  │                           │
│         │                  ▼                           │
│         │           ┌─────────────┐                    │
│         └──────────▶│   RENDER    │                    │
│                     │  (canvas)   │                    │
│                     └─────────────┘                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 4. User Experience

### 4.1 First-Time User Flow

```
1. User opens app
   └─▶ Check localStorage for existing brain
       ├─▶ Found: Load Q-table, show "Loaded brain (X episodes trained)"
       └─▶ Not found: Initialize empty Q-table, show "Starting fresh"

2. User sees initial UI
   └─▶ Game canvas (ball stationary)
   └─▶ "Start Training" button prominently displayed
   └─▶ Stats panel showing zeros

3. User clicks "Start Training"
   └─▶ Ball launches
   └─▶ Agent plays (badly at first - high ε)
   └─▶ User watches paddle flail randomly
   └─▶ After ~30 seconds, paddle starts tracking ball slightly
   └─▶ Stats update: episode count climbs, avg length improves

4. User adjusts speed to 5x
   └─▶ Training accelerates visibly
   └─▶ After few minutes, agent noticeably better

5. User switches to "Watch" mode
   └─▶ Learning pauses
   └─▶ Agent plays with current skill level
   └─▶ User appreciates improvement from random

6. User closes tab
   └─▶ Brain auto-saved
   └─▶ Next visit: picks up where left off
```

### 4.2 UI Layout

```
┌─────────────────────────────────────────────────────────┐
│  🏓 Pong RL                              [Export] [Reset]│
├─────────────────────────────────────────────────────────┤
│                                                         │
│   ┌─────────────────────────────────────────────────┐   │
│   │                                                 │   │
│   │                                                 │   │
│   │               GAME CANVAS                       │   │
│   │            (paddle + ball)                      │   │
│   │                                                 │   │
│   │                                                 │   │
│   └─────────────────────────────────────────────────┘   │
│                                                         │
│   ┌─────────────────────┐  ┌────────────────────────┐   │
│   │  CONTROLS           │  │  STATS                 │   │
│   │                     │  │                        │   │
│   │  [▶ Train] [⏸ Watch]│  │  Episode: 1,247       │   │
│   │                     │  │  Steps: 89            │   │
│   │  Speed: [1x][5x][⚡]│  │  Avg Length: 34.2     │   │
│   │                     │  │  Best: 156            │   │
│   │  ε: ════●══════ 0.23│  │  Hit Rate: 67%        │   │
│   │  □ Auto-decay       │  │  Q-States: 2,847      │   │
│   │                     │  │                        │   │
│   └─────────────────────┘  │  [═══════════════════] │   │
│                            │  Episode lengths ↑     │   │
│                            └────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 4.3 Visual Design

- **Theme**: Dark mode, matrix/retro vibe
- **Game canvas**: Black background, neon green/cyan elements
- **Typography**: Monospace for stats, clean sans-serif elsewhere
- **Accents**: Glowing effects on active elements
- **Animations**: Smooth stat transitions, subtle pulse on learning updates

---

## 5. Implementation Phases

### Phase 1: Core Game (Day 1)
- [ ] Project setup (Vite + React + TypeScript + Tailwind)
- [ ] Game types and constants
- [ ] Basic physics (ball movement, wall bouncing, paddle collision)
- [ ] Canvas rendering
- [ ] Manual paddle control (for testing physics)

### Phase 2: RL Agent (Day 1-2)
- [ ] State discretization
- [ ] Q-table implementation
- [ ] ε-greedy action selection
- [ ] Q-learning update rule
- [ ] Basic training loop integration

### Phase 3: UI & Controls (Day 2)
- [ ] Control panel (train/watch/pause)
- [ ] Speed controls
- [ ] Hyperparameter sliders
- [ ] Stats display

### Phase 4: Persistence (Day 2-3)
- [ ] localStorage save/load
- [ ] Auto-save logic
- [ ] Export/import JSON
- [ ] Reset functionality

### Phase 5: Polish (Day 3)
- [ ] Performance metrics chart
- [ ] Visual improvements
- [ ] Edge case handling
- [ ] README documentation

---

## 6. Success Criteria

### Must Have
- ✅ Agent visibly improves from random to competent within 5-10 minutes
- ✅ Training state persists across page reloads
- ✅ User can control training speed and exploration rate
- ✅ Clear visual feedback of agent's current performance

### Nice to Have
- ⭐ Episode length chart showing improvement trend
- ⭐ Export/import brain functionality
- ⭐ "Max speed" mode for rapid training
- ⭐ Sound effects for hits/misses

### Future Enhancements
- 🔮 Human vs Agent mode
- 🔮 Multiple difficulty levels
- 🔮 Pre-trained brain presets
- 🔮 Visualization of Q-table (heatmap of state values)
- 🔮 Comparison mode (train two agents with different hyperparameters)

---

## 7. Technical Considerations

### Performance
- Use `requestAnimationFrame` for smooth rendering
- Batch Q-table saves (not every step)
- Consider Web Workers for max-speed training (non-blocking UI)

### State Space Size
- With discretization: ~10 × 10 × 10 × 3 × 3 = 9,000 possible states
- Q-table memory: ~9,000 × 3 × 8 bytes ≈ 216 KB (manageable)

### Known Limitations
- Q-learning may struggle with fast ball speeds (increase discretization)
- Very long training times for complex behaviors
- localStorage has 5-10 MB limit (plenty for our Q-table)

---

## 8. Open Questions

1. **Ball speed**: Should ball speed increase over time to add difficulty?
2. **Reward shaping**: Should we reward "moving towards ball" or just hit/miss?
3. **Episode length cap**: Max steps before forced reset (prevent infinite rallies)?
4. **State space**: Include ball distance to paddle as additional feature?

---

*Document Version: 1.0*  
*Last Updated: November 2024*

