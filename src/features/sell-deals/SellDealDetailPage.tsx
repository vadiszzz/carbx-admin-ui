import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Copy, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { useSellDeal, useSyncIncomingCredits, useUpdateSellDeal } from '../../api/queries'
import { EmptyState, ErrorState, LoadingState, MutationError } from '../../components/Feedback'
import { Field } from '../../components/FormFields'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatCreditQuantity, formatCredits, formatDate, formatPrice } from '../../domain/format'
import {
  updateSellDealSchema,
  type UpdateSellDealFormInput,
  type UpdateSellDealValues,
} from '../../domain/schemas'
import type { SellDeal } from '../../domain/types'

const canEditSellDeal = (status: string) => !['CLOSED', 'CANCELLED'].includes(status)

const EditSellDealForm = ({ deal, onDone }: { deal: SellDeal; onDone: () => void }) => {
  const mutation = useUpdateSellDeal(deal.sellDealId)
  const { register, handleSubmit, formState: { errors } } = useForm<UpdateSellDealFormInput, unknown, UpdateSellDealValues>({
    resolver: zodResolver(updateSellDealSchema),
    defaultValues: {
      name: deal.name ?? '',
      supplierName: deal.supplierName,
      pricePerCredit: deal.pricePerCredit,
      currency: deal.currency,
      notes: deal.notes ?? '',
    },
  })

  const submit = async (values: UpdateSellDealValues) => {
    await mutation.mutateAsync(values)
    onDone()
  }

  return <form className="compact-form" onSubmit={handleSubmit(submit)}>
    <div className="form-grid">
      <Field label="Admin note" error={errors.name?.message}><input {...register('name')} /></Field>
      <Field label="Supplier name" error={errors.supplierName?.message}><input {...register('supplierName')} /></Field>
      <Field label="Price per credit" error={errors.pricePerCredit?.message}><input type="number" step="0.01" {...register('pricePerCredit')} /></Field>
      <Field label="Currency" error={errors.currency?.message}><input maxLength={3} {...register('currency')} /></Field>
      <Field label="Notes" error={errors.notes?.message}><textarea rows={3} {...register('notes')} /></Field>
    </div>
    <MutationError error={mutation.error} />
    <div className="form-actions compact-actions"><button type="button" className="button button--secondary" onClick={onDone}>Cancel</button><button className="button" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save changes'}</button></div>
  </form>
}

export const SellDealDetailPage = () => {
  const { sellDealId = '' } = useParams()
  const query = useSellDeal(sellDealId)
  const sync = useSyncIncomingCredits(sellDealId)
  const [editing, setEditing] = useState(false)
  if (query.isLoading) return <LoadingState label="Loading sell deal…" />
  if (query.error) return <ErrorState error={query.error} />
  const deal = query.data
  if (!deal) return null
  const batches = deal.creditBatches ?? []

  return <>
    <PageHeader eyebrow={`Sell deal / ${deal.sellDealId}`} title={deal.name || deal.supplierName} description={`${deal.supplierName} · ${formatPrice(deal.pricePerCredit, deal.currency)}`} actions={<><StatusBadge status={deal.status} />{canEditSellDeal(deal.status) ? <button className="button button--secondary" onClick={() => setEditing((value) => !value)}>{editing ? 'Close edit' : 'Edit deal'}</button> : null}<Link className="button button--ghost" to="/sell-deals"><ArrowLeft size={16} />Sell deals</Link></>} />
    <section className="account-callout account-callout--compact"><span>Puro receiving account</span><strong>{deal.puroAccountNumber}</strong><button className="button button--secondary" onClick={() => navigator.clipboard.writeText(deal.puroAccountNumber)}><Copy size={16} />Copy</button><button className="button" onClick={() => sync.mutate()} disabled={sync.isPending}><RefreshCw size={16} className={sync.isPending ? 'spin' : ''} />{sync.isPending ? 'Syncing…' : 'Sync incoming credits'}</button></section>
    {editing ? <section className="panel"><div className="panel__header"><h2>Edit sell deal</h2></div><div className="panel__subsection"><EditSellDealForm deal={deal} onDone={() => setEditing(false)} /></div></section> : null}
    <MutationError error={sync.error} />
    {sync.data ? <div className="success-message">Imported {sync.data.imported}; skipped {sync.data.skipped} existing transactions.</div> : null}
    <section className="stats-grid stats-grid--three"><article className="stat"><span className="stat__label">Remaining / initial</span><strong>{formatCreditQuantity(deal.remainingCredits, deal.initialCredits)}</strong><small>Unallocated over all received credits</small></article><article className="stat"><span className="stat__label">Credit batches</span><strong>{batches.length}</strong><small>One row per Puro transaction</small></article><article className="stat"><span className="stat__label">Status</span><strong className="stat__status"><StatusBadge status={deal.status} /></strong><small>{deal.notes || 'No notes'}</small></article></section>
    <section className="panel"><div className="panel__header"><div><span className="eyebrow">Puro transactions</span><h2>Credit batches</h2></div><span className="count-badge">{batches.length}</span></div>
      {!batches.length ? <EmptyState title="No credits received" detail="Sync after the supplier sends credits to the receiving account." /> : <div className="table-wrap"><table><thead><tr><th>Puro transaction</th><th className="number">Credits</th><th>Source account</th><th>Vintage</th><th>Methodology</th><th>Production facility</th><th>Certificates</th><th>Credit type</th><th>Created</th></tr></thead><tbody>{batches.map((batch) => <tr key={batch.creditBatchId}><td><code>{batch.puroTransactionId}</code></td><td className="number">{formatCredits(batch.creditAmount)}</td><td>{batch.sourceAccountNumber || '—'}</td><td>{batch.vintage || '—'}</td><td>{batch.methodologyName || batch.methodologyCode || '—'}</td><td>{batch.productionFacilityCode || '—'}</td><td>{batch.certificates || '—'}</td><td>{batch.creditType || '—'}</td><td>{formatDate(batch.createdAt)}</td></tr>)}</tbody></table></div>}
    </section>
  </>
}
