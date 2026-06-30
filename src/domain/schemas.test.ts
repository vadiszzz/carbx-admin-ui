import { describe, expect, it } from 'vitest'
import {
  createBuyDealSchema,
  createSellDealSchema,
  retirementDetailsSchema,
  updateBuyDealSchema,
  updateSellDealSchema,
} from './schemas'

describe('createSellDealSchema', () => {
  it('requires a supplier and positive price per credit', () => {
    expect(
      createSellDealSchema.safeParse({
        supplierName: '',
        pricePerCredit: 0,
        currency: 'EUR',
      }).success,
    ).toBe(false)
  })

  it('strips manual deal IDs and requested amount from submitted sell deals', () => {
    const result = createSellDealSchema.parse({
      sellDealId: 'SELL-MANUAL',
      name: 'Admin note',
      supplierName: 'Supplier',
      pricePerCredit: 20,
      requestedCreditAmount: 100,
      currency: 'EUR',
    })

    expect(result).toEqual({
      name: 'Admin note',
      supplierName: 'Supplier',
      pricePerCredit: 20,
      currency: 'EUR',
    })
  })
})

describe('updateSellDealSchema', () => {
  it('allows editable sell deal fields and strips protected fields', () => {
    const result = updateSellDealSchema.parse({
      sellDealId: 'SELL-1',
      puroAccountNumber: 'PURO-1',
      status: 'CLOSED',
      receivedCredits: 10,
      name: 'Updated',
      supplierName: 'Supplier',
      pricePerCredit: 22,
      currency: 'EUR',
      notes: 'Internal note',
    })

    expect(result).toEqual({
      name: 'Updated',
      supplierName: 'Supplier',
      pricePerCredit: 22,
      currency: 'EUR',
      notes: 'Internal note',
    })
  })
})

describe('createBuyDealSchema', () => {
  it('requires destination Puro account and buyer email for PURCHASE', () => {
    const result = createBuyDealSchema.safeParse({
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      purchaseType: 'PURCHASE',
    })

    expect(result.success).toBe(false)
  })

  it('requires retirement details for PURCHASE_AND_RETIRE', () => {
    const result = createBuyDealSchema.safeParse({
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      purchaseType: 'PURCHASE_AND_RETIRE',
    })

    expect(result.success).toBe(false)
  })

  it('requires a positive requested credit amount', () => {
    expect(
      createBuyDealSchema.safeParse({
        pricePerCredit: 25,
        requestedCreditAmount: 0,
        currency: 'EUR',
        purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
    }).success,
    ).toBe(false)
  })

  it('requires a valid buyer email for PURCHASE', () => {
    expect(
      createBuyDealSchema.safeParse({
        pricePerCredit: 25,
        requestedCreditAmount: 10,
        currency: 'EUR',
        purchaseType: 'PURCHASE',
        destinationAccountNumber: 'PURO-DEST',
        buyersEmail: 'not-an-email',
      }).success,
    ).toBe(false)
  })

  it('treats an empty vintage filter as any vintage', () => {
    const result = createBuyDealSchema.parse({
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      vintage: '',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
    })

    expect(result.vintage).toBeUndefined()
  })

  it('strips manual deal IDs, supplier name, and notes from submitted buy deals', () => {
    const result = createBuyDealSchema.parse({
      buyDealId: 'BUY-MANUAL',
      name: 'Admin note',
      supplierName: 'Supplier',
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
      notes: 'Should not be submitted',
    })

    expect(result).toEqual({
      name: 'Admin note',
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
    })
  })

  it('ignores hidden retirement fields when toggled back to PURCHASE', () => {
    const result = createBuyDealSchema.parse({
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
      retirementDetails: {
        beneficiaryName: '',
        beneficiaryLocation: '',
        beneficiaryType: '',
        beneficiaryContactPersonEmail: '',
        countryOfConsumption: '',
        usageType: '',
        consumptionPeriodStartDate: '',
        consumptionPeriodEndDate: '',
        beneficiaryHiddenUntil: '',
        retirementPurpose: '',
      },
    })

    expect(result).toEqual({
      pricePerCredit: 25,
      requestedCreditAmount: 10,
      currency: 'EUR',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
    })
  })
})

describe('retirementDetailsSchema', () => {
  const validRetirementDetails = {
    beneficiaryName: 'Buyer',
    beneficiaryLocation: 'FI',
    beneficiaryType: 'END_CONSUMER',
    beneficiaryContactPersonEmail: 'buyer@example.com',
    countryOfConsumption: 'FI',
    usageType: 'GENERIC_COMPENSATION',
    consumptionPeriodStartDate: '2026-01-01',
    consumptionPeriodEndDate: '2026-12-31',
    beneficiaryHiddenUntil: null,
    retirementPurpose: 'Corporate claim',
  }

  it('accepts Puro enum values and required beneficiary hidden value', () => {
    expect(retirementDetailsSchema.parse(validRetirementDetails)).toEqual(validRetirementDetails)
  })

  it('normalizes an empty beneficiary hidden date to null', () => {
    const result = retirementDetailsSchema.parse({
      ...validRetirementDetails,
      beneficiaryHiddenUntil: '',
    })

    expect(result.beneficiaryHiddenUntil).toBeNull()
  })

  it('rejects old beneficiary type and usage type values', () => {
    expect(
      retirementDetailsSchema.safeParse({
        ...validRetirementDetails,
        beneficiaryType: 'COMPANY',
        usageType: 'Corporate claim',
      }).success,
    ).toBe(false)
  })

  it('strips public statement URL and keeps optional offtake agreement id', () => {
    const result = retirementDetailsSchema.parse({
      ...validRetirementDetails,
      offtakeAgreementId: 'OA-1',
      publicStatementUrl: 'https://example.com/statement',
    })

    expect(result).toEqual({
      ...validRetirementDetails,
      offtakeAgreementId: 'OA-1',
    })
  })
})

describe('updateBuyDealSchema', () => {
  it('allows editable buy deal fields and strips protected and removed fields', () => {
    const result = updateBuyDealSchema.parse({
      buyDealId: 'BUY-1',
      status: 'SETTLED',
      operations: [],
      name: 'Updated',
      supplierName: 'Buyer',
      pricePerCredit: 30,
      requestedCreditAmount: 5,
      currency: 'EUR',
      vintage: '',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
      notes: 'Should not be submitted',
    })

    expect(result).toEqual({
      name: 'Updated',
      pricePerCredit: 30,
      requestedCreditAmount: 5,
      currency: 'EUR',
      vintage: undefined,
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
    })
  })
})
