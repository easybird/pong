import type { GameState } from './types';
import {
  ARENA_WIDTH,
  ARENA_HEIGHT,
  PADDLE_HEIGHT,
  BALL_RADIUS,
  BALL_INITIAL_SPEED,
} from './constants';

export function createInitialState(): GameState {
  // Random vertical direction, but always moving right initially
  const angle = (Math.random() - 0.5) * Math.PI / 3; // -30 to +30 degrees
  const vx = Math.abs(Math.cos(angle)) * BALL_INITIAL_SPEED; // Always positive (right)
  const vy = Math.sin(angle) * BALL_INITIAL_SPEED;

  return {
    paddle: {
      y: (ARENA_HEIGHT - PADDLE_HEIGHT) / 2,
      height: PADDLE_HEIGHT,
    },
    ball: {
      x: ARENA_WIDTH / 2,
      y: ARENA_HEIGHT / 2,
      vx: vx,
      vy: vy,
      radius: BALL_RADIUS,
    },
    arena: {
      width: ARENA_WIDTH,
      height: ARENA_HEIGHT,
    },
    done: false,
  };
}

export function resetBall(state: GameState): GameState {
  // Random vertical direction, but always moving right initially
  const angle = (Math.random() - 0.5) * Math.PI / 3; // -30 to +30 degrees
  const vx = Math.abs(Math.cos(angle)) * BALL_INITIAL_SPEED; // Always positive (right)
  const vy = Math.sin(angle) * BALL_INITIAL_SPEED;

  return {
    ...state,
    ball: {
      x: ARENA_WIDTH / 2,
      y: ARENA_HEIGHT / 2,
      vx: vx,
      vy: vy,
      radius: BALL_RADIUS,
    },
    done: false,
  };
}

