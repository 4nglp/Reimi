"use client";
import { useEffect, useState } from "react";

const BATCH = 4;

// Looks up new chapters for manga that have reading progress. Batches run one
// after another to stay inside MangaDex's request limit.
export function useUpdates(progress) {
  const [updates, setUpdates] = useState({});
  const key = progress
    .filter((item) => item.number)
    .map((item) => `${item.id}:${item.number}`)
    .sort()
    .join(",");

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const entries = key.split(",");

    (async () => {
      for (let i = 0; i < entries.length; i += BATCH) {
        try {
          const read = entries.slice(i, i + BATCH).join(",");
          const response = await fetch(`/api/updates?read=${read}`, {
            signal: controller.signal,
          });
          if (!response.ok) continue;
          const result = await response.json();
          setUpdates((previous) => ({ ...previous, ...result }));
        } catch {
          if (controller.signal.aborted) return;
        }
      }
    })();

    return () => controller.abort();
  }, [key]);

  return updates;
}
