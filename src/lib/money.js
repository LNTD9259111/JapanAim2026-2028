export function formatVND(value, options = {}) {
  const rounded = Math.round(Number(value) || 0);
  const suffix = options.hideCurrency ? "" : " VND";
  return `${new Intl.NumberFormat("vi-VN").format(rounded)}${suffix}`;
}

export function formatPercent(value, digits = 1) {
  const numeric = Number.isFinite(value) ? value : 0;
  return `${numeric.toLocaleString("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })}%`;
}

export function toInputNumber(value) {
  return Math.round(Number(value) || 0);
}
