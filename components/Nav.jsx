"use client";
import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuMoon, LuSearch, LuSun } from "react-icons/lu";

const LINKS = [
  { href: "/manga", label: "Browse" },
  { href: "/library", label: "Library" },
];

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // The choice just won't be remembered
  }
}

const Nav = () => {
  const pathname = usePathname();
  // The reader has its own controls
  if (pathname.includes("/chapter/")) return null;

  return (
    <header className="page flex h-16 items-center gap-1 sm:gap-2">
      <Link href="/" className="mr-2 font-display text-xl sm:mr-4">
        Reimi
      </Link>
      <nav className="flex">
        {LINKS.map(({ href, label }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 items-center px-2 font-bold sm:px-3 ${
                active ? "text-spot" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <Form action="/search" className="relative ml-auto hidden w-72 md:block">
        <LuSearch
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          name="q"
          required
          aria-label="Search manga"
          placeholder="Search manga"
          className="field w-full pl-9"
        />
      </Form>
      <Link
        href="/search"
        aria-label="Search manga"
        className="ml-auto grid size-11 place-items-center rounded-control text-xl hover:bg-surface md:hidden"
      >
        <LuSearch aria-hidden />
      </Link>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Switch between light and dark"
        className="grid size-11 place-items-center rounded-control text-xl hover:bg-surface"
      >
        <LuMoon aria-hidden className="dark:hidden" />
        <LuSun aria-hidden className="hidden dark:block" />
      </button>
    </header>
  );
};

export default Nav;
