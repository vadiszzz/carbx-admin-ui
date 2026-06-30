import { z } from 'zod'

const optionalText = z.string().trim().optional()
const requiredText = z.string().trim().min(1, 'Required')
const currency = z.string().trim().length(3, 'Use a 3-letter currency code')
const optionalInteger = z.preprocess(
  (value) => value === '' || value === null ? undefined : value,
  z.coerce.number().int().min(1900).max(3000).optional(),
)
const nullableDate = z.preprocess(
  (value) => value === '' ? null : value,
  z.string().trim().nullable(),
)
const optionalNullableText = z.preprocess(
  (value) => value === '' ? null : value,
  z.string().trim().nullable().optional(),
)
const retirementDetailsFormSchema = z.object({
  beneficiaryName: z.unknown().optional(),
  beneficiaryLocation: z.unknown().optional(),
  beneficiaryType: z.unknown().optional(),
  beneficiaryContactPersonEmail: z.unknown().optional(),
  countryOfConsumption: z.unknown().optional(),
  usageType: z.unknown().optional(),
  consumptionPeriodStartDate: z.unknown().optional(),
  consumptionPeriodEndDate: z.unknown().optional(),
  beneficiaryHiddenUntil: z.unknown().optional(),
  retirementPurpose: z.unknown().optional(),
  offtakeAgreementId: z.unknown().optional(),
}).passthrough()
const addNestedIssues = (context: z.RefinementCtx, issues: z.ZodIssue[]) => {
  issues.forEach((issue) => {
    context.addIssue({
      code: 'custom',
      path: ['retirementDetails', ...issue.path],
      message: issue.message,
    })
  })
}

export const createSellDealSchema = z.object({
  name: optionalText,
  supplierName: z.string().trim().min(1, 'Supplier is required'),
  pricePerCredit: z.coerce.number().positive('Price must be positive'),
  currency,
  notes: optionalText,
})

export const updateSellDealSchema = createSellDealSchema.partial()

export const retirementDetailsSchema = z.object({
  beneficiaryName: requiredText,
  beneficiaryLocation: requiredText,
  beneficiaryType: z.enum(['END_CONSUMER', 'SUPPLIER']),
  beneficiaryContactPersonEmail: z.string().trim().email('Enter a valid email'),
  countryOfConsumption: requiredText,
  usageType: z.enum([
    'BUNDLED_WITH_PRODUCT_OR_SERVICE',
    'DISCLOSURE',
    'GENERIC_COMPENSATION',
    'OTHER',
    'SPECIFIC_ACTIVITY_LIKE_FLIGHTS',
    'SUPPORT',
  ]),
  consumptionPeriodStartDate: requiredText,
  consumptionPeriodEndDate: requiredText,
  beneficiaryHiddenUntil: nullableDate,
  retirementPurpose: requiredText,
  offtakeAgreementId: optionalNullableText,
})

const rawCreateBuyDealSchema = z
  .object({
    name: optionalText,
    pricePerCredit: z.coerce.number().positive('Price must be positive'),
    requestedCreditAmount: z.coerce.number().positive('Credits to buy must be positive'),
    currency,
    vintage: optionalInteger,
    purchaseType: z.enum(['PURCHASE', 'PURCHASE_AND_RETIRE']),
    destinationAccountNumber: optionalText,
    buyersEmail: z.string().trim().email('Enter a valid buyer email').optional().or(z.literal('')),
    retirementDetails: retirementDetailsFormSchema.optional(),
  })
  .superRefine((value, context) => {
    if (value.purchaseType === 'PURCHASE' && !value.destinationAccountNumber) {
      context.addIssue({
        code: 'custom',
        path: ['destinationAccountNumber'],
        message: 'Destination Puro account is required',
      })
    }
    if (value.purchaseType === 'PURCHASE' && !value.buyersEmail) {
      context.addIssue({
        code: 'custom',
        path: ['buyersEmail'],
        message: 'Buyer email is required',
      })
    }
    if (value.purchaseType === 'PURCHASE_AND_RETIRE' && !value.retirementDetails) {
      context.addIssue({
        code: 'custom',
        path: ['retirementDetails'],
        message: 'Retirement details are required',
      })
    }
    if (value.purchaseType === 'PURCHASE_AND_RETIRE' && value.retirementDetails) {
      const retirementDetails = retirementDetailsSchema.safeParse(value.retirementDetails)
      if (!retirementDetails.success) addNestedIssues(context, retirementDetails.error.issues)
    }
  })
  .transform((value) => {
    if (value.purchaseType === 'PURCHASE') {
      const { retirementDetails, ...purchase } = value
      void retirementDetails
      return purchase
    }

    const { destinationAccountNumber, buyersEmail, ...purchaseAndRetire } = value
    void destinationAccountNumber
    void buyersEmail
    return {
      ...purchaseAndRetire,
      retirementDetails: retirementDetailsSchema.parse(value.retirementDetails),
    }
  })

export const createBuyDealSchema = rawCreateBuyDealSchema

export const updateBuyDealSchema = createBuyDealSchema

export type CreateSellDealFormInput = z.input<typeof createSellDealSchema>
export type CreateSellDealValues = z.output<typeof createSellDealSchema>
export type UpdateSellDealFormInput = z.input<typeof updateSellDealSchema>
export type UpdateSellDealValues = z.output<typeof updateSellDealSchema>
export type CreateBuyDealFormInput = z.input<typeof rawCreateBuyDealSchema>
export type CreateBuyDealValues = z.output<typeof createBuyDealSchema>
export type UpdateBuyDealFormInput = z.input<typeof rawCreateBuyDealSchema>
export type UpdateBuyDealValues = z.output<typeof updateBuyDealSchema>
