/** Bay Icon: money in Bangladeshi style (Lakh / Crore). */
export const formatTaka = (value: number | null | undefined): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (value >= 10_000_000) return `৳${+(value / 10_000_000).toFixed(2)} Crore`
  if (value >= 100_000) return `৳${+(value / 100_000).toFixed(2)} Lakh`
  return `৳${Math.round(value).toLocaleString('en-IN')}`
}

/** Full number with commas, Indian grouping (12,34,567). */
export const formatNumber = (value: number | null | undefined): string =>
  value === null || value === undefined ? '—' : Math.round(value).toLocaleString('en-IN')
