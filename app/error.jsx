"use client";
import Notice from "@components/Notice";

export default function Error({ reset }) {
  return (
    <main className="page pb-24 pt-6">
      <Notice
        title="This page didn't load"
        action={
          <button type="button" onClick={reset} className="btn btn-primary">
            Try again
          </button>
        }
      >
        MangaDex, where the manga comes from, isn&apos;t responding. It usually recovers within a
        few minutes.
      </Notice>
    </main>
  );
}
