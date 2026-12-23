"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LuPause, LuPlay } from "react-icons/lu";
import Cover from "@components/Cover";

const SWITCH_MS = 2000;

const cover = (manga) => `${manga.coverUrl}.512.jpg`;

const Shelf = ({ mangaList }) => {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const intent = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.4 }
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  // Restarts whenever the open book changes, so a hand-picked one gets its full turn
  useEffect(() => {
    if (!playing || held || !onScreen) return;
    const timer = setTimeout(() => setActive((active + 1) % mangaList.length), SWITCH_MS);
    return () => clearTimeout(timer);
  }, [active, playing, held, onScreen, mangaList.length]);

  // A short delay so sweeping the pointer across doesn't open every book
  const openSoon = (index) => {
    clearTimeout(intent.current);
    intent.current = setTimeout(() => setActive(index), 70);
  };

  return (
    <section aria-labelledby="picks" className="page pt-6 md:pt-10">
      <div className="flex items-center justify-between">
        <h1 id="picks" className="text-lg font-bold text-muted">
          4nglp&apos;s recommendations
        </h1>
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause recommendations" : "Play recommendations"}
          className="-my-2 hidden size-11 place-items-center rounded-control text-lg text-muted hover:bg-surface hover:text-ink md:grid"
        >
          {playing ? <LuPause aria-hidden /> : <LuPlay aria-hidden />}
        </button>
      </div>

      <div
        ref={stage}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
        className="mt-5 hidden grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-10 md:grid lg:gap-14"
      >
        {/* Every entry shares one cell, so the tallest sets the height and the
            page below doesn't move when they switch */}
        <div className="grid">
          {mangaList.map((manga, index) => (
            <div
              key={manga.id}
              className={`col-start-1 row-start-1 flex flex-col items-start ${
                index === active ? "fade-in" : "invisible"
              }`}
            >
              <h2 className="font-display text-3xl leading-[1.15] lg:text-[2.75rem]">
                {manga.title}
              </h2>
              <p className="mt-3 font-bold">{manga.author}</p>
              <p className="mt-4 line-clamp-5 leading-relaxed text-muted">{manga.description}</p>
              <Link href={`/manga/${manga.id}`} className="btn btn-primary mt-6">
                View chapters
              </Link>
            </div>
          ))}
        </div>

        <ul
          className="shelf"
          style={{ "--rest": mangaList.length - 1 }}
          onPointerLeave={() => clearTimeout(intent.current)}
        >
          {mangaList.map((item, index) => (
            <li key={item.id}>
              <Link
                href={`/manga/${item.id}`}
                className="shelf-book"
                style={{ "--i": index }}
                data-place={index === active ? "open" : index > active ? "after" : "before"}
                onPointerEnter={(event) => event.pointerType === "mouse" && openSoon(index)}
                onFocus={(event) =>
                  event.currentTarget.matches(":focus-visible") && setActive(index)
                }
                onClick={(event) => {
                  if (index === active) return;
                  event.preventDefault();
                  setActive(index);
                }}
              >
                <Image
                  src={cover(item)}
                  alt={item.title}
                  fill
                  sizes="272px"
                  priority
                  className="object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Spines are too thin to tap on a phone, so it becomes a swipeable row */}
      <ul className="-mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:hidden">
        {mangaList.map((item, index) => (
          <li key={item.id} className="w-[62vw] max-w-64 shrink-0 snap-start">
            <Link href={`/manga/${item.id}`} className="block">
              <Cover src={cover(item)} sizes="62vw" priority={index < 2} />
              <span className="mt-3 block font-display text-lg leading-tight">{item.title}</span>
              <span className="mt-1 block text-sm text-muted">{item.author}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Shelf;
