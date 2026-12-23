"use client";
import { LuMoreVertical } from "react-icons/lu";
import { CATEGORIES, removeFromLibrary, setCategory } from "@lib/storage";

// `compact` shows a menu icon with the real select stretched invisibly over it,
// which keeps the native menu, keyboard support and labels.
const CategorySelect = ({
  manga,
  category,
  compact = false,
  onRemove = () => removeFromLibrary(manga.id),
  onChange = (name) => setCategory(manga, name),
  className = "",
}) => {
  const select = (
    <select
      aria-label={`Library status for ${manga.title}`}
      value={category}
      onChange={({ target }) =>
        target.value === "remove" ? onRemove() : onChange(target.value)
      }
      className={
        compact
          ? "absolute inset-0 cursor-pointer bg-paper text-base text-ink opacity-0"
          : `field ${className}`
      }
    >
      {CATEGORIES.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
      <option value="remove">Remove from library</option>
    </select>
  );

  if (!compact) return select;
  return (
    <span
      className={`relative grid size-11 shrink-0 place-items-center rounded-control text-lg text-muted transition-colors duration-150 hover:bg-line hover:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-spot ${className}`}
    >
      <LuMoreVertical aria-hidden />
      {select}
    </span>
  );
};

export default CategorySelect;
