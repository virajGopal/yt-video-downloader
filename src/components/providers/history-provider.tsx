"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { MediaKind, Platform } from "@/lib/vidora/types";

export interface HistoryEntry {
  id: string;
  jobId: string;
  title: string;
  thumbnail: string | null;
  platform: Platform;
  formatId: string;
  quality: string;
  ext: string;
  kind: MediaKind;
  duration: number | null;
  url: string;
  filesize: number | null;
  createdAt: number;
}

interface HistoryContextValue {
  history: HistoryEntry[];
  hydrated: boolean;
  addHistory: (entry: HistoryEntry) => void;
  removeHistory: (jobId: string) => void;
  clearHistory: () => void;
}

const STORAGE_KEY = "vidora:history:v1";

const HistoryContext = createContext<HistoryContextValue | null>(null);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(
            parsed.filter(
              (entry): entry is HistoryEntry =>
                Boolean(entry) && typeof entry.jobId === "string" && typeof entry.title === "string",
            ),
          );
        }
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // storage may be unavailable
    }
  }, [history, hydrated]);

  const addHistory = useCallback((entry: HistoryEntry) => {
    setHistory((current) => {
      if (current.some((item) => item.jobId === entry.jobId)) return current;
      return [entry, ...current].slice(0, 30);
    });
  }, []);

  const removeHistory = useCallback((jobId: string) => {
    setHistory((current) => current.filter((item) => item.jobId !== jobId));
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  const value = useMemo(
    () => ({ history, hydrated, addHistory, removeHistory, clearHistory }),
    [history, hydrated, addHistory, removeHistory, clearHistory],
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (!context) {
    throw new Error("useHistory must be used within a HistoryProvider");
  }
  return context;
}
