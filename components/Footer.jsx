"use client";
import { usePathname } from "next/navigation";

const link = "font-bold text-ink underline underline-offset-4 hover:text-spot";

// MangaDex requires this credit: https://api.mangadex.org/docs/
const Footer = () => {
  // The reader fills the screen and credits the translators at the chapter's end
  if (usePathname().includes("/chapter/")) return null;

  return (
    <footer className="mt-auto border-t border-line">
      <p className="page py-6 text-sm leading-relaxed text-muted">
        Manga, covers and chapters come from{" "}
        <a href="https://mangadex.org" target="_blank" rel="noreferrer" className={link}>
          MangaDex
        </a>
        . Chapters are translated by the groups named next to them. Banners come from{" "}
        <a href="https://anilist.co" target="_blank" rel="noreferrer" className={link}>
          AniList
        </a>
        .
      </p>
    </footer>
  );
};

export default Footer;
