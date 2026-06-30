import { describe, expect, it } from 'vitest'
import { getStatusTone } from '../domain/statusTone'

describe('getStatusTone', () => {
  it('maps Puro operation success status to a positive tone', () => {
    expect(getStatusTone('SUCCESS')).toBe('positive')
  })

  it('maps failed Puro operation statuses to a negative tone', () => {
    expect(getStatusTone('FAILED')).toBe('negative')
    expect(getStatusTone('REJECTED')).toBe('negative')
  })

  it('maps in-progress Puro operation statuses to neutral or pending tones', () => {
    expect(getStatusTone('CREATED')).toBe('warning')
    expect(getStatusTone('PENDING_APPROVAL')).toBe('warning')
    expect(getStatusTone('APPROVED')).toBe('warning')
    expect(getStatusTone('UNKNOWN')).toBe('neutral')
  })
})
