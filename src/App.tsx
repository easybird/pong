import { useState } from "react";
import GameCanvas from "./components/GameCanvas";
import StatsPanel from "./components/StatsPanel";
import { useGameLoop } from "./hooks/useGameLoop";
import { ARENA_WIDTH, ARENA_HEIGHT } from "./game/constants";

function App() {
  const [speed, setSpeed] = useState(1);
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
  } = useGameLoop(speed);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-8 text-cyan-400">🏓 Pong RL</h1>

      <div className="flex gap-8 items-start">
        <div className="flex flex-col items-center">
          <GameCanvas
            gameState={gameState}
            width={ARENA_WIDTH}
            height={ARENA_HEIGHT}
            score={stats.totalHits}
            hitsThisEpisode={stats.hitsThisEpisode}
            flash={flash}
          />

          <div className="flex flex-col items-center gap-4 mt-6">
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

            <div className="flex items-center gap-4">
              <label className="text-sm text-gray-400">Speed:</label>
              <div className="flex gap-2">
                {[1, 2, 5].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-4 py-1 rounded ${
                      speed === s
                        ? "bg-cyan-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Use ↑↓ arrow keys or W/S to control the paddle
            </p>
          </div>
        </div>

        <StatsPanel
          stats={stats}
          averageEpisodeLength={averageEpisodeLength}
          hitRate={hitRate}
          ballSpeed={ballSpeed}
        />
      </div>
    </div>
  );
}

export default App;
