export const puroBeneficiaryTypeOptions = [
  { value: 'END_CONSUMER', label: 'End consumer' },
  { value: 'SUPPLIER', label: 'Supplier' },
] as const

export const puroUsageTypeOptions = [
  { value: 'GENERIC_COMPENSATION', label: 'Corporate claim' },
  { value: 'BUNDLED_WITH_PRODUCT_OR_SERVICE', label: 'Bundled with product or service' },
  { value: 'DISCLOSURE', label: 'Disclosure' },
  { value: 'OTHER', label: 'Other' },
  { value: 'SPECIFIC_ACTIVITY_LIKE_FLIGHTS', label: 'Specific activity like flights' },
  { value: 'SUPPORT', label: 'Support' },
] as const
