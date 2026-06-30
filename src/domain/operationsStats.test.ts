import { describe, expect, it } from 'vitest'
import { calculateOperationsStats } from './operationsStats'
import type { BuyDeal, SellDeal } from './types'

const sellDeal = (input: Partial<SellDeal>): SellDeal => ({
  sellDealId: input.sellDealId ?? 'SELL-1',
  supplierName: 'Supplier',
  pricePerCredit: input.pricePerCredit ?? 10,
  currency: input.currency ?? 'EUR',
  puroAccountNumber: 'PURO-SELL',
  status: input.status ?? 'CREDITS_RECEIVED',
  receivedCredits: input.receivedCredits ?? 100,
  initialCredits: input.initialCredits ?? 100,
  remainingCredits: input.remainingCredits ?? 100,
})

const buyDeal = (input: Partial<BuyDeal>): BuyDeal => ({
  buyDealId: input.buyDealId ?? 'BUY-1',
  pricePerCredit: input.pricePerCredit ?? 12,
  requestedCreditAmount: input.requestedCreditAmount ?? 50,
  initialCreditAmount: input.initialCreditAmount ?? 50,
  remainingCreditAmount: input.remainingCreditAmount ?? 50,
  currency: input.currency ?? 'EUR',
  purchaseType: input.purchaseType ?? 'PURCHASE',
  status: input.status ?? 'READY_TO_MATCH',
})

describe('calculateOperationsStats', () => {
  it('counts active deals and sums remaining quantities and values', () => {
    const stats = calculateOperationsStats({
      sellDeals: [
        sellDeal({ status: 'AWAITING_CREDITS', remainingCredits: 0, pricePerCredit: 10 }),
        sellDeal({ sellDealId: 'SELL-2', status: 'CREDITS_RECEIVED', remainingCredits: 20, pricePerCredit: 30 }),
        sellDeal({ sellDealId: 'SELL-3', status: 'PARTIALLY_MATCHED', remainingCredits: 5, pricePerCredit: 40 }),
      ],
      buyDeals: [
        buyDeal({ remainingCreditAmount: 8, pricePerCredit: 50 }),
        buyDeal({ buyDealId: 'BUY-2', remainingCreditAmount: 2, pricePerCredit: 60 }),
      ],
    })

    expect(stats.awaitingCreditsCount).toBe(1)
    expect(stats.activeSellDealsCount).toBe(3)
    expect(stats.sellDealsWaitingForMatchCount).toBe(2)
    expect(stats.listedCredits).toBe(25)
    expect(stats.buyOrdersTotalCredits).toBe(10)
    expect(stats.listedCreditsValue).toEqual({ kind: 'single', currency: 'EUR', value: 800 })
    expect(stats.buyOrdersValue).toEqual({ kind: 'single', currency: 'EUR', value: 520 })
  })

  it('splits values by currency when active rows have mixed currencies', () => {
    const stats = calculateOperationsStats({
      sellDeals: [
        sellDeal({ currency: 'EUR', remainingCredits: 2, pricePerCredit: 10 }),
        sellDeal({ sellDealId: 'SELL-2', currency: 'USD', remainingCredits: 3, pricePerCredit: 20 }),
      ],
      buyDeals: [
        buyDeal({ currency: 'EUR', remainingCreditAmount: 1, pricePerCredit: 30 }),
        buyDeal({ buyDealId: 'BUY-2', currency: 'USD', remainingCreditAmount: 4, pricePerCredit: 5 }),
      ],
    })

    expect(stats.listedCreditsValue).toEqual({
      kind: 'multiple',
      totals: [
        { currency: 'EUR', value: 20 },
        { currency: 'USD', value: 60 },
      ],
    })
    expect(stats.buyOrdersValue).toEqual({
      kind: 'multiple',
      totals: [
        { currency: 'EUR', value: 30 },
        { currency: 'USD', value: 20 },
      ],
    })
  })
})
