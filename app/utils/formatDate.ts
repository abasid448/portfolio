import type { YearMonth } from '~/types/content'

/**
 * Fixed month abbreviations. Intl's short month names vary between ICU versions ("Sep" vs
 * "Sept"), which would also make server and browser output differ during hydration.
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

function parts(value: string): { year: string; month: string; day?: number } {
  const [year = '', month = '1', day] = value.split('-')
  return { year, month: MONTHS[Number(month) - 1] ?? '', day: day ? Number(day) : undefined }
}

/** "2024-03" → "Mar 2024". */
export function formatYearMonth(value: YearMonth): string {
  const { year, month } = parts(value)
  return `${month} ${year}`
}

/** "Mar 2024 — now", or "Sep 2022 — Dec 2023". */
export function formatPeriod(start: YearMonth, end?: YearMonth): string {
  return `${formatYearMonth(start)} — ${end ? formatYearMonth(end) : 'now'}`
}

/** "2026-11-30" → "30 Nov 2026". */
export function formatDay(value: string): string {
  const { year, month, day } = parts(value)
  return `${day} ${month} ${year}`
}
