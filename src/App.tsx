import { useState, useEffect, useCallback } from "react";
import GameCanvas from "./components/GameCanvas";
import StatsPanel from "./components/StatsPanel";
import LearningPanel from "./components/LearningPanel";
import PerformanceChart from "./components/PerformanceChart";
import { useGameLoop, type GameMode } from "./hooks/useGameLoop";
import { useQLearning } from "./hooks/useQLearning";
import { ARENA_WIDTH, ARENA_HEIGHT } from "./game/constants";
import {
  loadBrain,
  getQTableFromBrain,
  saveBrain,
  clearBrain,
  exportBrainAsJSON,
  importBrainFromJSON,
} from "./rl/persistence";

function App() {
  const [speed, setSpeed] = useState(1);
  const [mode, setMode] = useState<GameMode>("human");
  const [autoDecay, setAutoDecay] = useState(true);

  // Initialize RL agent
  const rlAgent = useQLearning();

  const {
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
  } = useGameLoop(speed, mode, mode !== "human" ? rlAgent : undefined);

  // Load saved brain on mount
  useEffect(() => {
    const saved = loadBrain();
    if (saved) {
      const qTable = getQTableFromBrain(saved);
      rlAgent.setQTable(qTable);
      rlAgent.updateConfig(saved.config);
      console.log("Loaded brain:", saved.metadata);
    }
  }, []);

  // Auto-save every 50 episodes
  useEffect(() => {
    if (mode === "train" && stats.episode > 0 && stats.episode % 50 === 0) {
      saveBrain(rlAgent.qTable, rlAgent.config, {
        episodesTrained: stats.episode,
        bestEpisodeLength: stats.bestRally,
        currentEpsilon: rlAgent.getExplorationRate(),
        totalSteps: rlAgent.totalUpdates,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }, [stats.episode, stats.bestRally, mode, rlAgent]);

  // Decay epsilon after each episode if auto-decay is enabled
  useEffect(() => {
    if (mode === "train" && autoDecay && stats.episode > 1) {
      rlAgent.decayEpsilon();
    }
  }, [stats.episode, mode, autoDecay]);

  const handleResetBrain = useCallback(() => {
    if (confirm("Reset Q-table? This cannot be undone.")) {
      rlAgent.resetQTable();
      clearBrain();
    }
  }, [rlAgent]);

  const handleExportBrain = useCallback(() => {
    const json = exportBrainAsJSON(rlAgent.qTable, rlAgent.config, {
      episodesTrained: stats.episode,
      bestEpisodeLength: stats.bestRally,
      currentEpsilon: rlAgent.getExplorationRate(),
      totalSteps: rlAgent.totalUpdates,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pong-brain-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [rlAgent, stats]);

  const handleImportBrain = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const json = event.target?.result as string;
          const brain = importBrainFromJSON(json);
          if (brain) {
            const qTable = getQTableFromBrain(brain);
            rlAgent.setQTable(qTable);
            rlAgent.updateConfig(brain.config);
            alert("Brain imported successfully!");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, [rlAgent]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8">
      <h1 className="text-4xl font-bold mb-8 text-cyan-400 text-center">
        🏓 Pong RL
      </h1>

      <div className="max-w-7xl mx-auto">
        {/* Top row: Game canvas and panels */}
        <div className="flex gap-6 items-start mb-6">
          <div className="flex flex-col items-center">
            <GameCanvas
              gameState={gameState}
              width={ARENA_WIDTH}
              height={ARENA_HEIGHT}
              score={stats.totalHits}
              hitsThisEpisode={stats.hitsThisEpisode}
              flash={flash}
            />

            {/* Controls */}
            <div className="flex flex-col items-center gap-4 mt-6 w-full">
              <div className="flex gap-4">
                <button
                  onClick={isRunning ? pause : start}
                  className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors"
                >
                  {isRunning ? "⏸ Pause" : "▶ Start"}
                </button>
                <button
                  onClick={reset}
                  className="px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
                >
                  🔄 Reset
                </button>
              </div>

              {/* Mode toggle */}
              <div className="flex gap-2">
                {(["human", "train", "watch"] as GameMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      mode === m
                        ? "bg-cyan-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>

              {/* Speed controls */}
              <div className="flex items-center gap-4">
                <label className="text-sm text-gray-400">Speed:</label>
                <div className="flex gap-2">
                  {[1, 2, 5, 10, 50, 100].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpeed(s)}
                      className={`px-4 py-1 rounded ${
                        speed === s
                          ? "bg-cyan-600 text-white"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      {s >= 50 ? `${s}x⚡` : `${s}x`}
                    </button>
                  ))}
                </div>
              </div>

              {/* RL Controls (only in train/watch mode) */}
              {(mode === "train" || mode === "watch") && (
                <div className="w-full max-w-md space-y-3 bg-gray-800 p-4 rounded-lg">
                  <div>
                    <label className="text-sm text-gray-400 flex justify-between mb-1">
                      <span>
                        Epsilon (ε): {rlAgent.getExplorationRate().toFixed(3)}
                      </span>
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={autoDecay}
                          onChange={(e) => setAutoDecay(e.target.checked)}
                        />
                        Auto-decay
                      </label>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={rlAgent.getExplorationRate()}
                      onChange={(e) =>
                        rlAgent.updateConfig({
                          explorationRate: parseFloat(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 flex justify-between mb-1">
                      <span>
                        Learning Rate (α):{" "}
                        {rlAgent.config.learningRate.toFixed(2)}
                      </span>
                    </label>
                    <input
                      type="range"
                      min="0.01"
                      max="0.5"
                      step="0.01"
                      value={rlAgent.config.learningRate}
                      onChange={(e) =>
                        rlAgent.updateConfig({
                          learningRate: parseFloat(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-gray-700">
                    <button
                      onClick={handleResetBrain}
                      className="px-3 py-1 bg-red-700 hover:bg-red-600 rounded text-sm"
                    >
                      Reset Brain
                    </button>
                    <button
                      onClick={handleExportBrain}
                      className="px-3 py-1 bg-blue-700 hover:bg-blue-600 rounded text-sm"
                    >
                      Export
                    </button>
                    <button
                      onClick={handleImportBrain}
                      className="px-3 py-1 bg-green-700 hover:bg-green-600 rounded text-sm"
                    >
                      Import
                    </button>
                  </div>
                </div>
              )}

              {mode === "human" && (
                <p className="text-sm text-gray-500 mt-2">
                  Use ↑↓ arrow keys or W/S to control the paddle
                </p>
              )}
            </div>
          </div>

          {/* Side panels */}
          <div className="flex gap-4">
            <StatsPanel
              stats={stats}
              averageEpisodeLength={averageEpisodeLength}
              hitRate={hitRate}
              ballSpeed={ballSpeed}
            />
            {(mode === "train" || mode === "watch") && (
              <LearningPanel
                lastStep={rlAgent.lastStep}
                qTableSize={rlAgent.getQTableSize()}
                totalUpdates={rlAgent.totalUpdates}
                epsilon={rlAgent.getExplorationRate()}
                averageQ={rlAgent.getAverageQ()}
              />
            )}
          </div>
        </div>

        {/* Performance chart */}
        {(mode === "train" || mode === "watch") && (
          <PerformanceChart episodeLengths={stats.recentEpisodeLengths} />
        )}
      </div>
    </div>
  );
}

export default App;
