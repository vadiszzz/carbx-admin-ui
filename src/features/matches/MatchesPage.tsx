import { ArrowRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMatches, useReadyToSettleMatches } from '../../api/queries'
import { EmptyState, ErrorState, LoadingState } from '../../components/Feedback'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatCredits, formatDate, formatPrice } from '../../domain/format'
import type { DealMatch } from '../../domain/types'

const MatchTable = ({ matches }: { matches: DealMatch[] }) => {
  if (!matches.length) {
    return <EmptyState title="No matches found" detail="Compatible sell and buy deals will appear here after backend matching." />
  }

  return <div className="table-wrap"><table><thead><tr><th>Match ID</th><th>Sell deal ID</th><th>Buy deal ID</th><th className="number">Price per credit</th><th>Vintage</th><th className="number">Credit amount</th><th>Purchase type</th><th>Status</th><th>Created</th><th aria-label="Open" /></tr></thead><tbody>{matches.map((match) => <tr key={match.matchId}><td><Link className="table-link" to={`/matches/${match.matchId}`}>{match.matchId}</Link></td><td><Link className="table-link" to={`/sell-deals/${match.sellDealId}`}>{match.sellDealId}</Link></td><td><Link className="table-link" to={`/buy-deals/${match.buyDealId}`}>{match.buyDealId}</Link></td><td className="number">{formatPrice(match.pricePerCredit)}</td><td>{match.vintage ?? 'Any'}</td><td className="number">{formatCredits(match.creditAmount)}</td><td><span className="type-badge">{match.purchaseType.replaceAll('_', ' ')}</span></td><td><StatusBadge status={match.status} /></td><td>{formatDate(match.createdAt)}</td><td><Link className="icon-button" to={`/matches/${match.matchId}`}><ArrowRight size={16} /></Link></td></tr>)}</tbody></table></div>
}

export const MatchesPage = () => {
  const [searchParams] = useSearchParams()
  const matchesQuery = useMatches()
  const readyQuery = useReadyToSettleMatches()

  if (matchesQuery.isLoading || readyQuery.isLoading) return <LoadingState label="Loading matches…" />
  if (matchesQuery.error) return <ErrorState error={matchesQuery.error} />
  if (readyQuery.error) return <ErrorState error={readyQuery.error} />

  const matches = matchesQuery.data ?? []
  const readyMatches = readyQuery.data ?? []
  const statusFilter = searchParams.get('status')
  const rows = statusFilter === 'READY_TO_SETTLE'
    ? readyMatches
    : matches.filter((match) => statusFilter ? match.status === statusFilter : match.status !== 'CANCELLED')

  return <>
    <PageHeader eyebrow="Auto matching" title="Matches" description="Backend-created matches between compatible sell deals and buy deals." actions={<>{statusFilter ? <Link className="button button--secondary" to="/matches">Show all</Link> : null}<Link className="button" to="/matches?status=READY_TO_SETTLE">{readyMatches.length} ready to settle</Link></>} />
    {readyMatches.length ? <section className="account-callout account-callout--compact"><span>Settlement queue</span><strong>{readyMatches.length} ready match{readyMatches.length === 1 ? '' : 'es'}</strong><Link className="button" to={`/matches/${readyMatches[0].matchId}`}>Open next match</Link></section> : null}
    <section className="panel">
      <MatchTable matches={rows} />
    </section>
  </>
}
