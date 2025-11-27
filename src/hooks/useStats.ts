import { useState, useCallback } from 'react';
import type { GameStats } from '../game/types';

const MAX_RECENT_EPISODES = 50;

function createInitialStats(): GameStats {
  return {
    episode: 1,
    stepsThisEpisode: 0,
    hitsThisEpisode: 0,
    totalHits: 0,
    totalMisses: 0,
    bestRally: 0,
    recentEpisodeLengths: [],
  };
}

export function useStats() {
  const [stats, setStats] = useState<GameStats>(createInitialStats);

  const recordStep = useCallback(() => {
    setStats((prev) => ({
      ...prev,
      stepsThisEpisode: prev.stepsThisEpisode + 1,
    }));
  }, []);

  const recordHit = useCallback(() => {
    setStats((prev) => ({
      ...prev,
      hitsThisEpisode: prev.hitsThisEpisode + 1,
      totalHits: prev.totalHits + 1,
    }));
  }, []);

  const recordEpisodeEnd = useCallback(() => {
    setStats((prev) => {
      const newRecentLengths = [
        ...prev.recentEpisodeLengths,
        prev.stepsThisEpisode,
      ].slice(-MAX_RECENT_EPISODES);

      return {
        ...prev,
        episode: prev.episode + 1,
        stepsThisEpisode: 0,
        hitsThisEpisode: 0,
        totalMisses: prev.totalMisses + 1,
        bestRally: Math.max(prev.bestRally, prev.stepsThisEpisode),
        recentEpisodeLengths: newRecentLengths,
      };
    });
  }, []);

  const resetStats = useCallback(() => {
    setStats(createInitialStats());
  }, []);

  const averageEpisodeLength =
    stats.recentEpisodeLengths.length > 0
      ? Math.round(
          stats.recentEpisodeLengths.reduce((a, b) => a + b, 0) /
            stats.recentEpisodeLengths.length
        )
      : 0;

  const hitRate =
    stats.totalHits + stats.totalMisses > 0
      ? Math.round(
          (stats.totalHits / (stats.totalHits + stats.totalMisses)) * 100
        )
      : 0;

  return {
    stats,
    recordStep,
    recordHit,
    recordEpisodeEnd,
    resetStats,
    averageEpisodeLength,
    hitRate,
  };
}

