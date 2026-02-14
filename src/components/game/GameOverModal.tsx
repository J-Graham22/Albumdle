'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { GameState, Album } from '@/types';
import { getTimeUntilNextPuzzle } from '@/lib/dailyPuzzle';

interface GameOverModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameState: GameState;
  targetAlbum: Album;
}

function generateShareText(gameState: GameState): string {
  const { puzzleNumber, guesses, status } = gameState;
  const guessCount = status === 'won' ? guesses.length : 'X';

  const emojiGrid = guesses
    .map((guess) => {
      const cells = [
        guess.feedback.title,
        guess.feedback.artist,
        guess.feedback.releaseYear,
        guess.feedback.genres,
        guess.feedback.duration,
        guess.feedback.trackCount,
      ];

      return cells
        .map((cell) => {
          switch (cell.result) {
            case 'correct':
              return '🟩';
            case 'partial':
              return '🟨';
            case 'higher':
            case 'lower':
            case 'before':
            case 'after':
              return '🟧';
            default:
              return '🟥';
          }
        })
        .join('');
    })
    .join('\n');

  return `Albumdle #${puzzleNumber} ${guessCount}/10\n\n${emojiGrid}`;
}

export function GameOverModal({
  open,
  onOpenChange,
  gameState,
  targetAlbum,
}: GameOverModalProps) {
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(getTimeUntilNextPuzzle());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTimeUntilNextPuzzle());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleShare = async () => {
    const text = generateShareText(gameState);

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const won = gameState.status === 'won';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{won ? 'Congratulations!' : 'Better luck next time!'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-center">
            {won ? (
              <p>
                You got it in <strong>{gameState.guesses.length}</strong> guess
                {gameState.guesses.length !== 1 ? 'es' : ''}!
              </p>
            ) : (
              <p>The album was:</p>
            )}
          </div>

          <div className="bg-muted rounded-lg p-4 text-center">
            <p className="font-bold text-lg">{targetAlbum.title}</p>
            <p className="text-muted-foreground">{targetAlbum.artist}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {targetAlbum.releaseYear} &middot; {targetAlbum.trackCount} tracks
            </p>
          </div>

          <Button onClick={handleShare} className="w-full">
            {copied ? 'Copied!' : 'Share Results'}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            <p>Next puzzle in:</p>
            <p className="font-mono text-lg">
              {String(countdown.hours).padStart(2, '0')}:
              {String(countdown.minutes).padStart(2, '0')}:
              {String(countdown.seconds).padStart(2, '0')}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
