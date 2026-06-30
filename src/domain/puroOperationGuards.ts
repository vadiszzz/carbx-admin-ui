import type { BuyDeal, DealMatch, PuroOperation } from './types'

const getBuyDealOperations = (deal: BuyDeal) => deal.puroOperations ?? deal.operations ?? []

export const findBlockingPuroOperationForMatch = ({
  match,
  buyDeals,
}: {
  match: DealMatch
  buyDeals: BuyDeal[]
}): PuroOperation | undefined =>
  buyDeals
    .flatMap(getBuyDealOperations)
    .find((operation) =>
      operation.sourceAccountNumber === match.sourceAccountNumber &&
      operation.operationId !== match.operationId &&
      operation.status !== 'SUCCESS',
    )
