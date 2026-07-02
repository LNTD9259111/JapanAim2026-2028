import { DAILY_DEPOSIT, GOAL_AMOUNT, TARGET_DATE } from "./constants";
import {
  addDays,
  daysBetween,
  formatDateVN,
  getISOWeek,
  monthKey,
  monthLabelFromDate,
  parseISODate,
  rangeDates,
  toISODate
} from "./date";

export function isPaidStatus(status) {
  return status === "Đã nộp" || status === "Nộp bù";
}

export function entryAmount(entry) {
  return isPaidStatus(entry.status) ? Number(entry.amount) || 0 : 0;
}

export function buildEntryRows(entries = []) {
  const sortedAsc = [...entries].sort((a, b) => {
    const dateCompare = String(a.date).localeCompare(String(b.date));
    if (dateCompare !== 0) return dateCompare;
    return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
  });

  let balance = 0;
  const rows = sortedAsc.map((entry) => {
    const amount = entryAmount(entry);
    balance += amount;

    return {
      ...entry,
      month: monthLabelFromDate(entry.date),
      week: getISOWeek(entry.date),
      contributionPercent: GOAL_AMOUNT > 0 ? (amount / GOAL_AMOUNT) * 100 : 0,
      balanceAfter: balance
    };
  });

  return rows.sort((a, b) => {
    const dateCompare = String(b.date).localeCompare(String(a.date));
    if (dateCompare !== 0) return dateCompare;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });
}

export function calculateDashboard(entries = [], settings = {}) {
  const today = toISODate();
  const targetDate = settings.targetDate || TARGET_DATE;
  const startDate =
    settings.savingsStartDate ||
    entries.map((entry) => entry.date).sort()[0] ||
    today;

  const paidEntries = entries.filter((entry) => isPaidStatus(entry.status));
  const totalSaved = paidEntries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
  const remaining = Math.max(0, GOAL_AMOUNT - totalSaved);
  const percentComplete = GOAL_AMOUNT > 0 ? Math.min(100, (totalSaved / GOAL_AMOUNT) * 100) : 0;
  const daysLeft = Math.max(0, daysBetween(today, targetDate));
  const dailyRequired = daysLeft > 0 ? remaining / daysLeft : remaining;
  const daysNeededAtDaily = remaining > 0 ? Math.ceil(remaining / DAILY_DEPOSIT) : 0;
  const forecastAtDaily = remaining > 0 ? toISODate(addDays(today, daysNeededAtDaily)) : today;
  const onTimeAtDaily = forecastAtDaily <= targetDate || totalSaved >= GOAL_AMOUNT;
  const daysAheadAtDaily = daysBetween(forecastAtDaily, targetDate);

  const paidDateSet = new Set(paidEntries.map((entry) => entry.date));
  const paidDates = [...paidDateSet].sort();
  const explicitMissed = entries
    .filter((entry) => entry.status === "Chưa nộp" && entry.date <= today)
    .map((entry) => entry.date);

  const yesterday = toISODate(addDays(today, -1));
  const missingPast =
    startDate <= yesterday
      ? rangeDates(startDate, yesterday).filter((date) => !paidDateSet.has(date))
      : [];
  const missedDates = [...new Set([...missingPast, ...explicitMissed])].sort();
  const missedIncludingToday = [...missedDates];
  if (startDate <= today && !paidDateSet.has(today) && !missedIncludingToday.includes(today)) {
    missedIncludingToday.push(today);
  }

  const streakStart = paidDateSet.has(today) ? today : yesterday;
  let currentStreak = 0;
  let cursor = parseISODate(streakStart);
  while (paidDateSet.has(toISODate(cursor))) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const elapsedDays = Math.max(0, daysBetween(startDate, today) + 1);
  const expectedByToday = elapsedDays * DAILY_DEPOSIT;
  const paceDelta = totalSaved - expectedByToday;
  const extraPerDayToCatchUp = Math.max(0, Math.ceil(dailyRequired - DAILY_DEPOSIT));
  const avgDailyFromStart = elapsedDays > 0 ? totalSaved / elapsedDays : 0;
  const forecastByCurrentSpeed =
    totalSaved >= GOAL_AMOUNT
      ? today
      : avgDailyFromStart > 0
        ? toISODate(addDays(today, Math.ceil(remaining / avgDailyFromStart)))
        : null;

  const monthlyMap = new Map();
  for (const entry of paidEntries) {
    const key = monthKey(entry.date);
    const existing = monthlyMap.get(key) || {
      key,
      label: monthLabelFromDate(entry.date),
      total: 0,
      paidDays: new Set(),
      entries: 0
    };
    existing.total += Number(entry.amount) || 0;
    existing.paidDays.add(entry.date);
    existing.entries += 1;
    monthlyMap.set(key, existing);
  }
  const monthlyStats = [...monthlyMap.values()]
    .map((item) => ({
      ...item,
      paidDays: item.paidDays.size,
      average: item.paidDays.size > 0 ? item.total / item.paidDays.size : 0,
      percentOfGoal: GOAL_AMOUNT > 0 ? (item.total / GOAL_AMOUNT) * 100 : 0
    }))
    .sort((a, b) => b.key.localeCompare(a.key));

  const todayPaid = paidDateSet.has(today);

  return {
    today,
    targetDate,
    startDate,
    totalSaved,
    remaining,
    percentComplete,
    daysLeft,
    dailyRequired,
    onTimeAtDaily,
    forecastAtDaily,
    daysAheadAtDaily,
    daysPaid: paidDates.length,
    missedDates,
    missedIncludingToday: missedIncludingToday.sort(),
    currentStreak,
    expectedByToday,
    paceDelta,
    extraPerDayToCatchUp,
    avgDailyFromStart,
    forecastByCurrentSpeed,
    monthlyStats,
    paidDateSet,
    todayPaid,
    readableTargetDate: formatDateVN(targetDate)
  };
}
