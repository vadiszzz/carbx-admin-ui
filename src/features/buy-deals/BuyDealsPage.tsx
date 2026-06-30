import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useBuyDeals } from '../../api/queries'
import { EmptyState, ErrorState, LoadingState } from '../../components/Feedback'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatCreditQuantity, formatDate, formatPrice } from '../../domain/format'

export const BuyDealsPage = () => {
  const query = useBuyDeals()
  const rows = query.data ?? []

  return <>
    <PageHeader eyebrow="Carbx admin panel" title="Buy deals" description="Buyer-side requests" actions={<Link className="button" to="/buy-deals/new"><Plus size={16} />New buy deal</Link>} />
    <section className="panel">
      {query.isLoading ? <LoadingState /> : null}{query.error ? <ErrorState error={query.error} /> : null}
      {!query.isLoading && !rows.length ? <EmptyState title="No buy deals" detail="Create a purchase or purchase-and-retire deal." /> : null}
      {rows.length ? <div className="table-wrap"><table><thead><tr><th>Buy deal</th><th>Name</th><th className="number">Max price</th><th className="number">Remaining / initial</th><th>Vintage filter</th><th>Purchase type</th><th>Status</th><th>Created</th></tr></thead><tbody>{rows.map((deal) => <tr key={deal.buyDealId}><td><Link className="table-link" to={`/buy-deals/${deal.buyDealId}`}>{deal.buyDealId}</Link></td><td><strong className="cell-title">{deal.name || 'Unnamed deal'}</strong></td><td className="number">{formatPrice(deal.pricePerCredit, deal.currency)}</td><td className="number">{formatCreditQuantity(deal.remainingCreditAmount, deal.initialCreditAmount)}</td><td>{deal.vintage || 'Any'}</td><td><span className="type-badge">{deal.purchaseType.replaceAll('_', ' ')}</span></td><td><StatusBadge status={deal.status} /></td><td>{formatDate(deal.createdAt)}</td></tr>)}</tbody></table></div> : null}
    </section>
  </>
}
