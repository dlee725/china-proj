"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "cloudstep_saved_trails_v1";
const SYNC_EVENT = "cloudstep:saved-updated";

function readSavedFromStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function useSavedTrails() {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSavedSlugs(readSavedFromStorage());

    const handleSync = () => {
      setSavedSlugs(readSavedFromStorage());
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const toggleSaved = useCallback((slug: string): boolean => {
    const current = readSavedFromStorage();
    const exists = current.includes(slug);
    const next = exists
      ? current.filter((item) => item !== slug)
      : [slug, ...current];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private-browsing failures safely
    }

    setSavedSlugs(next);
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    return !exists;
  }, []);

  const isSaved = useCallback(
    (slug: string) => savedSlugs.includes(slug),
    [savedSlugs],
  );

  return {
    savedSlugs,
    isSaved,
    toggleSaved,
    count: savedSlugs.length,
  };
}
