import { describe, expect, it } from 'vitest'
import { formatCreditQuantity, formatDateTime } from './format'

describe('formatCreditQuantity', () => {
  it('shows remaining over initial credits', () => {
    expect(formatCreditQuantity(8, 15)).toBe('8 / 15 credits')
  })

  it('keeps number formatting for fractional credits', () => {
    expect(formatCreditQuantity(4.5, 10)).toBe('4.5 / 10 credits')
  })
})

describe('formatDateTime', () => {
  it('shows a local date and time when a timestamp is present', () => {
    expect(formatDateTime('2026-06-26T12:30:00Z')).toContain('2026')
    expect(formatDateTime('2026-06-26T12:30:00Z')).toMatch(/\d{2}:\d{2}/)
  })

  it('falls back when a timestamp is missing', () => {
    expect(formatDateTime()).toBe('Not recorded')
  })
})
