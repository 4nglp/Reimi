"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuGithub } from "react-icons/lu";

// Uneven like real books
const HEIGHTS = [84, 76, 88, 72, 80, 88, 74, 84, 78, 86];

const LINKS = [
  ["/manga", "Browse"],
  ["/library", "Library"],
  ["/search", "Search"],
];

const credit =
  "font-bold text-ink underline decoration-control underline-offset-4 transition-colors duration-150 hover:text-spot hover:decoration-spot";

// MangaDex requires its credit here: https://api.mangadex.org/docs/
const Footer = ({ books }) => {
  // The reader fills the screen and credits the translators at the chapter's end
  if (usePathname().includes("/chapter/")) return null;

  return (
    <footer className="mt-auto bg-surface">
      {/* The wordmark and the books stand on the line below them */}
      <div className="bg-paper">
        <div className="page flex flex-col gap-x-10 gap-y-6 sm:flex-row sm:items-end sm:justify-between">
          <Link
            href="/"
            className="self-start font-display text-5xl leading-none transition-colors duration-150 hover:text-spot sm:-mb-[3px] sm:self-end sm:text-6xl"
          >
            Reimi
          </Link>
          <ul aria-label="4nglp's recommendations" className="flex items-end gap-[3px] sm:shrink-0">
            {books.map(({ id, title, coverUrl }, index) => (
              <li key={id} className="flex-1 sm:w-7 sm:flex-none">
                <Link
                  href={`/manga/${id}`}
                  prefetch={false}
                  title={title}
                  aria-label={title}
                  className="footer-book"
                  style={{ height: HEIGHTS[index % HEIGHTS.length] }}
                >
                  <span>
                    <Image src={coverUrl} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t-2 border-control">
        <div className="page flex flex-col gap-x-16 gap-y-6 py-8 md:flex-row md:items-start md:justify-between">
          <p className="max-w-[56ch] text-sm leading-relaxed text-muted">
            Manga, covers and chapters come from{" "}
            <a href="https://mangadex.org" target="_blank" rel="noreferrer" className={credit}>
              MangaDex
            </a>
            . Chapters are translated by the groups named next to them. Banners come from{" "}
            <a href="https://anilist.co" target="_blank" rel="noreferrer" className={credit}>
              AniList
            </a>
            .
          </p>
          <div className="flex shrink-0 flex-col gap-1 md:items-end">
            <nav aria-label="Footer" className="-mx-2 flex md:-mr-2">
              {LINKS.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex h-11 items-center px-2 font-bold transition-colors duration-150 hover:text-spot"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <a
              href="https://github.com/4nglp/Reimi"
              target="_blank"
              rel="noreferrer"
              className="group flex h-11 items-center gap-2 text-sm text-muted"
            >
              <LuGithub aria-hidden className="text-lg" />
              <span>
                Developed by{" "}
                <span className="font-bold text-ink transition-colors duration-150 group-hover:text-spot">
                  4nglp
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
