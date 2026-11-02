export const dayKey = (value) => {
  const d = new Date(value)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const time12 = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'صباحاً' : 'مساءً'}`
}
export const daysLeft = (med) => Math.floor(med.pills / (med.dose * med.times.length))
const dayNumber = (value) => {
  const d = new Date(value)
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
}
export function durationLeft(med, now) {
  if (!med.duration) return null
  const passed = dayNumber(now) - dayNumber(med.start)
  return Math.max(0, med.duration - passed)
}
export function todaySlots(meds, logs, now) {
  const today = dayKey(now)
  return meds.flatMap((med) => med.times.map((time) => {
    const key = `${today}|${med.id}|${time}`
    const at = new Date(`${today}T${time}`).getTime()
    const taken = !!logs[key]
    const active = durationLeft(med, now) !== 0 && med.pills >= med.dose && at >= med.createdAt
    if (!taken && !active) return null
    return { key, med, time, at, status: taken ? 'taken' : now >= at ? 'due' : 'upcoming' }
  })).filter(Boolean).sort((a, b) => a.at - b.at)
}
