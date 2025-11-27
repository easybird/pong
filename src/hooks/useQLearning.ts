import { useState, useCallback, useRef } from 'react';
import type { GameState, Action } from '../game/types';
import {
  QTable,
  RLConfig,
  DEFAULT_CONFIG,
  selectAction,
  updateQ,
  getQValues,
  getAverageQValue,
} from '../rl/qlearning';
import { gameStateToKey } from '../game/discretize';

export interface LearningStep {
  stateKey: string;
  action: Action;
  reward: number;
  nextStateKey: string;
  explored: boolean;
  qValues: number[];
}

export interface UseQLearningReturn {
  qTable: QTable;
  config: RLConfig;
  selectAction: (state: GameState) => { action: Action; explored: boolean };
  learn: (state: GameState, action: Action, reward: number, nextState: GameState) => void;
  getExplorationRate: () => number;
  decayEpsilon: () => void;
  updateConfig: (updates: Partial<RLConfig>) => void;
  resetQTable: () => void;
  setQTable: (qTable: QTable) => void;
  getQTableSize: () => number;
  getAverageQ: () => number;
  lastStep: LearningStep | null;
  totalUpdates: number;
}

export function useQLearning(initialConfig?: Partial<RLConfig>): UseQLearningReturn {
  const [qTable, setQTable] = useState<QTable>(new Map());
  const [config, setConfig] = useState<RLConfig>({
    ...DEFAULT_CONFIG,
    ...initialConfig,
  });
  const [lastStep, setLastStep] = useState<LearningStep | null>(null);
  const totalUpdatesRef = useRef<number>(0);

  const selectActionForState = useCallback(
    (state: GameState): { action: Action; explored: boolean } => {
      const stateKey = gameStateToKey(state);
      const result = selectAction(qTable, stateKey, config.explorationRate);
      return result;
    },
    [qTable, config.explorationRate]
  );

  const learn = useCallback(
    (
      state: GameState,
      action: Action,
      reward: number,
      nextState: GameState
    ): void => {
      const stateKey = gameStateToKey(state);
      const nextStateKey = gameStateToKey(nextState);
      const qValues = getQValues(qTable, stateKey);

      // Update Q-table
      updateQ(qTable, stateKey, action, reward, nextStateKey, config);

      // Track learning step for visualization
      const explored = Math.random() < config.explorationRate;
      setLastStep({
        stateKey,
        action,
        reward,
        nextStateKey,
        explored,
        qValues: [...qValues], // Copy before update
      });

      totalUpdatesRef.current += 1;

      // Trigger re-render by updating Q-table reference
      setQTable(new Map(qTable));
    },
    [qTable, config]
  );

  const decayEpsilon = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      explorationRate: Math.max(
        prev.minExploration,
        prev.explorationRate * prev.explorationDecay
      ),
    }));
  }, []);

  const updateConfig = useCallback((updates: Partial<RLConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetQTable = useCallback(() => {
    setQTable(new Map());
    totalUpdatesRef.current = 0;
    setLastStep(null);
  }, []);

  const restoreQTable = useCallback((newQTable: QTable) => {
    setQTable(newQTable);
  }, []);

  const getQTableSize = useCallback(() => {
    return qTable.size;
  }, [qTable]);

  const getAverageQ = useCallback(() => {
    return getAverageQValue(qTable);
  }, [qTable]);

  return {
    qTable,
    config,
    selectAction: selectActionForState,
    learn,
    getExplorationRate: () => config.explorationRate,
    decayEpsilon,
    updateConfig,
    resetQTable,
    setQTable: restoreQTable,
    getQTableSize,
    getAverageQ,
    lastStep,
    totalUpdates: totalUpdatesRef.current,
  };
}

