import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { useBuyDeals, useCancelMatch, useMatch, useSettleMatch } from '../../api/queries'
import { ErrorState, LoadingState, MutationError } from '../../components/Feedback'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatCredits, formatDate, formatDateTime, formatPrice } from '../../domain/format'
import { findBlockingPuroOperationForMatch } from '../../domain/puroOperationGuards'

export const MatchDetailPage = () => {
  const { matchId = '' } = useParams()
  const query = useMatch(matchId)
  const buyDealsQuery = useBuyDeals()
  const settle = useSettleMatch(matchId)
  const cancel = useCancelMatch(matchId)
  const [confirmAction, setConfirmAction] = useState<'settle' | 'cancel' | null>(null)

  if (query.isLoading) return <LoadingState label="Loading match…" />
  if (query.error) return <ErrorState error={query.error} />

  const match = query.data
  if (!match) return null

  const canSettle = match.status === 'READY_TO_SETTLE'
  const canCancel = match.status === 'READY_TO_SETTLE'
  const action = match.purchaseType === 'PURCHASE' ? 'transfer' : 'retirement'
  const isPendingPuroOperation = settle.error instanceof ApiError && settle.error.status === 409
  const blockingOperation = findBlockingPuroOperationForMatch({
    match,
    buyDeals: buyDealsQuery.data ?? [],
  })
  const isCheckingPuroOperations = buyDealsQuery.isLoading
  const cannotVerifyPuroOperations = Boolean(buyDealsQuery.error)
  const isSettleBlockedByPreviousOperation =
    isCheckingPuroOperations || cannotVerifyPuroOperations || Boolean(blockingOperation)
  const settleDisabled = settle.isPending || cancel.isPending || isSettleBlockedByPreviousOperation

  const confirmSettlement = async () => {
    if (isSettleBlockedByPreviousOperation) return
    await settle.mutateAsync()
    setConfirmAction(null)
  }

  const confirmCancel = async () => {
    await cancel.mutateAsync()
    setConfirmAction(null)
  }

  return <>
    <PageHeader eyebrow={`Match / ${match.matchId}`} title="Matched credits" description={`${formatCredits(match.creditAmount)} at ${formatPrice(match.pricePerCredit)} · ${match.vintage ?? 'any vintage'}`} actions={<><StatusBadge status={match.status} /><Link className="button button--ghost" to="/matches"><ArrowLeft size={16} />Matches</Link></>} />
    <div className="detail-grid detail-grid--equal">
      <section className="panel"><div className="panel__header"><h2>Match summary</h2></div><dl className="detail-list"><div><dt>Sell deal</dt><dd><Link className="table-link" to={`/sell-deals/${match.sellDealId}`}>{match.sellDealId}</Link></dd></div><div><dt>Buy deal</dt><dd><Link className="table-link" to={`/buy-deals/${match.buyDealId}`}>{match.buyDealId}</Link></dd></div><div><dt>Purchase type</dt><dd>{match.purchaseType.replaceAll('_', ' ')}</dd></div><div><dt>Vintage</dt><dd>{match.vintage ?? 'Any'}</dd></div><div><dt>Created</dt><dd>{formatDate(match.createdAt)}</dd></div></dl></section>
      <section className="panel"><div className="panel__header"><h2>Settlement</h2></div><dl className="detail-list"><div><dt>Source account</dt><dd><code>{match.sourceAccountNumber}</code></dd></div><div><dt>Destination account</dt><dd>{match.destinationAccountNumber ? <code>{match.destinationAccountNumber}</code> : 'Saved retirement details'}</dd></div><div><dt>Credit amount</dt><dd>{formatCredits(match.creditAmount)}</dd></div><div><dt>Operation</dt><dd>{match.operationId || 'Not settled yet'}</dd></div><div><dt>Settled at</dt><dd>{formatDate(match.settledAt)}</dd></div></dl><div className="form-actions">{canSettle ? <button className="button button--danger" onClick={() => setConfirmAction('settle')} disabled={settleDisabled}>Settle match</button> : <Link className="button button--secondary" to="/matches">Back to matches</Link>}{canCancel ? <button className="button button--secondary" onClick={() => setConfirmAction('cancel')} disabled={settle.isPending || cancel.isPending}>Cancel match</button> : null}</div>{isCheckingPuroOperations ? <div className="state-message">Checking previous Puro operation status…</div> : null}{cannotVerifyPuroOperations ? <ErrorState error={buyDealsQuery.error} /> : null}{blockingOperation ? <div className="state-message state-message--error">Previous Puro operation from this sell account is {blockingOperation.status.replaceAll('_', ' ')}. Settle is blocked until it becomes SUCCESS.{blockingOperation.lastStatusCheckedAt ? ` Last checked ${formatDateTime(blockingOperation.lastStatusCheckedAt)}.` : ''}</div> : null}{isPendingPuroOperation ? <div className="state-message state-message--error">Previous Puro operation from this sell account is still pending. Try settling again after Puro marks it SUCCESS.</div> : <MutationError error={settle.error} />}<MutationError error={cancel.error} />{match.errorMessage ? <div className="state-message state-message--error">{match.errorMessage}</div> : null}</section>
    </div>
    {confirmAction === 'settle' ? <div className="modal-backdrop" role="presentation"><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="settle-match-title"><div className="modal-card__icon"><ShieldAlert size={24} /></div><div><h2 id="settle-match-title">Confirm buyer payment received</h2><p>Only settle this match after confirming the buyer paid off-platform. Backend will use the matched source account and {formatCredits(match.creditAmount)} automatically for {action}.</p></div><div className="form-actions form-actions--modal"><button className="button button--secondary" onClick={() => setConfirmAction(null)} disabled={settle.isPending}>Cancel</button><button className="button button--danger" onClick={confirmSettlement} disabled={settleDisabled}>{settle.isPending ? 'Settling…' : 'Confirm and settle'}</button></div></section></div> : null}
    {confirmAction === 'cancel' ? <div className="modal-backdrop" role="presentation"><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="cancel-match-title"><div className="modal-card__icon"><ShieldAlert size={24} /></div><div><h2 id="cancel-match-title">Cancel this match?</h2><p>The backend will cancel the match, cancel the corresponding buy order, and release credits back to the sell deal.</p></div><div className="form-actions form-actions--modal"><button className="button button--secondary" onClick={() => setConfirmAction(null)} disabled={cancel.isPending}>Keep match</button><button className="button button--danger" onClick={confirmCancel} disabled={cancel.isPending}>{cancel.isPending ? 'Cancelling…' : 'Confirm cancellation'}</button></div></section></div> : null}
  </>
}
