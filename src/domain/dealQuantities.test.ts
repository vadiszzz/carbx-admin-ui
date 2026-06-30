import { describe, expect, it } from 'vitest'
import { hasRemainingBuyCredits } from './dealQuantities'

describe('hasRemainingBuyCredits', () => {
  it('keeps partially filled buy deals active while credits remain', () => {
    expect(hasRemainingBuyCredits({ remainingCreditAmount: 5 })).toBe(true)
  })

  it('does not treat fully allocated buy deals as active', () => {
    expect(hasRemainingBuyCredits({ remainingCreditAmount: 0 })).toBe(false)
  })
})
