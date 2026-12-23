export function chapterLabel(number) {
  return number ? `Chapter ${number}` : "Oneshot";
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const absolute = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function timeAgo(date) {
  const minutes = Math.round((Date.now() - new Date(date)) / 60000);
  if (minutes < 60) return relative.format(-Math.max(minutes, 0), "minute");
  if (minutes < 1440) return relative.format(-Math.round(minutes / 60), "hour");
  if (minutes < 10080) return relative.format(-Math.round(minutes / 1440), "day");
  return formatDate(date);
}

export function formatDate(date) {
  return absolute.format(new Date(date));
}
