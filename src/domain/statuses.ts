import type { BuyDealStatus, SellDealStatus } from './types'

const activeBuyStatuses: BuyDealStatus[] = [
  'READY_TO_MATCH',
  'PARTIALLY_MATCHED',
  'MATCHED',
]

const sellDealsWithCreditsStatuses: SellDealStatus[] = [
  'CREDITS_RECEIVED',
  'PARTIALLY_MATCHED',
  'MATCHED',
]

export const isBuyDealActiveStatus = (status: string) =>
  activeBuyStatuses.includes(status as BuyDealStatus)

export const isSellDealWithCreditsStatus = (status: string) =>
  sellDealsWithCreditsStatuses.includes(status as SellDealStatus)
