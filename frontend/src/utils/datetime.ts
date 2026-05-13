export function formatDateTime(dateStr: string) {
  if (!dateStr) return "—";

  const d = new Date(dateStr);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} — ${
    d.getHours()
  }:${String(d.getMinutes()).padStart(2, "0")}`;
}
