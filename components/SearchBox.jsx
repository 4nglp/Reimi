"use client";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Form from "next/form";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LuSearch, LuX } from "react-icons/lu";
import Cover from "@components/Cover";

const DELAY_MS = 250;
const MIN_LENGTH = 2;

const SearchBox = () => {
  const router = useRouter();
  const pathname = usePathname();
  const box = useRef(null);
  const input = useRef(null);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Phones show an icon that opens the field over the navbar
  const [expanded, setExpanded] = useState(false);

  const term = query.trim();
  const showList = open && term.length >= MIN_LENGTH;
  const items = found?.items || [];
  const loading = found?.term !== term;
  const options = [
    ...items.map((manga) => ({ href: `/manga/${manga.id}`, manga })),
    { href: `/search?q=${encodeURIComponent(term)}` },
  ];

  const close = () => {
    setOpen(false);
    setExpanded(false);
    setActive(-1);
  };

  useEffect(() => {
    close();
    setQuery(
      pathname === "/search" ? new URLSearchParams(location.search).get("q") || "" : ""
    );
  }, [pathname]);

  useEffect(() => {
    if (!showList) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        const result = response.ok ? await response.json() : null;
        setFound({ term, items: result || [], failed: !result });
      } catch {
        if (!controller.signal.aborted) setFound({ term, items: [], failed: true });
      }
    }, DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, showList]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest("input, select, textarea, dialog")) return;
      event.preventDefault();
      flushSync(() => setExpanded(true));
      input.current.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      input.current.blur();
    } else if (showList && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      // -1 is the field itself, so arrows wrap through it
      const count = options.length + 1;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive(((active + 1 + step + count) % count) - 1);
    } else if (event.key === "Enter" && showList && options[active]) {
      event.preventDefault();
      router.push(options[active].href);
      close();
      input.current.blur();
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Search manga"
        onClick={() => {
          flushSync(() => setExpanded(true));
          input.current.focus();
        }}
        className="icon-btn ml-auto md:hidden"
      >
        <LuSearch aria-hidden />
      </button>

      <div
        ref={box}
        onBlur={(event) => !box.current.contains(event.relatedTarget) && close()}
        className={`${
          expanded ? "fade-in flex" : "hidden"
        } absolute inset-0 z-10 items-center gap-1 bg-paper px-4 md:relative md:inset-auto md:ml-auto md:block md:w-80 md:shrink-0 md:animate-none md:p-0`}
      >
        <Form
          action="/search"
          role="search"
          onSubmit={() => {
            close();
            input.current.blur();
          }}
          className="group/search relative min-w-0 flex-1"
        >
          <LuSearch
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-muted transition-colors duration-150 group-focus-within/search:text-spot"
          />
          <input
            ref={input}
            type="search"
            name="q"
            required
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={showList}
            aria-controls="search-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `suggestion-${active}` : undefined}
            aria-label="Search manga"
            placeholder="Search manga"
            autoComplete="off"
            enterKeyHint="search"
            className="search-field"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                input.current.focus();
              }}
              className="absolute right-0 top-0 grid size-11 place-items-center text-muted hover:text-ink"
            >
              <LuX aria-hidden />
            </button>
          ) : (
            <kbd
              aria-hidden
              className="pointer-events-none absolute right-2.5 top-1/2 hidden size-6 -translate-y-1/2 place-items-center rounded-cover border border-line bg-paper font-sans text-sm text-muted group-focus-within/search:opacity-0 md:grid"
            >
              /
            </kbd>
          )}
        </Form>
        <button
          type="button"
          onClick={close}
          className="h-11 shrink-0 pl-2 font-bold text-muted md:hidden"
        >
          Cancel
        </button>

        {showList && (
          <div
            // Keeps focus in the field, so the list isn't closed before the click lands
            onPointerDown={(event) => event.preventDefault()}
            onMouseDown={(event) => event.preventDefault()}
            className="suggestions absolute inset-x-4 top-full rounded-control border border-line bg-paper p-1.5 md:inset-x-0 md:mt-2"
          >
            {loading && items.length === 0 && (
              <div role="status" aria-label="Searching">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-3 p-1.5">
                    <div className="skeleton h-[54px] w-9" />
                    <div className="skeleton h-4 w-2/3" />
                  </div>
                ))}
              </div>
            )}
            {!loading && items.length === 0 && (
              <p role="status" className="px-2.5 py-3 text-sm text-muted">
                {found.failed
                  ? "MangaDex isn’t responding. Try again in a moment."
                  : "No manga found. Check the spelling, or try the original title."}
              </p>
            )}
            <ul id="search-suggestions" role="listbox" aria-label="Suggestions">
              {options.map(({ href, manga }, index) => (
                <li
                  key={manga?.id || "all"}
                  id={`suggestion-${index}`}
                  role="option"
                  aria-selected={index === active}
                >
                  <Link
                    href={href}
                    tabIndex={-1}
                    prefetch={false}
                    onClick={() => {
                      close();
                      input.current.blur();
                    }}
                    onPointerMove={() => setActive(index)}
                    className={`group flex items-center gap-3 rounded-cover p-1.5 ${
                      index === active ? "bg-surface" : ""
                    }`}
                  >
                    {manga ? (
                      <>
                        <Cover src={manga.coverUrl} sizes="36px" small className="w-9 shrink-0" />
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{manga.title}</span>
                          <span className="block truncate text-sm text-muted">
                            {manga.author}
                          </span>
                        </span>
                      </>
                    ) : (
                      <span className="truncate px-1 py-1.5 font-bold text-spot">
                        See all results for “{term}”
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
};

export default SearchBox;
