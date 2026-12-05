export type DurationParts = { hours: number; minutes: number; seconds: number }

/** Splits a duration in ms into whole hours/minutes/seconds; negatives clamp to zero. */
export function splitDuration(ms: number): DurationParts {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

export function padTwo(n: number): string {
  return String(n).padStart(2, '0')
}

/** `HH:MM:SS`, hours may exceed 24. */
export function formatClock(ms: number): string {
  const { hours, minutes, seconds } = splitDuration(ms)
  return `${padTwo(hours)}:${padTwo(minutes)}:${padTwo(seconds)}`
}
