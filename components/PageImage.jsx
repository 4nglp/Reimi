"use client";
import { useEffect, useRef, useState } from "react";

const STALL_MS = 20000;
const RETRY_DELAY_MS = 400;

/*
 * MangaDex's image servers often drop or stall a request that works moments
 * later, so each page walks through its list of sources before giving up.
 */
const PageImage = ({ sources, number, active, onSettled, className }) => {
  const [attempt, setAttempt] = useState(0);
  const [round, setRound] = useState(0);
  const [state, setState] = useState("loading");
  const retry = useRef(null);

  const fail = () => {
    clearTimeout(retry.current);
    if (attempt + 1 < sources.length) {
      retry.current = setTimeout(() => setAttempt(attempt + 1), RETRY_DELAY_MS * (attempt + 1));
    } else {
      setState("failed");
      onSettled(number);
    }
  };

  const latestFail = useRef(fail);
  useEffect(() => {
    latestFail.current = fail;
  });

  useEffect(() => {
    if (!active || state !== "loading") return;
    const stall = setTimeout(() => latestFail.current(), STALL_MS);
    return () => clearTimeout(stall);
  }, [active, state, attempt, round]);

  useEffect(() => () => clearTimeout(retry.current), []);

  if (state === "failed") {
    return (
      <div className="grid min-h-64 w-full place-content-center justify-items-center gap-3 text-muted">
        Page {number} didn&apos;t load.
        <button
          type="button"
          className="btn btn-quiet relative z-20"
          onClick={() => {
            setRound(round + 1);
            setAttempt(0);
            setState("loading");
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    // Served from MangaDex's own page network, which next/image can't optimise
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={`${round}-${attempt}`}
      src={active ? sources[attempt] : undefined}
      alt={`Page ${number}`}
      referrerPolicy="no-referrer"
      onLoad={() => {
        clearTimeout(retry.current);
        setState("loaded");
        onSettled(number);
      }}
      onError={fail}
      className={`${className} ${state === "loading" ? "bg-surface/40 text-transparent" : ""}`}
      // Holds roughly one page of space so the strip doesn't jump while loading
      style={state === "loading" ? { aspectRatio: "2 / 3" } : undefined}
    />
  );
};

export default PageImage;
