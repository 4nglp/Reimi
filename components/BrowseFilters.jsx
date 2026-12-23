"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

const GROUPS = { genre: "Genres", theme: "Themes", format: "Formats", content: "Content" };

const BrowseFilters = ({ tags, sorts, tag, sort }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const update = (event) => {
    const form = new FormData(event.currentTarget.form);
    const query = new URLSearchParams();
    if (form.get("genre")) query.set("genre", form.get("genre"));
    if (form.get("sort") !== "popular") query.set("sort", form.get("sort"));
    startTransition(() => router.push(`/manga?${query}`));
  };

  return (
    <form
      key={`${tag}-${sort}`}
      aria-busy={pending}
      className={`flex w-full gap-3 transition-opacity sm:w-auto ${pending ? "opacity-60" : ""}`}
    >
      <label className="min-w-0 flex-1 sm:w-48 sm:flex-none">
        <span className="mb-1 block text-sm text-muted">Genre</span>
        <select name="genre" defaultValue={tag} onChange={update} className="field w-full">
          <option value="">All genres</option>
          {Object.entries(GROUPS).map(([group, label]) => (
            <optgroup key={group} label={label}>
              {tags
                .filter((item) => item.group === group)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="min-w-0 flex-1 sm:w-48 sm:flex-none">
        <span className="mb-1 block text-sm text-muted">Sort by</span>
        <select name="sort" defaultValue={sort} onChange={update} className="field w-full">
          {sorts.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
};

export default BrowseFilters;
