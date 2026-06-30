import type { BuyDeal, SellDeal } from './types'

type MoneyTotal =
  | { kind: 'single'; currency: string; value: number }
  | { kind: 'multiple'; totals: Array<{ currency: string; value: number }> }

const sellDealsWaitingStatuses = ['CREDITS_RECEIVED', 'PARTIALLY_MATCHED']

const sumMoneyByCurrency = <T extends { currency: string }>(
  rows: T[],
  calculate: (row: T) => number,
): MoneyTotal => {
  const totals = rows.reduce((sumByCurrency, row) => {
    sumByCurrency.set(row.currency, (sumByCurrency.get(row.currency) ?? 0) + calculate(row))
    return sumByCurrency
  }, new Map<string, number>())

  const entries = [...totals.entries()].map(([currency, value]) => ({ currency, value }))
  if (entries.length === 1) {
    return { kind: 'single', currency: entries[0].currency, value: entries[0].value }
  }

  return { kind: 'multiple', totals: entries }
}

export const calculateOperationsStats = ({
  sellDeals,
  buyDeals,
}: {
  sellDeals: SellDeal[]
  buyDeals: BuyDeal[]
}) => ({
  awaitingCreditsCount: sellDeals.filter((deal) => deal.status === 'AWAITING_CREDITS').length,
  activeSellDealsCount: sellDeals.length,
  sellDealsWaitingForMatchCount: sellDeals.filter(
    (deal) => deal.remainingCredits > 0 && sellDealsWaitingStatuses.includes(deal.status),
  ).length,
  listedCredits: sellDeals.reduce((sum, deal) => sum + deal.remainingCredits, 0),
  buyOrdersTotalCredits: buyDeals.reduce((sum, deal) => sum + deal.remainingCreditAmount, 0),
  listedCreditsValue: sumMoneyByCurrency(
    sellDeals,
    (deal) => deal.remainingCredits * deal.pricePerCredit,
  ),
  buyOrdersValue: sumMoneyByCurrency(
    buyDeals,
    (deal) => deal.remainingCreditAmount * deal.pricePerCredit,
  ),
})
