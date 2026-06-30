const toneByStatus: Record<string, string> = {
  CREDITS_RECEIVED: 'positive',
  PARTIALLY_MATCHED: 'accent',
  MATCHED: 'positive',
  READY_TO_MATCH: 'warning',
  SETTLED: 'positive',
  COMPLETED: 'positive',
  CLOSED: 'positive',
  SUCCESS: 'positive',
  UNKNOWN: 'neutral',
  CREATED: 'warning',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'warning',
  REJECTED: 'negative',
  DRAFT: 'neutral',
  AWAITING_CREDITS: 'warning',
  READY_TO_SETTLE: 'warning',
  PENDING: 'warning',
  PROCESSING: 'accent',
  CANCELLED: 'negative',
  FAILED: 'negative',
}

export const getStatusTone = (status: string) => toneByStatus[status] ?? 'neutral'
