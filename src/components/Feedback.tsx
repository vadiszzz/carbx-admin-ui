import { AlertCircle, LoaderCircle } from 'lucide-react'
import { ApiError } from '../api/client'

export const LoadingState = ({ label = 'Loading data…' }: { label?: string }) => (
  <div className="state-message">
    <LoaderCircle className="spin" size={18} />
    <span>{label}</span>
  </div>
)

export const ErrorState = ({ error }: { error: unknown }) => {
  const message =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Something went wrong.'

  return (
    <div className="state-message state-message--error">
      <AlertCircle size={18} />
      <span>{message}</span>
    </div>
  )
}

export const EmptyState = ({
  title,
  detail,
}: {
  title: string
  detail: string
}) => (
  <div className="empty-state">
    <strong>{title}</strong>
    <span>{detail}</span>
  </div>
)

export const MutationError = ({ error }: { error: unknown }) =>
  error ? <ErrorState error={error} /> : null
