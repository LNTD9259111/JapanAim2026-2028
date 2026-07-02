export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function toISODate(date = new Date()) {
  const local = startOfLocalDay(date);
  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, "0");
  const day = String(local.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseISODate(value) {
  if (!value) return startOfLocalDay();
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(dateOrIso, days) {
  const base = typeof dateOrIso === "string" ? parseISODate(dateOrIso) : dateOrIso;
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

export function daysBetween(startIso, endIso) {
  const start = parseISODate(startIso);
  const end = parseISODate(endIso);
  return Math.round((startOfLocalDay(end) - startOfLocalDay(start)) / MS_PER_DAY);
}

export function rangeDates(startIso, endIso) {
  const dates = [];
  let cursor = parseISODate(startIso);
  const end = parseISODate(endIso);

  while (cursor <= end) {
    dates.push(toISODate(cursor));
    cursor = addDays(cursor, 1);
  }

  return dates;
}

export function formatDateVN(value) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(parseISODate(value));
}

export function formatMonthVN(value) {
  const [year, month] = String(value).split("-");
  return `Tháng ${Number(month)}, ${year}`;
}

export function monthKey(value) {
  return String(value).slice(0, 7);
}

export function monthLabelFromDate(value) {
  return formatMonthVN(monthKey(value));
}

export function getISOWeek(value) {
  const date = parseISODate(value);
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utcDate - yearStart) / MS_PER_DAY + 1) / 7);
  return `Tuần ${week}`;
}

export function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}
