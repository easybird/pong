# Game Rules

## Arena
- 600×400 pixel playing field
- Single paddle on the left side
- Ball bounces off top, bottom, and right walls

## Actions
| Action | Effect |
|--------|--------|
| UP | Move paddle up 6px |
| STAY | Don't move |
| DOWN | Move paddle down 6px |

## Episode
- **Start**: Ball spawns at center, moves right at random angle
- **End**: Ball passes the paddle (miss = death)
- **Reset**: Ball respawns, paddle stays in place

## Rewards (for RL)
| Event | Reward |
|-------|--------|
| Hit ball | +1 |
| Miss ball | -1 |
| Survive frame | +0.01 |

## Difficulty Scaling
- Ball starts at speed 4
- Each paddle hit increases speed by 0.3
- Max speed: 12

## State Space (for RL)
```
Paddle Y:  10 buckets (0-9)
Ball X:    10 buckets (0-9)
Ball Y:    10 buckets (0-9)
Ball VelX: 3 values  (-1, 0, +1)
Ball VelY: 3 values  (-1, 0, +1)

Total: 9,000 discrete states
```

