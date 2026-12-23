import Link from "next/link";
import Notice from "@components/Notice";

export default function NotFound() {
  return (
    <main className="page pb-24 pt-6">
      <Notice
        title="Page not found"
        action={
          <Link href="/manga" className="btn btn-primary">
            Browse all manga
          </Link>
        }
      >
        The link may be wrong, or the manga was removed from MangaDex.
      </Notice>
    </main>
  );
}
