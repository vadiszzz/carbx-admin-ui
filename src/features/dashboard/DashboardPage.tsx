import { ArrowRight, CircleCheck, Download, RefreshCw, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useBuyDeals, useMatches, useSellDeals } from '../../api/queries'
import { ErrorState, LoadingState } from '../../components/Feedback'
import { PageHeader } from '../../components/PageHeader'
import { formatCredits, formatDate, formatMoney } from '../../domain/format'
import { calculateOperationsStats } from '../../domain/operationsStats'

const formatMoneyTotal = (total: ReturnType<typeof calculateOperationsStats>['listedCreditsValue']) => {
  if (total.kind === 'single') return formatMoney(total.value, total.currency)
  return total.totals.map((item) => formatMoney(item.value, item.currency)).join(' + ')
}

export const DashboardPage = () => {
  const sellQuery = useSellDeals()
  const buyQuery = useBuyDeals()
  const matchesQuery = useMatches()
  if (sellQuery.isLoading || buyQuery.isLoading || matchesQuery.isLoading) return <LoadingState label="Loading Puro operations…" />
  if (sellQuery.error) return <ErrorState error={sellQuery.error} />
  if (buyQuery.error) return <ErrorState error={buyQuery.error} />
  if (matchesQuery.error) return <ErrorState error={matchesQuery.error} />
  const sellDeals = sellQuery.data ?? []
  const buyDeals = buyQuery.data ?? []
  const matches = matchesQuery.data ?? []
  const stats = calculateOperationsStats({ sellDeals, buyDeals })
  const settledMatches = matches
    .filter((match) => match.status === 'SETTLED')
    .sort((a, b) => (b.settledAt || b.updatedAt || b.createdAt || '').localeCompare(a.settledAt || a.updatedAt || a.createdAt || ''))

  return <>
    <PageHeader eyebrow="Current operations snapshot" title="Admin panel" description="CORC receiving accounts, credit batches, automatic matches and settlements." actions={<><Link className="button button--secondary" to="/sell-deals/new">New sell deal</Link><Link className="button button--secondary" to="/buy-deals/new">New buy deal</Link><Link className="button" to="/matches">Matches</Link></>} />
    <section className="stats-grid">
      {stats.awaitingCreditsCount ? <article className="stat"><span className="stat__icon"><RefreshCw size={18} /></span><span className="stat__label">Awaiting credits</span><strong>{stats.awaitingCreditsCount}</strong><small>Active sell deals to monitor</small></article> : null}
      <article className="stat"><span className="stat__icon"><Download size={18} /></span><span className="stat__label">Active sell deals</span><strong>{stats.activeSellDealsCount}</strong><small>Returned by the active sell deals API</small></article>
      <article className="stat"><span className="stat__icon"><CircleCheck size={18} /></span><span className="stat__label">Sell deals waiting for match</span><strong>{stats.sellDealsWaitingForMatchCount}</strong><small>Sell deals with remaining credits</small></article>
      <article className="stat"><span className="stat__icon"><Send size={18} /></span><span className="stat__label">Listed credits</span><strong>{formatCredits(stats.listedCredits)}</strong><small>Remaining credits across active sell deals</small></article>
      <article className="stat"><span className="stat__icon"><Send size={18} /></span><span className="stat__label">Buy orders total credits</span><strong>{formatCredits(stats.buyOrdersTotalCredits)}</strong><small>Remaining credits across active buy orders</small></article>
      <article className="stat stat--wide"><span className="stat__icon"><CircleCheck size={18} /></span><span className="stat__label">Listed credits value</span><strong>{formatMoneyTotal(stats.listedCreditsValue)}</strong><small>Remaining credits × sell price</small></article>
      <article className="stat stat--wide"><span className="stat__icon"><CircleCheck size={18} /></span><span className="stat__label">Buy orders value</span><strong>{formatMoneyTotal(stats.buyOrdersValue)}</strong><small>Remaining credits × buy price</small></article>
    </section>
    <section className="panel"><div className="panel__header"><div><span className="eyebrow">Activity</span><h2>Recently settled matches</h2></div><span className="count-badge">{settledMatches.length}</span></div>
      {!settledMatches.length ? <div className="empty-state"><strong>No settled matches</strong><span>Settled transfers and retirements will appear here after match settlement.</span></div> : <div className="table-wrap"><table><thead><tr><th>Match</th><th>Buy deal</th><th>Sell deal</th><th>Purchase type</th><th className="number">Credits</th><th>Settled</th><th aria-label="Open" /></tr></thead><tbody>{settledMatches.slice(0, 8).map((match) => <tr key={match.matchId}><td><Link className="table-link" to={`/matches/${match.matchId}`}>{match.matchId}</Link></td><td><Link className="table-link" to={`/buy-deals/${match.buyDealId}`}>{match.buyDealId}</Link></td><td><Link className="table-link" to={`/sell-deals/${match.sellDealId}`}>{match.sellDealId}</Link></td><td>{match.purchaseType.replaceAll('_', ' ')}</td><td className="number">{formatCredits(match.creditAmount)}</td><td>{formatDate(match.settledAt || match.updatedAt || match.createdAt)}</td><td><Link className="icon-button" to={`/matches/${match.matchId}`}><ArrowRight size={16} /></Link></td></tr>)}</tbody></table></div>}
    </section>
  </>
}
