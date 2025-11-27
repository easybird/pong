import { useState, useEffect, useRef, useCallback } from 'react';
import type { GameState, Action, GameStats } from '../game/types';
import { step } from '../game/physics';
import { createInitialState, resetBall } from '../game/state';
import { useKeyboardControls } from './useKeyboardControls';
import { useStats } from './useStats';
import type { FlashType } from '../components/GameCanvas';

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

export function useGameLoop(speed: number = 1): UseGameLoopReturn {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [isRunning, setIsRunning] = useState(false);
  const [flash, setFlash] = useState<FlashType>(null);
  const action = useKeyboardControls();
  const { stats, recordStep, recordHit, recordEpisodeEnd, resetStats, averageEpisodeLength, hitRate } = useStats();
  
  const frameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);
  const actionRef = useRef<Action>(action);
  const flashTimeoutRef = useRef<number>();

  // Keep action ref updated
  useEffect(() => {
    actionRef.current = action;
  }, [action]);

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
            triggerFlash('miss');
            recordEpisodeEnd();
            return resetBall(prevState);
          }

          const result = step(prevState, actionRef.current);
          recordStep();
          
          if (result.hit) {
            triggerFlash('hit');
            recordHit();
          }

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
  }, [isRunning, speed, recordStep, recordHit, recordEpisodeEnd, triggerFlash]);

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
