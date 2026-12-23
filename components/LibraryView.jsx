"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuLayoutGrid, LuList, LuSettings } from "react-icons/lu";
import GridSkeleton from "@components/GridSkeleton";
import HistoryList from "@components/HistoryList";
import { LibraryCard, LibraryRow } from "@components/LibraryItem";
import { GRID } from "@components/MangaGrid";
import Notice from "@components/Notice";
import SettingsDialog from "@components/SettingsDialog";
import { animateChange } from "@lib/animateChange";
import { readingState } from "@lib/reading";
import {
  CATEGORIES,
  removeFromLibrary,
  restoreToLibrary,
  saveLibraryPrefs,
  setCategory,
  useHistory,
  useHydrated,
  useLibrary,
  useLibraryPrefs,
} from "@lib/storage";
import { useUpdates } from "@lib/useUpdates";

const ALL = "All";
const HISTORY = "History";
const TABS = [ALL, ...CATEGORIES, HISTORY];
// Finished and dropped series aren't worth checking for new chapters
const FOLLOWED = ["Reading", "On Hold"];
const UNDO_MS = 6000;

const SORTS = {
  recent: "Last read",
  unread: "Most unread",
  added: "Date added",
  title: "Title",
};

const viewButton =
  "grid size-11 place-items-center rounded-control text-lg transition-colors duration-150";

