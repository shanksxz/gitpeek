"use client";

import { startTransition, useDeferredValue, useEffect, useEffectEvent, useState } from "react";

const SEARCH_URL_DEBOUNCE_MS = 250;

export function useDebouncedQuerySearch({
  search,
  onSearchCommit,
}: {
  search: string;
  onSearchCommit: (search: string) => void;
}) {
  const [searchInput, setSearchInput] = useState(search);
  const [syncedSearch, setSyncedSearch] = useState(search);
  const [committedSearch, setCommittedSearch] = useState(search);
  const deferredSearch = useDeferredValue(searchInput);
  const commitSearch = useEffectEvent((nextSearch: string) => {
    setCommittedSearch(nextSearch);
    onSearchCommit(nextSearch);
  });

  // Pull the URL value into the input only when the URL changes from outside
  // (back/forward, clearing filters), not when it catches up with our own commit.
  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setCommittedSearch(search);
    if (search !== committedSearch) {
      setSearchInput(search);
    }
  }

  useEffect(() => {
    if (searchInput === search) return;

    const timeoutId = window.setTimeout(() => {
      startTransition(() => {
        commitSearch(searchInput);
      });
    }, SEARCH_URL_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [search, searchInput]);

  return {
    deferredSearch,
    searchInput,
    setSearchInput,
  };
}
