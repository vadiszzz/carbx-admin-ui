import { describe, expect, it } from 'vitest'
import { findBlockingPuroOperationForMatch } from './puroOperationGuards'
import type { BuyDeal, DealMatch, PuroOperation } from './types'

const match = (input: Partial<DealMatch> = {}): DealMatch => ({
  matchId: input.matchId ?? 'MATCH-1',
  sellDealId: input.sellDealId ?? 'SELL-1',
  buyDealId: input.buyDealId ?? 'BUY-2',
  pricePerCredit: input.pricePerCredit ?? 10,
  creditAmount: input.creditAmount ?? 5,
  sourceAccountNumber: input.sourceAccountNumber ?? 'PURO-SELL-1',
  purchaseType: input.purchaseType ?? 'PURCHASE',
  status: input.status ?? 'READY_TO_SETTLE',
  operationId: input.operationId,
})

const operation = (input: Partial<PuroOperation>): PuroOperation => ({
  operationId: input.operationId ?? 'OP-1',
  buyDealId: input.buyDealId,
  type: input.type ?? 'TRANSFER',
  status: input.status ?? 'CREATED',
  sourceAccountNumber: input.sourceAccountNumber ?? 'PURO-SELL-1',
  creditAmount: input.creditAmount ?? 5,
  createdAt: input.createdAt,
})

const buyDeal = (operations: PuroOperation[]): BuyDeal => ({
  buyDealId: 'BUY-1',
  pricePerCredit: 10,
  requestedCreditAmount: 5,
  initialCreditAmount: 5,
  remainingCreditAmount: 0,
  currency: 'EUR',
  purchaseType: 'PURCHASE',
  status: 'MATCHED',
  puroOperations: operations,
})

describe('findBlockingPuroOperationForMatch', () => {
  it('blocks settling when a previous operation from the same sell account is not successful', () => {
    const blocker = findBlockingPuroOperationForMatch({
      match: match(),
      buyDeals: [buyDeal([operation({ status: 'PENDING_APPROVAL' })])],
    })

    expect(blocker?.status).toBe('PENDING_APPROVAL')
  })

  it('does not block when same sell account operations are successful', () => {
    const blocker = findBlockingPuroOperationForMatch({
      match: match(),
      buyDeals: [buyDeal([operation({ status: 'SUCCESS' })])],
    })

    expect(blocker).toBeUndefined()
  })

  it('ignores operations from other sell accounts and the current match operation', () => {
    const blocker = findBlockingPuroOperationForMatch({
      match: match({ operationId: 'OP-CURRENT' }),
      buyDeals: [
        buyDeal([
          operation({ operationId: 'OP-CURRENT', status: 'FAILED' }),
          operation({ operationId: 'OP-OTHER', sourceAccountNumber: 'PURO-OTHER', status: 'CREATED' }),
        ]),
      ],
    })

    expect(blocker).toBeUndefined()
  })
})
