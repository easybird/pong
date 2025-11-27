import { useEffect, useRef } from 'react';
import type { GameState } from '../game/types';
import { PADDLE_X, PADDLE_WIDTH } from '../game/constants';

export type FlashType = 'hit' | 'miss' | null;

interface GameCanvasProps {
  gameState: GameState;
  width: number;
  height: number;
  score: number;
  hitsThisEpisode: number;
  flash: FlashType;
}

export default function GameCanvas({
  gameState,
  width,
  height,
  score,
  hitsThisEpisode,
  flash,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Flash background on hit/miss
    if (flash === 'hit') {
      ctx.fillStyle = '#003300';
    } else if (flash === 'miss') {
      ctx.fillStyle = '#330000';
    } else {
      ctx.fillStyle = '#000000';
    }
    ctx.fillRect(0, 0, width, height);

    // Draw center line (dashed)
    ctx.strokeStyle = '#333333';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw score (top center)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(score.toString(), width / 2, 60);

    // Draw hits this rally (smaller, below score)
    ctx.fillStyle = '#00ff00';
    ctx.font = '16px monospace';
    ctx.fillText(`Rally: ${hitsThisEpisode}`, width / 2, 85);

    // Draw paddle (cyan, with glow on hit)
    if (flash === 'hit') {
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 20;
    }
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(
      PADDLE_X,
      gameState.paddle.y,
      PADDLE_WIDTH,
      gameState.paddle.height
    );
    ctx.shadowBlur = 0;

    // Draw ball (green, with trail effect)
    ctx.fillStyle = flash === 'miss' ? '#ff0000' : '#00ff00';
    ctx.beginPath();
    ctx.arc(
      gameState.ball.x,
      gameState.ball.y,
      gameState.ball.radius,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw border
    ctx.strokeStyle = flash === 'miss' ? '#ff0000' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, width, height);

    // Draw "MISS!" text on death
    if (flash === 'miss') {
      ctx.fillStyle = '#ff0000';
      ctx.font = 'bold 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MISS!', width / 2, height / 2);
    }
  }, [gameState, width, height, score, hitsThisEpisode, flash]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-lg"
    />
  );
}
