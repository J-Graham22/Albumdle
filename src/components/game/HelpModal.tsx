'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface HelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HelpModal({ open, onOpenChange }: HelpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>How to Play</DialogTitle>
          <DialogDescription>Guess the album in 10 tries!</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p>
            Each guess must be a valid album. After each guess, you&apos;ll see how close
            your guess was to the target album across 6 categories.
          </p>

          <div className="space-y-2">
            <h4 className="font-semibold">Color Guide:</h4>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-green-500 rounded" />
              <span>Correct</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-yellow-500 rounded" />
              <span>Partial match (for genres)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-orange-500 rounded" />
              <span>Wrong, but shows direction</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-red-500 rounded" />
              <span>Wrong</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">Arrows:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>
                <strong>↑</strong> The target is higher (year/tracks/length)
              </li>
              <li>
                <strong>↓</strong> The target is lower (year/tracks/length)
              </li>
              <li>
                <strong>←</strong> The target comes before alphabetically
              </li>
              <li>
                <strong>→</strong> The target comes after alphabetically
              </li>
            </ul>
          </div>

          <p className="text-muted-foreground">
            A new puzzle is available each day at midnight UTC.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
