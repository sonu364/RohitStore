const CURRENCY_CODE = (import.meta.env.VITE_CURRENCY || 'INR').trim().toUpperCase();

let wholePriceFormatter;
let decimalPriceFormatter;

try {
  wholePriceFormatter = new Intl.NumberFormat(CURRENCY_CODE === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: CURRENCY_CODE,
    maximumFractionDigits: 0,
  });
  decimalPriceFormatter = new Intl.NumberFormat(CURRENCY_CODE === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
} catch {
  wholePriceFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });
  decimalPriceFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getCurrencyCode() {
  return CURRENCY_CODE;
}

export function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return wholePriceFormatter.format(0);
  if (Number.isInteger(num)) return wholePriceFormatter.format(num);
  return decimalPriceFormatter.format(num);
}

export function formatDate(value) {
  if (!value) return 'Recently listed';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return String(value);
  }
}
