import { Plus, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSellDeals, useSyncIncomingCredits } from '../../api/queries'
import { EmptyState, ErrorState, LoadingState, MutationError } from '../../components/Feedback'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatCreditQuantity, formatDate, formatPrice } from '../../domain/format'

const SyncButton = ({ id }: { id: string }) => {
  const mutation = useSyncIncomingCredits(id)
  return (
    <>
      <button className="icon-button" title="Sync incoming credits" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        <RefreshCw size={15} className={mutation.isPending ? 'spin' : ''} />
      </button>
      <MutationError error={mutation.error} />
    </>
  )
}

export const SellDealsPage = () => {
  const query = useSellDeals()
  const rows = query.data ?? []

  return (
    <>
      <PageHeader eyebrow="Carbx admin panel" title="Sell deals" description="Receiving accounts and incoming CORC credit batches." actions={<Link className="button" to="/sell-deals/new"><Plus size={16} />New sell deal</Link>} />
      <section className="panel">
        {query.isLoading ? <LoadingState /> : null}
        {query.error ? <ErrorState error={query.error} /> : null}
        {!query.isLoading && !rows.length ? <EmptyState title="No sell deals" detail="Create a deal to generate a Puro receiving account." /> : null}
        {rows.length ? <div className="table-wrap"><table><thead><tr><th>Sell deal</th><th>Name / supplier</th><th className="number">Price</th><th>Puro receiving account</th><th>Status</th><th className="number">Remaining / initial</th><th>Created</th><th aria-label="Sync" /></tr></thead><tbody>
          {rows.map((deal) => <tr key={deal.sellDealId}><td><Link className="table-link" to={`/sell-deals/${deal.sellDealId}`}>{deal.sellDealId}</Link></td><td><strong className="cell-title">{deal.name || 'Unnamed deal'}</strong><span className="cell-subtitle">{deal.supplierName}</span></td><td className="number">{formatPrice(deal.pricePerCredit, deal.currency)}</td><td><code className="account-number">{deal.puroAccountNumber}</code></td><td><StatusBadge status={deal.status} /></td><td className="number">{formatCreditQuantity(deal.remainingCredits, deal.initialCredits)}</td><td>{formatDate(deal.createdAt)}</td><td><SyncButton id={deal.sellDealId} /></td></tr>)}
        </tbody></table></div> : null}
      </section>
    </>
  )
}
