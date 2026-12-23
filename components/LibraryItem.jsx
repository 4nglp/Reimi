import Link from "next/link";
import CategorySelect from "@components/CategorySelect";
import Cover from "@components/Cover";

const Unread = ({ count, className = "" }) =>
  count > 0 && (
    <span
      className={`rounded-cover bg-spot px-1.5 py-0.5 text-sm font-bold tabular-nums text-on-spot ${className}`}
    >
      {count} unread
    </span>
  );

const Bar = ({ ratio, className = "" }) => (
  <span className={`block h-1 overflow-hidden bg-line ${className}`}>
    <span
      className="block h-full origin-left bg-spot"
      style={{ transform: `scaleX(${ratio})` }}
    />
  </span>
);

// Lets the browser move each manga to its new place when the list changes.
// Capped because every named element costs a snapshot.
const itemStyle = (manga, index) => ({
  "--n": Math.min(index, 11),
  viewTransitionName: index < 60 ? `manga-${manga.id}` : undefined,
});

export const LibraryCard = ({ manga, state, index, rise, onRemove, onChange }) => (
  <li className={`${rise ? "rise " : ""}group`} style={itemStyle(manga, index)}>
    <Link
      href={state.href}
      className="group/open block"
      aria-label={`${state.action}: ${manga.title}`}
    >
      <span className="lift relative block overflow-hidden rounded-cover">
        <Cover
          src={manga.coverImageUrl}
          sizes="(min-width: 1024px) 190px, (min-width: 640px) 30vw, 46vw"
        />
        <Unread count={state.unread} className="absolute left-2 top-2" />
        {/* Says where a tap goes; always visible on touch, on hover elsewhere */}
        <span className="cover-action absolute inset-x-0 bottom-0 bg-paper/90 px-2.5 py-2 text-sm font-bold text-ink">
          {state.action}
        </span>
      </span>
    </Link>
    {state.ratio > 0 && <Bar ratio={state.ratio} className="mt-1.5 rounded-full" />}
    <div className="mt-2 flex items-start">
      <div className="min-w-0 flex-1">
        <Link
          href={`/manga/${manga.id}`}
          className="line-clamp-2 font-bold leading-snug transition-colors duration-150 hover:text-spot"
        >
          {manga.title}
        </Link>
        <p className="mt-0.5 text-sm tabular-nums text-muted">{state.text}</p>
      </div>
      <CategorySelect
        compact
        manga={manga}
        category={manga.category}
        onRemove={onRemove}
        onChange={onChange}
        className="-mr-2 -mt-2"
      />
    </div>
  </li>
);

export const LibraryRow = ({ manga, state, index, rise, onRemove, onChange }) => (
  <li
    className={`${rise ? "rise " : ""}entry-row group flex items-center gap-4`}
    style={itemStyle(manga, index)}
  >
    <Link href={`/manga/${manga.id}`} tabIndex={-1} aria-hidden className="w-12 shrink-0 sm:w-14">
      <Cover src={manga.coverImageUrl} sizes="56px" small />
    </Link>
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2.5">
        <Link
          href={`/manga/${manga.id}`}
          className="truncate font-bold transition-colors duration-150 hover:text-spot"
        >
          {manga.title}
        </Link>
        <Unread count={state.unread} className="shrink-0" />
      </div>
      <p className="mt-0.5 truncate text-sm tabular-nums text-muted">{state.text}</p>
      {state.ratio > 0 && <Bar ratio={state.ratio} className="mt-2 max-w-xs rounded-full" />}
    </div>
    <Link
      href={state.href}
      className="btn btn-quiet hidden group-hover:bg-spot group-hover:text-on-spot sm:inline-flex"
    >
      {state.action}
    </Link>
    <CategorySelect
      compact
      manga={manga}
      category={manga.category}
      onRemove={onRemove}
      onChange={onChange}
      className="-mr-2"
    />
  </li>
);
