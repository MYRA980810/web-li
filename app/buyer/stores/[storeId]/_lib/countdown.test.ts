import { describe, expect, it } from 'vitest'
import { formatClock, splitDuration } from './countdown'

describe('splitDuration', () => {
  it('splits milliseconds into hours, minutes and seconds', () => {
    expect(splitDuration((2 * 3600 + 46 * 60 + 50) * 1000 + 999)).toEqual({ hours: 2, minutes: 46, seconds: 50 })
  })

  it('clamps negative durations to zero', () => {
    expect(splitDuration(-5000)).toEqual({ hours: 0, minutes: 0, seconds: 0 })
  })
})

describe('formatClock', () => {
  it('formats as HH:MM:SS', () => {
    expect(formatClock((2 * 3600 + 46 * 60 + 50) * 1000)).toBe('02:46:50')
    expect(formatClock(0)).toBe('00:00:00')
    expect(formatClock(30 * 3600 * 1000)).toBe('30:00:00')
  })
})
