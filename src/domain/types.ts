export type SellDealStatus =
  | 'AWAITING_CREDITS'
  | 'CREDITS_RECEIVED'
  | 'PARTIALLY_MATCHED'
  | 'MATCHED'
  | 'CLOSED'
  | 'CANCELLED'

export type BuyDealStatus =
  | 'READY_TO_MATCH'
  | 'PARTIALLY_MATCHED'
  | 'MATCHED'
  | 'SETTLED'
  | 'CANCELLED'

export type PurchaseType = 'PURCHASE' | 'PURCHASE_AND_RETIRE'
export type MatchStatus = 'READY_TO_SETTLE' | 'SETTLED' | 'CANCELLED' | 'FAILED'
export type PuroOperationStatus =
  | 'UNKNOWN'
  | 'SUCCESS'
  | 'FAILED'
  | 'CREATED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
export type PuroBeneficiaryType = 'END_CONSUMER' | 'SUPPLIER'
export type PuroUsageType =
  | 'BUNDLED_WITH_PRODUCT_OR_SERVICE'
  | 'DISCLOSURE'
  | 'GENERIC_COMPENSATION'
  | 'OTHER'
  | 'SPECIFIC_ACTIVITY_LIKE_FLIGHTS'
  | 'SUPPORT'

export type CreditBatch = {
  creditBatchId: string
  sellDealId: string
  puroTransactionId: string
  sourceAccountNumber?: string
  destinationAccountNumber: string
  creditAmount: number
  certificates?: string
  methodologyCode?: string
  methodologyName?: string
  productionFacilityCode?: string
  vintage?: number
  creditType?: string
  issuanceDate?: string
  createdAt?: string
}

export type SellDeal = {
  sellDealId: string
  name?: string
  supplierName: string
  pricePerCredit: number
  currency: string
  puroAccountNumber: string
  status: SellDealStatus
  receivedCredits: number
  initialCredits: number
  remainingCredits: number
  creditBatches?: CreditBatch[]
  notes?: string
  createdAt?: string
}

export type PuroRetirementDetails = {
  beneficiaryName: string
  beneficiaryLocation: string
  beneficiaryType: PuroBeneficiaryType
  beneficiaryContactPersonEmail: string
  countryOfConsumption: string
  usageType: PuroUsageType
  consumptionPeriodStartDate: string
  consumptionPeriodEndDate: string
  beneficiaryHiddenUntil: string | null
  retirementPurpose: string
  offtakeAgreementId?: string | null
}

export type PuroOperation = {
  operationId: string
  buyDealId?: string
  type: 'TRANSFER' | 'RETIREMENT'
  status: PuroOperationStatus
  lastStatusCheckedAt?: string
  creditAmount?: number
  sourceAccountNumber?: string
  destinationAccountNumber?: string
  puroTransactionId?: string
  reference?: string
  requestPayload?: Record<string, unknown>
  responsePayload?: Record<string, unknown>
  createdAt?: string
  updatedAt?: string
  occurredAt?: string
}

export type BuyDeal = {
  buyDealId: string
  name?: string
  pricePerCredit: number
  requestedCreditAmount: number
  initialCreditAmount: number
  remainingCreditAmount: number
  currency: string
  vintage?: number
  purchaseType: PurchaseType
  destinationAccountNumber?: string
  buyersEmail?: string
  retirementDetails?: PuroRetirementDetails
  status: BuyDealStatus
  operations?: PuroOperation[]
  puroOperations?: PuroOperation[]
  createdAt?: string
}

export type CreateSellDealInput = {
  name?: string
  supplierName: string
  pricePerCredit: number
  currency?: string
  notes?: string
}

export type UpdateSellDealInput = Partial<CreateSellDealInput>

export type CreateBuyDealInput = {
  name?: string
  pricePerCredit: number
  requestedCreditAmount: number
  currency?: string
  vintage?: number
  purchaseType: PurchaseType
  destinationAccountNumber?: string
  buyersEmail?: string
  retirementDetails?: PuroRetirementDetails
}

export type UpdateBuyDealInput = Partial<CreateBuyDealInput>

export type SyncIncomingCreditsResponse = {
  imported: number
  skipped: number
}

export type DealMatch = {
  matchId: string
  sellDealId: string
  buyDealId: string
  pricePerCredit: number
  vintage?: number
  creditAmount: number
  sourceAccountNumber: string
  destinationAccountNumber?: string
  purchaseType: PurchaseType
  status: MatchStatus
  operationId?: string
  settledAt?: string
  errorMessage?: string
  createdAt?: string
  updatedAt?: string
}
