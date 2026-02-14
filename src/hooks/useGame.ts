'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Album, GameState, Guess, GuessFeedback, PlayerStats } from '@/types';
import { compareAlbums, isGameWon, MAX_GUESSES } from '@/lib/gameLogic';
import { getTodayPuzzle } from '@/lib/dailyPuzzle';
import {
  saveGameState,
  loadGameState,
  loadPlayerStats,
  savePlayerStats,
  updateStatsAfterGame,
} from '@/lib/storage';

interface UseGameProps {
  albums: Album[];
}

interface UseGameReturn {
  gameState: GameState | null;
  targetAlbum: Album | null;
  isLoading: boolean;
  stats: PlayerStats;
  makeGuess: (albumId: string) => GuessFeedback | null;
}

export function useGame({ albums }: UseGameProps): UseGameReturn {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [stats, setStats] = useState<PlayerStats>(() => loadPlayerStats());
  const [isLoading, setIsLoading] = useState(true);

  // Initialize game state on mount
  useEffect(() => {
    if (albums.length === 0) {
      setIsLoading(false);
      return;
    }

    const puzzle = getTodayPuzzle(albums);
    const savedState = loadGameState();

    // Check if saved state is for today's puzzle
    if (savedState && savedState.puzzleDate === puzzle.puzzleDate) {
      setGameState(savedState);
    } else {
      // Start a new game
      const newState: GameState = {
        puzzleDate: puzzle.puzzleDate,
        puzzleNumber: puzzle.puzzleNumber,
        targetAlbumId: puzzle.albumId,
        guesses: [],
        status: 'playing',
      };
      setGameState(newState);
      saveGameState(newState);
    }

    setIsLoading(false);
  }, [albums]);

  // Get target album
  const targetAlbum = gameState
    ? albums.find((a) => a.id === gameState.targetAlbumId) || null
    : null;

  // Make a guess
  const makeGuess = useCallback(
    (albumId: string): GuessFeedback | null => {
      if (!gameState || !targetAlbum || gameState.status !== 'playing') {
        return null;
      }

      const guessedAlbum = albums.find((a) => a.id === albumId);
      if (!guessedAlbum) {
        return null;
      }

      // Check if already guessed
      if (gameState.guesses.some((g) => g.albumId === albumId)) {
        return null;
      }

      const feedback = compareAlbums(guessedAlbum, targetAlbum);
      const won = isGameWon(feedback);
      const isLastGuess = gameState.guesses.length + 1 >= MAX_GUESSES;

      const guess: Guess = {
        albumId,
        album: {
          id: guessedAlbum.id,
          title: guessedAlbum.title,
          artist: guessedAlbum.artist,
          coverUrl: guessedAlbum.coverUrl,
        },
        timestamp: new Date().toISOString(),
        feedback,
      };

      const newStatus = won ? 'won' : isLastGuess ? 'lost' : 'playing';

      const newState: GameState = {
        ...gameState,
        guesses: [...gameState.guesses, guess],
        status: newStatus,
        completedAt: newStatus !== 'playing' ? new Date().toISOString() : undefined,
      };

      setGameState(newState);
      saveGameState(newState);

      // Update stats if game ended
      if (newStatus !== 'playing') {
        const newStats = updateStatsAfterGame(
          stats,
          won,
          newState.guesses.length,
          gameState.puzzleDate
        );
        setStats(newStats);
        savePlayerStats(newStats);
      }

      return feedback;
    },
    [gameState, targetAlbum, albums, stats]
  );

  return {
    gameState,
    targetAlbum,
    isLoading,
    stats,
    makeGuess,
  };
}
