"use client";
import { useState } from "react";

const LONG = 320;

const Description = ({ text }) => {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG;

  return (
    <div>
      <p
        className={`max-w-prose whitespace-pre-line leading-relaxed ${
          long && !open ? "line-clamp-6" : ""
        }`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="mt-1 py-2 font-bold text-spot hover:underline"
        >
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
};

export default Description;
