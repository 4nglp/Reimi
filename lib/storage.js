"use client";
import { useMemo, useSyncExternalStore } from "react";

export const CATEGORIES = ["Reading", "Planning", "On Hold", "Completed", "Dropped"];

const listeners = new Set();
const EMPTY_LIST = [];
const EMPTY_MAP = {};

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse(raw, fallback) {
  try {
    return JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked; reading still works without it
  }
  listeners.forEach((listener) => listener());
}

function useStored(key, fallback) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => null);
  return useMemo(() => parse(raw, fallback), [raw, fallback]);
}

const never = () => () => {};
export const useHydrated = () =>
  useSyncExternalStore(never, () => true, () => false);

export const useLibrary = () => useStored("library", EMPTY_LIST);
export const useHistory = () => useStored("history", EMPTY_LIST);
export const useReadChapters = () => useStored("readChapters", EMPTY_MAP);
export const useReaderPrefs = () => useStored("readerPrefs", EMPTY_MAP);

export function setCategory(manga, category) {
  const library = parse(readRaw("library"), EMPTY_LIST);
  const exists = library.some((item) => item.id === manga.id);
  write(
    "library",
    exists
      ? library.map((item) => (item.id === manga.id ? { ...item, category } : item))
      : [{ ...manga, category }, ...library]
  );
}

export function removeFromLibrary(id) {
  write(
    "library",
    parse(readRaw("library"), EMPTY_LIST).filter((item) => item.id !== id)
  );
}

export const getHistory = () => parse(readRaw("history"), EMPTY_LIST);

export function saveProgress(entry) {
  write(
    "history",
    [entry, ...getHistory().filter((item) => item.id !== entry.id)].slice(0, 50)
  );
}

export function markRead(mangaId, chapterId) {
  const read = parse(readRaw("readChapters"), EMPTY_MAP);
  const chapters = read[mangaId] || [];
  if (chapters.includes(chapterId)) return;
  write("readChapters", { ...read, [mangaId]: [...chapters, chapterId] });
}

export function saveReaderPrefs(prefs) {
  write("readerPrefs", { ...parse(readRaw("readerPrefs"), EMPTY_MAP), ...prefs });
}
