'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { PlayerStats } from '@/types';

interface StatsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stats: PlayerStats;
}

export function StatsModal({ open, onOpenChange, stats }: StatsModalProps) {
  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
      : 0;

  const maxDistribution = Math.max(...stats.guessDistribution, 1);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Statistics</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{stats.gamesPlayed}</p>
              <p className="text-xs text-muted-foreground">Played</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{winRate}</p>
              <p className="text-xs text-muted-foreground">Win %</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.currentStreak}</p>
              <p className="text-xs text-muted-foreground">Current Streak</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.maxStreak}</p>
              <p className="text-xs text-muted-foreground">Max Streak</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-sm">Guess Distribution</h4>
            <div className="space-y-1">
              {stats.guessDistribution.map((count, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="w-4 text-xs text-right">{index + 1}</span>
                  <div
                    className="bg-primary h-5 rounded text-xs flex items-center justify-end px-1 text-primary-foreground"
                    style={{
                      width: `${Math.max((count / maxDistribution) * 100, count > 0 ? 10 : 0)}%`,
                      minWidth: count > 0 ? '20px' : '0',
                    }}
                  >
                    {count > 0 && count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
