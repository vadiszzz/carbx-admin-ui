import { describe, expect, it } from 'vitest'
import { isBuyDealActiveStatus, isSellDealWithCreditsStatus } from './statuses'

describe('deal status helpers', () => {
  it('treats partially matched buy deals as active', () => {
    expect(isBuyDealActiveStatus('PARTIALLY_MATCHED')).toBe(true)
  })

  it('treats settled buy deals as inactive', () => {
    expect(isBuyDealActiveStatus('SETTLED')).toBe(false)
  })

  it('counts partially matched sell deals as having credits', () => {
    expect(isSellDealWithCreditsStatus('PARTIALLY_MATCHED')).toBe(true)
  })
})
