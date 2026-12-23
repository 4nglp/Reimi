import { flushSync } from "react-dom";

// Runs a state change so elements with a view-transition-name glide from their
// old place to the new one. Browsers without support just apply the change.
export function animateChange(update) {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // Rejects when another change interrupts this one, which is fine
  transition.ready.catch(() => {});
}
