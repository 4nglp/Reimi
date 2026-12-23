"use client";
import { CATEGORIES, removeFromLibrary, setCategory } from "@lib/storage";

const CategorySelect = ({ manga, category, className = "" }) => (
  <select
    aria-label={`Library status for ${manga.title}`}
    value={category}
    onChange={({ target }) =>
      target.value === "remove"
        ? removeFromLibrary(manga.id)
        : setCategory(manga, target.value)
    }
    className={`field ${className}`}
  >
    {CATEGORIES.map((name) => (
      <option key={name} value={name}>
        {name}
      </option>
    ))}
    <option value="remove">Remove from library</option>
  </select>
);

export default CategorySelect;
