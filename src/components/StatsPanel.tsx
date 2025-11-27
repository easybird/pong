import type { GameStats } from '../game/types';

interface StatsPanelProps {
  stats: GameStats;
  averageEpisodeLength: number;
  hitRate: number;
  ballSpeed: number;
}

export default function StatsPanel({
  stats,
  averageEpisodeLength,
  hitRate,
  ballSpeed,
}: StatsPanelProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 min-w-[200px]">
      <h2 className="text-lg font-bold text-cyan-400 mb-3 border-b border-gray-700 pb-2">
        Stats
      </h2>
      <div className="space-y-2 text-sm font-mono">
        <StatRow label="Episode" value={stats.episode} />
        <StatRow label="Steps" value={stats.stepsThisEpisode} />
        <StatRow label="Hits (this)" value={stats.hitsThisEpisode} highlight />
        <div className="border-t border-gray-700 my-2" />
        <StatRow label="Total Hits" value={stats.totalHits} />
        <StatRow label="Total Misses" value={stats.totalMisses} />
        <StatRow label="Hit Rate" value={`${hitRate}%`} highlight={hitRate > 50} />
        <div className="border-t border-gray-700 my-2" />
        <StatRow label="Best Rally" value={stats.bestRally} highlight />
        <StatRow label="Avg Length" value={averageEpisodeLength} />
        <StatRow label="Ball Speed" value={ballSpeed.toFixed(1)} />
      </div>
      
      {stats.episode > 10 && (
        <div className="mt-4 p-2 bg-gray-900 rounded text-xs">
          <div className="text-gray-400 mb-1">Learning Progress:</div>
          <div className="text-white">
            {averageEpisodeLength < 20 && "🔴 Early exploration"}
            {averageEpisodeLength >= 20 && averageEpisodeLength < 50 && "🟡 Learning basics"}
            {averageEpisodeLength >= 50 && averageEpisodeLength < 100 && "🟢 Getting better!"}
            {averageEpisodeLength >= 100 && "✨ Skilled agent"}
          </div>
        </div>
      )}
      
      {stats.recentEpisodeLengths.length > 0 && (
        <div className="mt-4">
          <div className="text-xs text-gray-500 mb-1">Recent episodes:</div>
          <Sparkline data={stats.recentEpisodeLengths} />
        </div>
      )}
    </div>
  );
}

function StatRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-400">{label}:</span>
      <span className={highlight ? 'text-green-400' : 'text-white'}>{value}</span>
    </div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  if (data.length === 0) return null;

  const max = Math.max(...data, 1);
  const width = 180;
  const height = 40;
  const barWidth = Math.max(2, width / data.length - 1);

  return (
    <svg width={width} height={height} className="bg-gray-900 rounded">
      {data.map((value, i) => {
        const barHeight = (value / max) * (height - 4);
        const x = (i / data.length) * width;
        const y = height - barHeight - 2;
        const isRecent = i >= data.length - 5;

        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={barWidth}
            height={barHeight}
            fill={isRecent ? '#22d3ee' : '#4b5563'}
            rx={1}
          />
        );
      })}
    </svg>
  );
}

