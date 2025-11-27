export interface GameState {
  paddle: { y: number; height: number };
  ball: { x: number; y: number; vx: number; vy: number; radius: number };
  arena: { width: number; height: number };
  done: boolean;
}

export type Action = 'UP' | 'STAY' | 'DOWN';

export interface StepResult {
  nextState: GameState;
  reward: number;
  done: boolean;
  hit: boolean;
}

export interface GameStats {
  episode: number;
  stepsThisEpisode: number;
  hitsThisEpisode: number;
  totalHits: number;
  totalMisses: number;
  bestRally: number;
  recentEpisodeLengths: number[];
}
