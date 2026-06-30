export const formatCredits = (value: number) =>
  `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(value)} credits`

export const formatCreditQuantity = (remaining: number, initial: number) =>
  `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(remaining)} / ${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(initial)} credits`

export const formatMoney = (value: number, currency = 'EUR') =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)

export const formatPrice = (value: number, currency = 'EUR') =>
  `${new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)}/credit`

export const formatDate = (value?: string) => {
  if (!value) return 'Not recorded'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export const formatDateTime = (value?: string) => {
  if (!value) return 'Not recorded'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}
