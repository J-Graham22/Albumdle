'use client';

import { useState, useEffect } from 'react';
import type { Album } from '@/types';
import { useGame } from '@/hooks/useGame';
import { MAX_GUESSES } from '@/lib/gameLogic';
import { GameHeader } from './GameHeader';
import { GuessInput } from './GuessInput';
import { GuessRow } from './GuessRow';
import { HelpModal } from './HelpModal';
import { StatsModal } from './StatsModal';
import { GameOverModal } from './GameOverModal';

interface GameBoardProps {
  albums: Album[];
}

export function GameBoard({ albums }: GameBoardProps) {
  const { gameState, targetAlbum, isLoading, stats, makeGuess } = useGame({ albums });
  const [showHelp, setShowHelp] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);

  // Show game over modal when game ends
  useEffect(() => {
    if (gameState?.status && gameState.status !== 'playing') {
      // Small delay for animation
      const timer = setTimeout(() => setShowGameOver(true), 500);
      return () => clearTimeout(timer);
    }
  }, [gameState?.status]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!gameState || !targetAlbum) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Error loading game. Please refresh.</p>
      </div>
    );
  }

  const guessedIds = gameState.guesses.map((g) => g.albumId);
  const remainingGuesses = MAX_GUESSES - gameState.guesses.length;
  const isGameOver = gameState.status !== 'playing';

  return (
    <div className="max-w-2xl mx-auto">
      <GameHeader
        puzzleNumber={gameState.puzzleNumber}
        onHelpClick={() => setShowHelp(true)}
        onStatsClick={() => setShowStats(true)}
      />

      <div className="mb-4">
        <GuessInput
          albums={albums}
          guessedIds={guessedIds}
          onGuess={makeGuess}
          disabled={isGameOver}
        />
        {!isGameOver && (
          <p className="text-sm text-muted-foreground mt-2">
            {remainingGuesses} guess{remainingGuesses !== 1 ? 'es' : ''} remaining
          </p>
        )}
      </div>

      <div className="space-y-3">
        {gameState.guesses.map((guess, index) => (
          <GuessRow key={guess.albumId} guess={guess} index={index} />
        ))}
      </div>

      {gameState.guesses.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>Start by searching for an album above!</p>
          <p className="text-sm mt-2">
            Match the album title, artist, year, genre, length, and number of tracks.
          </p>
        </div>
      )}

      <HelpModal open={showHelp} onOpenChange={setShowHelp} />
      <StatsModal open={showStats} onOpenChange={setShowStats} stats={stats} />
      {isGameOver && targetAlbum && (
        <GameOverModal
          open={showGameOver}
          onOpenChange={setShowGameOver}
          gameState={gameState}
          targetAlbum={targetAlbum}
        />
      )}
    </div>
  );
}
