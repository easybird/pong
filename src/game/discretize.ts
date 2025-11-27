import type { GameState } from './types';
import { ARENA_WIDTH, ARENA_HEIGHT, PADDLE_HEIGHT } from './constants';

// Number of buckets for discretization
const PADDLE_BUCKETS = 10;
const BALL_X_BUCKETS = 10;
const BALL_Y_BUCKETS = 10;
const VELOCITY_BUCKETS = 3; // -1, 0, +1 for direction

export interface DiscreteState {
  paddleY: number;
  ballX: number;
  ballY: number;
  ballVelX: number;
  ballVelY: number;
}

/**
 * Discretize a continuous value into buckets
 */
function discretize(value: number, min: number, max: number, buckets: number): number {
  const normalized = (value - min) / (max - min);
  const clamped = Math.max(0, Math.min(1, normalized));
  return Math.min(buckets - 1, Math.floor(clamped * buckets));
}

/**
 * Discretize velocity to direction: -1, 0, or +1
 */
function discretizeVelocity(velocity: number, threshold: number = 0.5): number {
  if (velocity < -threshold) return -1;
  if (velocity > threshold) return 1;
  return 0;
}

/**
 * Convert continuous game state to discrete state
 */
export function toDiscreteState(state: GameState): DiscreteState {
  const paddleMaxY = ARENA_HEIGHT - PADDLE_HEIGHT;
  
  return {
    paddleY: discretize(state.paddle.y, 0, paddleMaxY, PADDLE_BUCKETS),
    ballX: discretize(state.ball.x, 0, ARENA_WIDTH, BALL_X_BUCKETS),
    ballY: discretize(state.ball.y, 0, ARENA_HEIGHT, BALL_Y_BUCKETS),
    ballVelX: discretizeVelocity(state.ball.vx),
    ballVelY: discretizeVelocity(state.ball.vy),
  };
}

/**
 * Convert discrete state to string key for Q-table lookup
 */
export function stateToKey(discrete: DiscreteState): string {
  return `${discrete.paddleY}_${discrete.ballX}_${discrete.ballY}_${discrete.ballVelX}_${discrete.ballVelY}`;
}

/**
 * Convenience function: game state directly to key
 */
export function gameStateToKey(state: GameState): string {
  return stateToKey(toDiscreteState(state));
}

/**
 * Calculate the total number of possible discrete states
 * Useful for understanding state space size
 */
export function getStateSpaceSize(): number {
  return PADDLE_BUCKETS * BALL_X_BUCKETS * BALL_Y_BUCKETS * VELOCITY_BUCKETS * VELOCITY_BUCKETS;
}

