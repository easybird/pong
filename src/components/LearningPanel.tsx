import type { LearningStep } from '../hooks/useQLearning';
import type { DiscreteState } from '../game/discretize';
import { stateToKey } from '../game/discretize';

interface LearningPanelProps {
  lastStep: LearningStep | null;
  qTableSize: number;
  totalUpdates: number;
  epsilon: number;
  averageQ: number;
}

export default function LearningPanel({
  lastStep,
  qTableSize,
  totalUpdates,
  epsilon,
  averageQ,
}: LearningPanelProps) {
  const parseStateKey = (key: string): DiscreteState | null => {
    const parts = key.split('_');
    if (parts.length !== 5) return null;
    return {
      paddleY: parseInt(parts[0], 10),
      ballX: parseInt(parts[1], 10),
      ballY: parseInt(parts[2], 10),
      ballVelX: parseInt(parts[3], 10),
      ballVelY: parseInt(parts[4], 10),
    };
  };

  const formatAction = (action: string): string => {
    return action.charAt(0) + action.slice(1).toLowerCase();
  };

  const formatReward = (reward: number): string => {
    if (reward > 0) return `+${reward.toFixed(2)}`;
    return reward.toFixed(2);
  };

  const discreteState = lastStep ? parseStateKey(lastStep.stateKey) : null;

  return (
    <div className="bg-gray-800 rounded-lg p-4 min-w-[280px]">
      <h2 className="text-lg font-bold text-cyan-400 mb-3 border-b border-gray-700 pb-2">
        Learning
      </h2>

      {lastStep ? (
        <div className="space-y-3 text-sm font-mono">
          <div>
            <div className="text-gray-400 text-xs mb-1">Current State</div>
            {discreteState ? (
              <div className="text-white space-y-1">
                <div>Paddle Y: {discreteState.paddleY}</div>
                <div>Ball X: {discreteState.ballX}, Y: {discreteState.ballY}</div>
                <div>
                  Vel: ({discreteState.ballVelX > 0 ? '+' : ''}
                  {discreteState.ballVelX}, {discreteState.ballVelY > 0 ? '+' : ''}
                  {discreteState.ballVelY})
                </div>
              </div>
            ) : (
              <div className="text-gray-500 text-xs">{lastStep.stateKey}</div>
            )}
          </div>

          <div className="border-t border-gray-700 pt-2">
            <div className="text-gray-400 text-xs mb-1">Action</div>
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold">
                {formatAction(lastStep.action)}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded ${
                  lastStep.explored
                    ? 'bg-yellow-900 text-yellow-300'
                    : 'bg-green-900 text-green-300'
                }`}
              >
                {lastStep.explored ? 'explore' : 'exploit'}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-700 pt-2">
            <div className="text-gray-400 text-xs mb-1">Q-Values</div>
            <div className="space-y-1">
              {['UP', 'STAY', 'DOWN'].map((action, idx) => {
                const qValue = lastStep.qValues[idx];
                const isSelected = action === lastStep.action;
                return (
                  <div
                    key={action}
                    className={`flex justify-between items-center ${
                      isSelected ? 'text-cyan-400 font-semibold' : 'text-gray-300'
                    }`}
                  >
                    <span>{action}:</span>
                    <span>{qValue.toFixed(3)}</span>
                    {isSelected && <span className="text-cyan-400 ml-2">←</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-gray-700 pt-2">
            <div className="text-gray-400 text-xs mb-1">Reward</div>
            <div
              className={`text-lg font-semibold ${
                lastStep.reward > 0
                  ? 'text-green-400'
                  : lastStep.reward < 0
                  ? 'text-red-400'
                  : 'text-gray-400'
              }`}
            >
              {formatReward(lastStep.reward)}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-gray-500 text-sm">Waiting for training to start...</div>
      )}

      <div className="border-t border-gray-700 mt-4 pt-3 space-y-2 text-sm">
        <StatRow label="Q-Table Size" value={qTableSize.toLocaleString()} />
        <StatRow label="Total Updates" value={totalUpdates.toLocaleString()} />
        <StatRow label="Epsilon (ε)" value={epsilon.toFixed(3)} />
        <StatRow label="Avg Q-Value" value={averageQ.toFixed(3)} />
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-xs">
      <span className="text-gray-400">{label}:</span>
      <span className="text-white font-mono">{value}</span>
    </div>
  );
}

