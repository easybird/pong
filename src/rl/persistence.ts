import type { QTable, RLConfig } from './qlearning';

export interface PersistedBrain {
  version: string;
  qTable: Record<string, number[]>; // Converted from Map for JSON
  config: RLConfig;
  metadata: {
    episodesTrained: number;
    bestEpisodeLength: number;
    currentEpsilon: number;
    totalSteps: number;
    createdAt: string;
    updatedAt: string;
  };
}

const STORAGE_KEY = 'pong-rl-brain';
const CURRENT_VERSION = '1.0';

/**
 * Convert Q-table Map to plain object for JSON serialization
 */
function qTableToObject(qTable: QTable): Record<string, number[]> {
  const obj: Record<string, number[]> = {};
  for (const [key, values] of qTable.entries()) {
    obj[key] = values;
  }
  return obj;
}

/**
 * Convert plain object back to Q-table Map
 */
function objectToQTable(obj: Record<string, number[]>): QTable {
  const qTable = new Map<string, number[]>();
  for (const [key, values] of Object.entries(obj)) {
    qTable.set(key, values);
  }
  return qTable;
}

/**
 * Save Q-table and metadata to localStorage
 */
export function saveBrain(
  qTable: QTable,
  config: RLConfig,
  metadata: PersistedBrain['metadata']
): void {
  try {
    const brain: PersistedBrain = {
      version: CURRENT_VERSION,
      qTable: qTableToObject(qTable),
      config,
      metadata: {
        ...metadata,
        updatedAt: new Date().toISOString(),
      },
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(brain));
  } catch (error) {
    console.error('Failed to save brain:', error);
  }
}

/**
 * Load Q-table and metadata from localStorage
 */
export function loadBrain(): PersistedBrain | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const brain: PersistedBrain = JSON.parse(stored);

    // Validate structure
    if (!brain.qTable || !brain.config || !brain.metadata) {
      console.warn('Invalid brain format, ignoring');
      return null;
    }

    return brain;
  } catch (error) {
    console.error('Failed to load brain:', error);
    return null;
  }
}

/**
 * Get Q-table from persisted brain
 */
export function getQTableFromBrain(brain: PersistedBrain): QTable {
  return objectToQTable(brain.qTable);
}

/**
 * Clear saved brain from localStorage
 */
export function clearBrain(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Export brain as JSON string (for download)
 */
export function exportBrainAsJSON(
  qTable: QTable,
  config: RLConfig,
  metadata: PersistedBrain['metadata']
): string {
  const brain: PersistedBrain = {
    version: CURRENT_VERSION,
    qTable: qTableToObject(qTable),
    config,
    metadata: {
      ...metadata,
      updatedAt: new Date().toISOString(),
    },
  };
  return JSON.stringify(brain, null, 2);
}

/**
 * Import brain from JSON string (from upload)
 */
export function importBrainFromJSON(json: string): PersistedBrain | null {
  try {
    const brain: PersistedBrain = JSON.parse(json);

    // Validate structure
    if (!brain.qTable || !brain.config || !brain.metadata) {
      throw new Error('Invalid brain format');
    }

    return brain;
  } catch (error) {
    console.error('Failed to import brain:', error);
    return null;
  }
}

