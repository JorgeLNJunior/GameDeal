export const ONE_MINUTE = 60000
export const ONE_HOUR = ONE_MINUTE * 60
export const ONE_DAY = ONE_HOUR * 24
export const ONE_WEEK = ONE_DAY * 7

export function isSameDay(d1: Date, d2: Date): boolean {
  const d1Day = d1.getDate()
  const d1Month = d1.getMonth()
  const d1Year = d1.getFullYear()

  const d2Day = d2.getDate()
  const d2Month = d2.getMonth()
  const d2Year = d2.getFullYear()

  return (d1Day === d2Day) && (d1Month === d2Month) && (d1Year === d2Year)
}
