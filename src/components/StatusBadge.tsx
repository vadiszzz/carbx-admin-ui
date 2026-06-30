import { getStatusTone } from '../domain/statusTone'

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={`status status--${getStatusTone(status)}`}>
    {status.replaceAll('_', ' ')}
  </span>
)
