export function pickupDays(now: Date): Date[] {
  const cursor = new Date(now)
  if (cursor.getHours() >= (cursor.getDay() === 6 ? 13 : 18)) cursor.setDate(cursor.getDate() + 1)
  cursor.setHours(12, 0, 0, 0)
  const days: Date[] = []
  while (days.length < 5) {
    if (cursor.getDay()) days.push(new Date(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}
export function gironaNow() {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid',
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date())
  return new Date(parts.replace(' ', 'T'))
}
