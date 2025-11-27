interface PerformanceChartProps {
  episodeLengths: number[];
  maxEpisodes?: number;
}

const ROLLING_WINDOW = 20;
const MAX_DISPLAY_EPISODES = 200;

export default function PerformanceChart({
  episodeLengths,
  maxEpisodes = MAX_DISPLAY_EPISODES,
}: PerformanceChartProps) {
  if (episodeLengths.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <h2 className="text-lg font-bold text-cyan-400 mb-3 border-b border-gray-700 pb-2">
          Performance
        </h2>
        <div className="text-gray-500 text-sm h-48 flex items-center justify-center">
          <div className="text-center">
            <div className="mb-2">No training data yet</div>
            <div className="text-xs">
              Start training to see episode length over time
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Take last N episodes
  const displayData = episodeLengths.slice(-maxEpisodes);
  const maxValue = Math.max(...displayData, 1);
  const minValue = Math.min(...displayData, 0);

  // Calculate rolling average
  const rollingAverages: number[] = [];
  for (let i = 0; i < displayData.length; i++) {
    const start = Math.max(0, i - ROLLING_WINDOW + 1);
    const window = displayData.slice(start, i + 1);
    const avg = window.reduce((a, b) => a + b, 0) / window.length;
    rollingAverages.push(avg);
  }

  const width = 800;
  const height = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const xScale = (index: number) =>
    padding.left + (index / (displayData.length - 1 || 1)) * chartWidth;
  const yScale = (value: number) =>
    padding.top +
    chartHeight -
    ((value - minValue) / (maxValue - minValue || 1)) * chartHeight;

  // Generate path for episode lengths
  const episodePath = displayData
    .map((value, i) => {
      const x = xScale(i);
      const y = yScale(value);
      return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    })
    .join(' ');

  // Generate path for rolling average
  const averagePath = rollingAverages
    .map((value, i) => {
      const x = xScale(i);
      const y = yScale(value);
      return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    })
    .join(' ');

  // Color gradient based on episode index
  const getColor = (index: number) => {
    const ratio = index / displayData.length;
    if (ratio < 0.33) return '#ef4444'; // Red (early)
    if (ratio < 0.66) return '#f59e0b'; // Orange (middle)
    return '#22c55e'; // Green (recent)
  };

  const currentAvg = rollingAverages[rollingAverages.length - 1];
  const initialAvg = rollingAverages[Math.min(ROLLING_WINDOW - 1, rollingAverages.length - 1)];
  const improvement = currentAvg > initialAvg ? ((currentAvg - initialAvg) / initialAvg * 100) : 0;

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex justify-between items-start mb-3 border-b border-gray-700 pb-2">
        <h2 className="text-lg font-bold text-cyan-400">Performance</h2>
        <div className="text-right text-sm">
          <div className="text-gray-400">Latest avg: <span className="text-white font-semibold">{currentAvg.toFixed(1)}</span> steps</div>
          {improvement > 0 && displayData.length > ROLLING_WINDOW && (
            <div className="text-green-400 text-xs">↑ {improvement.toFixed(0)}% improvement</div>
          )}
        </div>
      </div>
      <div className="text-xs text-gray-400 mb-2">
        Episode length over time • Last {displayData.length} episodes • Green = recent
      </div>
      <svg width={width} height={height} className="bg-gray-900 rounded">
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding.top + chartHeight - ratio * chartHeight;
          return (
            <line
              key={ratio}
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke="#333333"
              strokeWidth={1}
            />
          );
        })}

        {/* Y-axis labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const value = minValue + ratio * (maxValue - minValue);
          const y = padding.top + chartHeight - ratio * chartHeight;
          return (
            <text
              key={ratio}
              x={padding.left - 10}
              y={y + 4}
              fill="#666666"
              fontSize="10"
              textAnchor="end"
            >
              {Math.round(value)}
            </text>
          );
        })}

        {/* Episode length line (colored segments) */}
        {displayData.map((value, i) => {
          if (i === 0) return null;
          const x1 = xScale(i - 1);
          const y1 = yScale(displayData[i - 1]);
          const x2 = xScale(i);
          const y2 = yScale(value);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={getColor(i)}
              strokeWidth={2}
            />
          );
        })}

        {/* Rolling average line */}
        <path
          d={averagePath}
          fill="none"
          stroke="#22d3ee"
          strokeWidth={2}
          strokeDasharray="5,5"
        />

        {/* X-axis */}
        <line
          x1={padding.left}
          y1={height - padding.bottom}
          x2={width - padding.right}
          y2={height - padding.bottom}
          stroke="#666666"
          strokeWidth={1}
        />

        {/* Legend */}
        <g transform={`translate(${width - padding.right - 150}, ${padding.top + 10})`}>
          <line x1={0} y1={0} x2={20} y2={0} stroke="#22c55e" strokeWidth={2} />
          <text x={25} y={4} fill="#ffffff" fontSize="10">
            Episode length
          </text>
          <line
            x1={0}
            y1={15}
            x2={20}
            y2={15}
            stroke="#22d3ee"
            strokeWidth={2}
            strokeDasharray="5,5"
          />
          <text x={25} y={19} fill="#ffffff" fontSize="10">
            Avg ({ROLLING_WINDOW})
          </text>
        </g>
      </svg>
    </div>
  );
}

