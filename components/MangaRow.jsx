"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import Cover from "@components/Cover";

// A sideways-scrolling row; the arrows are for people without a trackpad
const MangaRow = ({ items, label }) => {
  const list = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const element = list.current;
    const update = () => {
      const { scrollLeft, clientWidth, scrollWidth } = element;
      const start = scrollLeft < 8;
      const end = scrollLeft + clientWidth > scrollWidth - 8;
      setEnds((old) => (old.start === start && old.end === end ? old : { start, end }));
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      element.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scroll = (direction) => {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.current.scrollBy({
      left: direction * list.current.clientWidth * 0.8,
      behavior: smooth ? "smooth" : "auto",
    });
  };

  return (
    <div className="relative">
      <div className="absolute -top-14 right-0 hidden gap-1 md:flex">
        {[
          [-1, "Scroll back", ends.start, LuChevronLeft],
          [1, "Scroll forward", ends.end, LuChevronRight],
        ].map(([direction, name, stuck, Icon]) => (
          <button
            key={name}
            type="button"
            aria-label={`${name} in ${label}`}
            aria-disabled={stuck}
            onClick={() => scroll(direction)}
            className="icon-btn aria-disabled:pointer-events-none aria-disabled:opacity-35"
          >
            <Icon aria-hidden />
          </button>
        ))}
      </div>
      <ul ref={list} className="scroll-row">
        {items.map((manga, index) => (
          <li
            key={manga.id}
            className="rise w-36 shrink-0 snap-start sm:w-44"
            style={{ "--n": Math.min(index, 11) }}
          >
            <Link href={`/manga/${manga.id}`} className="group block">
              <Cover src={manga.coverUrl} sizes="176px" className="lift" />
              <span className="mt-2.5 line-clamp-2 font-bold leading-snug transition-colors duration-150 group-hover:text-spot">
                {manga.title}
              </span>
              <span className="mt-0.5 block text-sm text-muted">{manga.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MangaRow;
