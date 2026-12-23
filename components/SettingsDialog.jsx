"use client";
import { useEffect, useRef, useState } from "react";
import { LuDownload, LuUpload, LuX } from "react-icons/lu";
import { createBackup, restoreBackup } from "@lib/backup";
import { clearHistory, saveReaderPrefs, useReaderPrefs } from "@lib/storage";
import { getTheme, setTheme } from "@lib/theme";

const Choice = ({ legend, name, value, options, onChange, hint }) => (
  <fieldset className="mt-5">
    <legend className="font-bold">{legend}</legend>
    <div className="mt-2 grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-surface p-1">
      {options.map(([option, label]) => (
        <label
          key={option}
          className="grid min-h-10 cursor-pointer place-items-center rounded-cover px-2 text-center text-sm font-bold text-muted hover:text-ink has-[:checked]:bg-spot has-[:checked]:text-on-spot has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-spot"
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange(option)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </div>
    {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
  </fieldset>
);

function downloadBackup() {
  const url = URL.createObjectURL(new Blob([createBackup()], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `reimi-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

// Mounted only while open
const SettingsDialog = ({ onClose }) => {
  const dialog = useRef(null);
  const file = useRef(null);
  const prefs = useReaderPrefs();
  const [theme, setThemeChoice] = useState(getTheme);
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
  }, []);

  const restore = async (event) => {
    const picked = event.target.files[0];
    event.target.value = "";
    if (!picked) return;
    try {
      const count = restoreBackup(await picked.text());
      setMessage(
        count === 0
          ? "Backup restored. Your library already had every manga in it."
          : `Backup restored. Added ${count} manga to your library.`
      );
    } catch {
      setMessage("That file isn’t a Reimi backup. Choose a file named reimi-backup.");
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="settings-title"
      onClose={onClose}
      // The dialog has no padding of its own, so a click on it is the backdrop
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="dialog"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-2xl font-black">
            Settings
          </h2>
          <button
            type="button"
            aria-label="Close settings"
            onClick={() => dialog.current.close()}
            className="-mr-2 grid size-11 place-items-center rounded-control text-xl hover:bg-surface"
          >
            <LuX aria-hidden />
          </button>
        </div>

        <Choice
          legend="Theme"
          name="theme"
          value={theme}
          options={[
            ["system", "Same as device"],
            ["light", "Light"],
            ["dark", "Dark"],
          ]}
          onChange={(value) => {
            setTheme(value);
            setThemeChoice(value);
          }}
        />
        <Choice
          legend="Reader layout"
          name="layout"
          value={prefs.strip === undefined ? "auto" : prefs.strip ? "scroll" : "pages"}
          options={[
            ["auto", "Automatic"],
            ["pages", "Pages"],
            ["scroll", "Scroll"],
          ]}
          onChange={(value) =>
            saveReaderPrefs({ strip: value === "auto" ? undefined : value === "scroll" })
          }
          hint="Automatic scrolls long-strip comics and shows everything else page by page."
        />
        <Choice
          legend="Page direction"
          name="direction"
          value={prefs.rightToLeft ? "rtl" : "ltr"}
          options={[
            ["ltr", "Left to right"],
            ["rtl", "Right to left"],
          ]}
          onChange={(value) => saveReaderPrefs({ rightToLeft: value === "rtl" })}
        />

        <section aria-labelledby="backup-title" className="mt-7 border-t border-line pt-5">
          <h3 id="backup-title" className="font-bold">
            Backup
          </h3>
          <p className="mt-1 text-sm text-muted">
            Your library and history are saved only in this browser. Save a backup to keep them safe
            or move them to another device.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={downloadBackup} className="btn btn-quiet pl-3.5">
              <LuDownload aria-hidden />
              Save backup
            </button>
            <button
              type="button"
              onClick={() => file.current.click()}
              className="btn btn-quiet pl-3.5"
            >
              <LuUpload aria-hidden />
              Restore backup
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              aria-label="Backup file"
              onChange={restore}
              className="hidden"
            />
          </div>
          <p role="status" className="mt-2 text-sm font-medium empty:hidden">
            {message}
          </p>
        </section>

        <section aria-labelledby="history-title" className="mt-6 border-t border-line pt-5">
          <h3 id="history-title" className="font-bold">
            Reading history
          </h3>
          <p className="mt-1 text-sm text-muted">
            Clearing it forgets your page in every manga and which chapters you&apos;ve read. Your
            library stays.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {confirming ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearHistory();
                    setConfirming(false);
                    setMessage("");
                  }}
                  className="btn btn-primary"
                >
                  Clear history for good
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirming(false)}
                  className="btn btn-quiet"
                >
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="btn btn-quiet">
                Clear history
              </button>
            )}
          </div>
        </section>
      </div>
    </dialog>
  );
};

export default SettingsDialog;
