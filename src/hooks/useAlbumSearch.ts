'use client';

import { useMemo, useState, useCallback } from 'react';
import Fuse from 'fuse.js';
import type { Album } from '@/types';

interface UseAlbumSearchProps {
  albums: Album[];
  guessedIds?: string[];
}

interface UseAlbumSearchReturn {
  query: string;
  setQuery: (query: string) => void;
  results: Album[];
  clearQuery: () => void;
}

export function useAlbumSearch({
  albums,
  guessedIds = [],
}: UseAlbumSearchProps): UseAlbumSearchReturn {
  const [query, setQuery] = useState('');

  // Create Fuse instance for fuzzy search
  const fuse = useMemo(() => {
    return new Fuse(albums, {
      keys: [
        { name: 'title', weight: 0.6 },
        { name: 'artist', weight: 0.4 },
      ],
      threshold: 0.4,
      includeScore: true,
      minMatchCharLength: 2,
    });
  }, [albums]);

  // Filter out already guessed albums and search
  const results = useMemo(() => {
    if (query.length < 2) {
      return [];
    }

    const guessedSet = new Set(guessedIds);
    const searchResults = fuse.search(query);

    return searchResults
      .filter((result) => !guessedSet.has(result.item.id))
      .slice(0, 8)
      .map((result) => result.item);
  }, [query, fuse, guessedIds]);

  const clearQuery = useCallback(() => {
    setQuery('');
  }, []);

  return {
    query,
    setQuery,
    results,
    clearQuery,
  };
}
