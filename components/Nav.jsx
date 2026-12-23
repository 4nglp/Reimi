"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuMoon, LuSun } from "react-icons/lu";
import SearchBox from "@components/SearchBox";
import { setTheme } from "@lib/theme";

const LINKS = [
  { href: "/manga", label: "Browse" },
  { href: "/library", label: "Library" },
];

const toggleTheme = () =>
  setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");

const Nav = () => {
  const pathname = usePathname();
  // The reader has its own controls
  if (pathname.includes("/chapter/")) return null;

  return (
    <header className="site-nav sticky top-0 z-30 border-b border-line bg-paper">
      <div className="page relative flex h-16 items-center gap-1 sm:gap-2">
        <Link
          href="/"
          className="mr-2 font-display text-xl transition-colors duration-150 hover:text-spot sm:mr-5"
        >
          Reimi
        </Link>
        <nav aria-label="Main" className="flex h-full">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname.startsWith(href) ? "page" : undefined}
              className="nav-link"
            >
              {label}
            </Link>
          ))}
        </nav>
        <SearchBox />
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Switch between light and dark"
          className="icon-btn"
        >
          <LuMoon aria-hidden className="theme-icon dark:-rotate-90 dark:opacity-0" />
          <LuSun aria-hidden className="theme-icon rotate-90 opacity-0 dark:rotate-0 dark:opacity-100" />
        </button>
      </div>
    </header>
  );
};

export default Nav;
