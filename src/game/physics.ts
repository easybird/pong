import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  BALL_MAX_SPEED,
  BALL_SPEED_INCREMENT,
  PADDLE_SPEED,
  PADDLE_WIDTH,
  PADDLE_X,
} from "./constants";
import type { Action, GameState, StepResult } from "./types";

export function moveBall(state: GameState): GameState {
  return {
    ...state,
    ball: {
      ...state.ball,
      x: state.ball.x + state.ball.vx,
      y: state.ball.y + state.ball.vy,
    },
  };
}

export function checkWallCollision(state: GameState): GameState {
  let newState = { ...state };
  const ball = newState.ball;

  // Top wall collision
  if (ball.y - ball.radius <= 0) {
    newState = {
      ...newState,
      ball: {
        ...ball,
        y: ball.radius,
        vy: -ball.vy,
      },
    };
  }

  // Bottom wall collision
  if (ball.y + ball.radius >= ARENA_HEIGHT) {
    newState = {
      ...newState,
      ball: {
        ...ball,
        y: ARENA_HEIGHT - ball.radius,
        vy: -ball.vy,
      },
    };
  }

  // Right wall collision
  if (ball.x + ball.radius >= ARENA_WIDTH) {
    newState = {
      ...newState,
      ball: {
        ...ball,
        x: ARENA_WIDTH - ball.radius,
        vx: -ball.vx,
      },
    };
  }

  return newState;
}

export function checkPaddleCollision(state: GameState): {
  state: GameState;
  hit: boolean;
} {
  const ball = state.ball;
  const paddle = state.paddle;

  // Check if ball is in paddle's x range
  const ballLeft = ball.x - ball.radius;
  const ballRight = ball.x + ball.radius;
  const paddleLeft = PADDLE_X;
  const paddleRight = PADDLE_X + PADDLE_WIDTH;

  if (ball.vx < 0 && ballLeft <= paddleRight && ballRight >= paddleLeft) {
    // Check if ball is in paddle's y range
    const ballTop = ball.y - ball.radius;
    const ballBottom = ball.y + ball.radius;
    const paddleTop = paddle.y;
    const paddleBottom = paddle.y + paddle.height;

    if (ballTop <= paddleBottom && ballBottom >= paddleTop) {
      // Calculate hit position on paddle (0 = top, 1 = bottom)
      const hitPosition = (ball.y - paddleTop) / paddle.height;

      // Reflect ball horizontally and increase speed
      const currentSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
      const newSpeed = Math.min(
        currentSpeed + BALL_SPEED_INCREMENT,
        BALL_MAX_SPEED
      );
      const speedMultiplier = newSpeed / currentSpeed;

      let newVx = -ball.vx * speedMultiplier;

      // Add angle variation based on hit position
      // Hit near edges adds more vertical velocity
      const angleVariation = (hitPosition - 0.5) * 2; // -1 to 1
      const newVy = (ball.vy + angleVariation * 2) * speedMultiplier;

      // Ensure ball is on the correct side of paddle
      const newX = paddleRight + ball.radius;

      return {
        state: {
          ...state,
          ball: {
            ...ball,
            x: newX,
            vx: newVx,
            vy: Math.max(-BALL_MAX_SPEED, Math.min(BALL_MAX_SPEED, newVy)),
          },
        },
        hit: true,
      };
    }
  }

  return { state, hit: false };
}

export function movePaddle(state: GameState, action: Action): GameState {
  let newY = state.paddle.y;

  if (action === "UP") {
    newY = Math.max(0, state.paddle.y - PADDLE_SPEED);
  } else if (action === "DOWN") {
    newY = Math.min(
      ARENA_HEIGHT - state.paddle.height,
      state.paddle.y + PADDLE_SPEED
    );
  }

  return {
    ...state,
    paddle: {
      ...state.paddle,
      y: newY,
    },
  };
}

export function step(state: GameState, action: Action): StepResult {
  // Move paddle first
  let newState = movePaddle(state, action);

  // Move ball
  newState = moveBall(newState);

  // Check collisions
  newState = checkWallCollision(newState);
  const { state: stateAfterPaddle, hit } = checkPaddleCollision(newState);
  newState = stateAfterPaddle;

  // Check if ball passed paddle (episode end)
  const done = newState.ball.x - newState.ball.radius < PADDLE_X;

  // Calculate reward
  let reward = 0;
  if (hit) {
    reward = 1; // Hit the ball
  } else if (done) {
    reward = -1; // Missed the ball
  } else {
    reward = 0.01; // Small reward for surviving
  }

  return {
    nextState: {
      ...newState,
      done,
    },
    reward,
    done,
    hit,
  };
}
