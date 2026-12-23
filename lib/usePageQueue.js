"use client";
import { useCallback, useEffect, useState } from "react";

const PARALLEL = 2;
const AHEAD = 6;

/*
 * Decides which pages may download. Opening many connections at once makes
 * MangaDex's image servers drop them, so only a couple load at a time: the
 * current page first, then the ones after it.
 */
export function usePageQueue(page, count) {
  const [started, setStarted] = useState(() => new Set());
  const [settled, setSettled] = useState(() => new Set());

  const onSettled = useCallback((number) => {
    setSettled((previous) => new Set(previous).add(number - 1));
  }, []);

  useEffect(() => {
    if (count === 0) return;
    const wanted = [page];
    for (let i = 1; i <= AHEAD; i++) wanted.push(page + i);
    wanted.push(page - 1);

    const next = wanted.filter((i) => i >= 0 && i < count && !started.has(i));
    const loading = [...started].filter((i) => !settled.has(i)).length;
    const allowed = next.slice(0, Math.max(PARALLEL - loading, 0));
    // The page being looked at never waits for a slot
    if (next.includes(page) && !allowed.includes(page)) allowed.push(page);
    if (allowed.length > 0) setStarted(new Set([...started, ...allowed]));
  }, [page, count, started, settled]);

  return { started, onSettled };
}
