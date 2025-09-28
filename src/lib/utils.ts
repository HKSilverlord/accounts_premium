export function formatPrice(amount: number, currency = 'VND', locale = 'vi-VN') {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
  } catch {
    return amount.toString()
  }
}
