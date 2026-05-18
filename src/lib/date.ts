export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthName(idx: number): string {
  return MONTHS[idx] ?? "";
}

export function startOfYear(year: number): Date {
  return new Date(year, 0, 1, 0, 0, 0, 0);
}

export function startOfNextYear(year: number): Date {
  return new Date(year + 1, 0, 1, 0, 0, 0, 0);
}

export function formatDateShort(d: Date): string {
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function toDateInputValue(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