const LibraryView = () => {
  const requested = useSearchParams().get("tab");
  const tab = TABS.includes(requested) ? requested : ALL;
  const hydrated = useHydrated();
  const library = useLibrary();
  const history = useHistory();
  const prefs = useLibraryPrefs();
  const [query, setQuery] = useState("");
  const [removed, setRemoved] = useState(null);
  // The tab that has already played its entrance. Later changes glide instead.
  const [settledTab, setSettledTab] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const sort = SORTS[prefs.sort] ? prefs.sort : "recent";
  const list = prefs.view === "list";
  const rise = settledTab !== tab;

  const settle = () => setSettledTab(tab);
  const rearrange = (update) =>
    animateChange(() => {
      settle();
      update();
    });

  const progress = new Map(history.map((item) => [item.id, item]));
  const updates = useUpdates(
    library
      .filter((manga) => FOLLOWED.includes(manga.category) && progress.has(manga.id))
      .map((manga) => progress.get(manga.id))
  );

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  const term = query.trim().toLowerCase();
  const matches = ({ title }) => title.toLowerCase().includes(term);

  const items = library
    .filter((manga) => (tab === ALL || manga.category === tab) && matches(manga))
    .map((manga) => ({
      manga,
      state: readingState(
        manga.id,
        progress.get(manga.id),
        FOLLOWED.includes(manga.category) ? updates[manga.id] : undefined
      ),
    }));

  const added = ({ manga }) => manga.addedAt || 0;
  const lastRead = (item) => progress.get(item.manga.id)?.at || added(item);
  items.sort(
    {
      recent: (a, b) => lastRead(b) - lastRead(a),
      unread: (a, b) => b.state.unread - a.state.unread || lastRead(b) - lastRead(a),
      added: (a, b) => added(b) - added(a),
      title: (a, b) => a.manga.title.localeCompare(b.manga.title),
    }[sort]
  );

  const count = (name) =>
    name === ALL
      ? library.length
      : name === HISTORY
        ? 0
        : library.filter((manga) => manga.category === name).length;

  const remove = (manga) =>
    rearrange(() => {
      removeFromLibrary(manga.id);
      setRemoved(manga);
    });

  const Item = list ? LibraryRow : LibraryCard;
  const hasContent = tab === HISTORY ? history.length > 0 : count(tab) > 0;

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-black sm:text-4xl">Library</h1>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="btn btn-quiet pl-3.5"
        >
          <LuSettings aria-hidden />
          Settings
        </button>
      </div>

      <nav
        aria-label="Library sections"
        className="tabs -mx-4 flex overflow-x-auto overflow-y-hidden border-b border-line px-4 sm:mx-0 sm:px-0"
      >
        {TABS.map((name) => {
          const active = name === tab;
          return (
            <Link
              key={name}
              href={name === ALL ? "/library" : `/library?tab=${encodeURIComponent(name)}`}
              replace
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={`mr-6 flex h-12 shrink-0 items-center gap-2 border-b-2 font-bold -outline-offset-2 transition-colors duration-150 ${
                active ? "border-spot text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {name}
              {hydrated && count(name) > 0 && (
                <span className="font-medium tabular-nums text-muted">{count(name)}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {!hydrated && (
        <div className="mt-8">
          <GridSkeleton count={6} />
        </div>
      )}

      {hydrated && hasContent && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(event) => {
              settle();
              setQuery(event.target.value);
            }}
            aria-label={tab === HISTORY ? "Search your history" : "Search your library"}
            placeholder={tab === HISTORY ? "Search history" : "Search library"}
            className="field w-full sm:w-64"
          />
          {tab !== HISTORY && (
            <>
              <select
                aria-label="Sort by"
                value={sort}
                onChange={(event) => {
                  // Read now: the update runs later, once React has reset the select
                  const { value } = event.target;
                  rearrange(() => saveLibraryPrefs({ sort: value }));
                }}
                className="field min-w-0 flex-1 sm:ml-auto sm:flex-none"
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <div className="flex">
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={!list}
                  onClick={() => rearrange(() => saveLibraryPrefs({ view: "grid" }))}
                  className={`${viewButton} ${list ? "text-muted hover:text-ink" : "bg-surface text-spot"}`}
                >
                  <LuLayoutGrid aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={list}
                  onClick={() => rearrange(() => saveLibraryPrefs({ view: "list" }))}
                  className={`${viewButton} ${list ? "bg-surface text-spot" : "text-muted hover:text-ink"}`}
                >
                  <LuList aria-hidden />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {hydrated && tab === HISTORY && (
        <HistoryList
          items={history.filter(matches)}
          savedIds={new Set(library.map((manga) => manga.id))}
          searching={history.length > 0}
          rise={rise}
          onRemove={settle}
        />
      )}

      {hydrated && tab !== HISTORY && items.length > 0 && (
        <ul key={tab} className={list ? "mt-4 divide-y divide-line" : `mt-7 ${GRID}`}>
          {items.map(({ manga, state }, index) => (
            <Item
              key={manga.id}
              manga={manga}
              state={state}
              index={index}
              rise={rise}
              onRemove={() => remove(manga)}
              onChange={(name) => rearrange(() => setCategory(manga, name))}
            />
          ))}
        </ul>
      )}

      {hydrated && tab !== HISTORY && items.length === 0 && (
        <Notice
          title={
            hasContent
              ? "No match"
              : library.length === 0
                ? "Your library is empty"
                : `Nothing in ${tab}`
          }
          action={
            hasContent ? (
              <button type="button" onClick={() => setQuery("")} className="btn btn-primary">
                Clear search
              </button>
            ) : (
              <Link href="/manga" className="btn btn-primary">
                Browse all manga
              </Link>
            )
          }
        >
          {hasContent
            ? `Nothing here is called “${query.trim()}”.`
            : library.length === 0
              ? "Open a manga and choose “Add to library” to keep it here, with your progress and unread chapters. Moving from another browser? Restore a backup in Settings."
              : "Change a manga’s status from its menu to move it to this list."}
        </Notice>
      )}

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-center">
        {removed && (
          <div
            key={removed.id}
            className="toast pointer-events-auto flex max-w-md items-center gap-3 rounded-control bg-ink py-1.5 pl-4 pr-1.5 text-paper"
          >
            <span className="min-w-0 truncate">Removed {removed.title}</span>
            <button
              type="button"
              onClick={() =>
                rearrange(() => {
                  restoreToLibrary(removed);
                  setRemoved(null);
                })
              }
              className="btn h-9 shrink-0 px-3 underline underline-offset-4"
            >
              Undo
            </button>
          </div>
        )}
      </div>

      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </>
  );
};

export default LibraryView;
