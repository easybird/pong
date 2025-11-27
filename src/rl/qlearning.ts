import type { Action } from '../game/types';
import { gameStateToKey } from '../game/discretize';

export type QTable = Map<string, number[]>; // state key -> [Q(UP), Q(STAY), Q(DOWN)]

export interface RLConfig {
  learningRate: number;      // α
  discountFactor: number;     // γ
  explorationRate: number;    // ε
  explorationDecay: number;
  minExploration: number;
}

export const DEFAULT_CONFIG: RLConfig = {
  learningRate: 0.1,
  discountFactor: 0.95,
  explorationRate: 1.0,
  explorationDecay: 0.995,
  minExploration: 0.01,
};

/**
 * Get Q-values for a state. Returns zeros if state hasn't been seen.
 */
export function getQValues(qTable: QTable, stateKey: string): number[] {
  const values = qTable.get(stateKey);
  if (values) {
    return values;
  }
  // Initialize unseen state with zeros
  return [0, 0, 0];
}

/**
 * Convert action to index: UP=0, STAY=1, DOWN=2
 */
function actionToIndex(action: Action): number {
  switch (action) {
    case 'UP':
      return 0;
    case 'STAY':
      return 1;
    case 'DOWN':
      return 2;
  }
}

/**
 * Convert index to action: 0=UP, 1=STAY, 2=DOWN
 */
function indexToAction(index: number): Action {
  switch (index) {
    case 0:
      return 'UP';
    case 1:
      return 'STAY';
    case 2:
      return 'DOWN';
  }
}

/**
 * Select action using epsilon-greedy policy
 */
export function selectAction(
  qTable: QTable,
  stateKey: string,
  epsilon: number
): { action: Action; explored: boolean } {
  const qValues = getQValues(qTable, stateKey);

  // Explore: random action
  if (Math.random() < epsilon) {
    const randomIndex = Math.floor(Math.random() * 3);
    return {
      action: indexToAction(randomIndex),
      explored: true,
    };
  }

  // Exploit: best action
  const bestIndex = qValues.reduce(
    (maxIdx, val, idx) => (val > qValues[maxIdx] ? idx : maxIdx),
    0
  );
  return {
    action: indexToAction(bestIndex),
    explored: false,
  };
}

/**
 * Update Q-value using Q-learning rule:
 * Q(s,a) <- Q(s,a) + α[r + γ·max(Q(s',a')) - Q(s,a)]
 */
export function updateQ(
  qTable: QTable,
  stateKey: string,
  action: Action,
  reward: number,
  nextStateKey: string,
  config: RLConfig
): void {
  const qValues = getQValues(qTable, stateKey);
  const nextQValues = getQValues(qTable, nextStateKey);
  const actionIndex = actionToIndex(action);

  // max(Q(s',a'))
  const maxNextQ = Math.max(...nextQValues);

  // Current Q-value
  const currentQ = qValues[actionIndex];

  // Q-learning update
  const newQ =
    currentQ +
    config.learningRate * (reward + config.discountFactor * maxNextQ - currentQ);

  // Update Q-table
  qValues[actionIndex] = newQ;
  qTable.set(stateKey, qValues);
}

/**
 * Calculate average Q-value magnitude (useful for tracking learning progress)
 */
export function getAverageQValue(qTable: QTable): number {
  if (qTable.size === 0) return 0;

  let sum = 0;
  let count = 0;

  for (const qValues of qTable.values()) {
    for (const q of qValues) {
      sum += Math.abs(q);
      count++;
    }
  }

  return count > 0 ? sum / count : 0;
}

