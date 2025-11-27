import { useState, useEffect, useRef, useCallback } from 'react';
import type { GameState, Action, GameStats } from '../game/types';
import { step } from '../game/physics';
import { createInitialState, resetBall } from '../game/state';
import { useKeyboardControls } from './useKeyboardControls';
import { useStats } from './useStats';
import type { FlashType } from '../components/GameCanvas';
import type { UseQLearningReturn } from './useQLearning';

export type GameMode = 'human' | 'train' | 'watch';

interface UseGameLoopReturn {
  gameState: GameState;
  isRunning: boolean;
  stats: GameStats;
  averageEpisodeLength: number;
  hitRate: number;
  ballSpeed: number;
  flash: FlashType;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

export function useGameLoop(
  speed: number = 1,
  mode: GameMode = 'human',
  rlAgent?: UseQLearningReturn
): UseGameLoopReturn {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [isRunning, setIsRunning] = useState(false);
  const [flash, setFlash] = useState<FlashType>(null);
  const humanAction = useKeyboardControls();
  const { stats, recordStep, recordHit, recordEpisodeEnd, resetStats, averageEpisodeLength, hitRate } = useStats();
  
  const frameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);
  const actionRef = useRef<Action>(humanAction);
  const flashTimeoutRef = useRef<number>();
  const prevStateRef = useRef<GameState | null>(null);
  const prevActionRef = useRef<Action | null>(null);

  // Update action based on mode
  useEffect(() => {
    if (mode === 'human') {
      actionRef.current = humanAction;
    } else if (mode === 'train' || mode === 'watch') {
      // Agent will select action in game loop
      actionRef.current = 'STAY'; // Default, will be overridden
    }
  }, [mode, humanAction]);

  const triggerFlash = useCallback((type: FlashType) => {
    setFlash(type);
    if (flashTimeoutRef.current) {
      clearTimeout(flashTimeoutRef.current);
    }
    flashTimeoutRef.current = window.setTimeout(() => {
      setFlash(null);
    }, type === 'miss' ? 300 : 100);
  }, []);

  const start = useCallback(() => {
    lastTimeRef.current = 0;
    accumulatedTimeRef.current = 0;
    prevStateRef.current = null;
    prevActionRef.current = null;
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
    }
  }, []);

  const reset = useCallback(() => {
    setGameState(createInitialState());
    setIsRunning(false);
    setFlash(null);
    lastTimeRef.current = 0;
    accumulatedTimeRef.current = 0;
    prevStateRef.current = null;
    prevActionRef.current = null;
    resetStats();
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
    }
    if (flashTimeoutRef.current) {
      clearTimeout(flashTimeoutRef.current);
    }
  }, [resetStats]);

  useEffect(() => {
    if (!isRunning) return;

    const frameRate = 60;
    const frameTime = 1000 / frameRate;
    const targetFrameTime = frameTime / speed;

    const gameLoop = (currentTime: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = currentTime;
      }

      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;
      accumulatedTimeRef.current += deltaTime;

      while (accumulatedTimeRef.current >= targetFrameTime) {
        setGameState((prevState) => {
          if (prevState.done) {
            // Learn from final miss if training
            if (mode === 'train' && rlAgent && prevStateRef.current && prevActionRef.current) {
              rlAgent.learn(
                prevStateRef.current,
                prevActionRef.current,
                -1, // Miss reward
                prevState
              );
            }

            triggerFlash('miss');
            recordEpisodeEnd();
            prevStateRef.current = null;
            prevActionRef.current = null;
            return resetBall(prevState);
          }

          // Select action based on mode
          let currentAction: Action;
          if (mode === 'human') {
            currentAction = actionRef.current;
          } else if (mode === 'train' || mode === 'watch') {
            if (rlAgent) {
              const result = rlAgent.selectAction(prevState);
              currentAction = result.action;
              actionRef.current = currentAction;
            } else {
              currentAction = 'STAY';
            }
          } else {
            currentAction = 'STAY';
          }

          // Step the game
          const result = step(prevState, currentAction);
          recordStep();

          // Learn from step if training (learn after step to get correct reward)
          if (mode === 'train' && rlAgent && prevStateRef.current && prevActionRef.current) {
            let reward = 0.01; // Default survival reward
            if (result.hit) {
              reward = 1; // Hit reward
            } else if (result.done) {
              reward = -1; // Miss reward
            }
            rlAgent.learn(
              prevStateRef.current,
              prevActionRef.current,
              reward,
              result.nextState
            );
          }
          
          if (result.hit) {
            triggerFlash('hit');
            recordHit();
          }

          // Store for next iteration
          prevStateRef.current = prevState;
          prevActionRef.current = currentAction;

          return result.nextState;
        });

        accumulatedTimeRef.current -= targetFrameTime;
      }

      frameRef.current = requestAnimationFrame(gameLoop);
    };

    frameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [isRunning, speed, mode, rlAgent, recordStep, recordHit, recordEpisodeEnd, triggerFlash]);

  // Calculate current ball speed
  const ballSpeed = Math.sqrt(
    gameState.ball.vx * gameState.ball.vx + gameState.ball.vy * gameState.ball.vy
  );

  return {
    gameState,
    isRunning,
    stats,
    averageEpisodeLength,
    hitRate,
    ballSpeed,
    flash,
    start,
    pause,
    reset,
  };
}
