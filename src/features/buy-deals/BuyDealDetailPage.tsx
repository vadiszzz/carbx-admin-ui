import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { useBuyDeal, useUpdateBuyDeal } from '../../api/queries'
import { EmptyState, ErrorState, LoadingState, MutationError } from '../../components/Feedback'
import { Field } from '../../components/FormFields'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatCreditQuantity, formatCredits, formatDate, formatDateTime, formatPrice } from '../../domain/format'
import { puroBeneficiaryTypeOptions, puroUsageTypeOptions } from '../../domain/retirementOptions'
import {
  updateBuyDealSchema,
  type UpdateBuyDealFormInput,
  type UpdateBuyDealValues,
} from '../../domain/schemas'
import type { BuyDeal } from '../../domain/types'

const canEditBuyDeal = (status: string) => !['SETTLED', 'CANCELLED'].includes(status)

const EditBuyDealForm = ({ deal, onDone }: { deal: BuyDeal; onDone: () => void }) => {
  const mutation = useUpdateBuyDeal(deal.buyDealId)
  const { register, handleSubmit, control, formState: { errors } } = useForm<UpdateBuyDealFormInput, unknown, UpdateBuyDealValues>({
    resolver: zodResolver(updateBuyDealSchema),
    shouldUnregister: true,
    defaultValues: {
      name: deal.name ?? '',
      pricePerCredit: deal.pricePerCredit,
      requestedCreditAmount: deal.requestedCreditAmount,
      currency: deal.currency,
      vintage: deal.vintage,
      purchaseType: deal.purchaseType,
      destinationAccountNumber: deal.destinationAccountNumber ?? '',
      buyersEmail: deal.buyersEmail ?? '',
      retirementDetails: deal.retirementDetails,
    },
  })
  const purchaseType = useWatch({ control, name: 'purchaseType' })

  const submit = async (values: UpdateBuyDealValues) => {
    await mutation.mutateAsync(values)
    onDone()
  }

  return <form className="compact-form" onSubmit={handleSubmit(submit)}>
    <div className="form-grid">
      <Field label="Deal name" error={errors.name?.message} hint="Optional. Backend generates one if empty."><input {...register('name')} /></Field>
      <Field label="Price per credit" error={errors.pricePerCredit?.message}><input type="number" step="0.01" {...register('pricePerCredit')} /></Field>
      <Field label="Credits to buy" error={errors.requestedCreditAmount?.message}><input type="number" step="1" {...register('requestedCreditAmount')} /></Field>
      <Field label="Currency" error={errors.currency?.message}><input maxLength={3} {...register('currency')} /></Field>
      <Field label="Vintage filter" error={errors.vintage?.message} hint="Leave empty to match any vintage"><input type="number" {...register('vintage')} /></Field>
      <Field label="Purchase type" error={errors.purchaseType?.message}><select {...register('purchaseType')}><option value="PURCHASE">Purchase</option><option value="PURCHASE_AND_RETIRE">Purchase and retire</option></select></Field>
      {purchaseType === 'PURCHASE' ? <Field label="Destination Puro account" error={errors.destinationAccountNumber?.message}><input {...register('destinationAccountNumber')} /></Field> : null}
      {purchaseType === 'PURCHASE' ? <Field label="Buyer email" error={errors.buyersEmail?.message}><input type="email" {...register('buyersEmail')} /></Field> : null}
    </div>
    {purchaseType === 'PURCHASE_AND_RETIRE' ? <div className="form-section form-section--compact"><div className="form-section__intro"><h2>Retirement details</h2></div><div className="form-grid">
      <Field label="Usage type" error={errors.retirementDetails?.usageType?.message}><select {...register('retirementDetails.usageType')}><option value="">Select usage type</option>{puroUsageTypeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>
      <Field label="Beneficiary name" error={errors.retirementDetails?.beneficiaryName?.message}><input {...register('retirementDetails.beneficiaryName')} /></Field>
      <Field label="Beneficiary location" error={errors.retirementDetails?.beneficiaryLocation?.message}><input {...register('retirementDetails.beneficiaryLocation')} /></Field>
      <Field label="Beneficiary type" error={errors.retirementDetails?.beneficiaryType?.message}><select {...register('retirementDetails.beneficiaryType')}><option value="">Select beneficiary type</option>{puroBeneficiaryTypeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>
      <Field label="Contact email" error={errors.retirementDetails?.beneficiaryContactPersonEmail?.message}><input type="email" {...register('retirementDetails.beneficiaryContactPersonEmail')} /></Field>
      <Field label="Country of consumption" error={errors.retirementDetails?.countryOfConsumption?.message}><input {...register('retirementDetails.countryOfConsumption')} /></Field>
      <Field label="Consumption period start" error={errors.retirementDetails?.consumptionPeriodStartDate?.message}><input type="date" {...register('retirementDetails.consumptionPeriodStartDate')} /></Field>
      <Field label="Consumption period end" error={errors.retirementDetails?.consumptionPeriodEndDate?.message}><input type="date" {...register('retirementDetails.consumptionPeriodEndDate')} /></Field>
      <Field label="Beneficiary hidden until" error={errors.retirementDetails?.beneficiaryHiddenUntil?.message} hint="Leave empty to send null"><input type="date" {...register('retirementDetails.beneficiaryHiddenUntil')} /></Field>
      <Field label="Retirement purpose" error={errors.retirementDetails?.retirementPurpose?.message}><input {...register('retirementDetails.retirementPurpose')} /></Field>
      <Field label="Offtake agreement ID" error={errors.retirementDetails?.offtakeAgreementId?.message} hint="Optional"><input {...register('retirementDetails.offtakeAgreementId')} /></Field>
    </div></div> : null}
    <MutationError error={mutation.error} />
    <div className="form-actions compact-actions"><button type="button" className="button button--secondary" onClick={onDone}>Cancel</button><button className="button" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save changes'}</button></div>
  </form>
}

export const BuyDealDetailPage = () => {
  const { buyDealId = '' } = useParams()
  const query = useBuyDeal(buyDealId)
  const [editing, setEditing] = useState(false)
  if (query.isLoading) return <LoadingState label="Loading buy deal…" />
  if (query.error) return <ErrorState error={query.error} />
  const deal = query.data
  if (!deal) return null
  const operations = deal.puroOperations ?? deal.operations ?? []
  const retirement = deal.retirementDetails

  return <>
    <PageHeader eyebrow={`Buy deal / ${deal.buyDealId}`} title={deal.name || deal.buyDealId} description={`Buy up to ${formatPrice(deal.pricePerCredit, deal.currency)}; matches execute at sell deal price.`} actions={<><StatusBadge status={deal.status} />{canEditBuyDeal(deal.status) ? <button className="button button--secondary" onClick={() => setEditing((value) => !value)}>{editing ? 'Close edit' : 'Edit deal'}</button> : null}<Link className="button button--ghost" to="/buy-deals"><ArrowLeft size={16} />Buy deals</Link></>} />
    {editing ? <section className="panel"><div className="panel__header"><h2>Edit buy deal</h2></div><div className="panel__subsection"><EditBuyDealForm deal={deal} onDone={() => setEditing(false)} /></div></section> : null}
    <div className="detail-grid detail-grid--equal"><section className="panel"><div className="panel__header"><h2>Deal summary</h2></div><dl className="detail-list"><div><dt>Purchase type</dt><dd>{deal.purchaseType.replaceAll('_', ' ')}</dd></div><div><dt>Remaining / initial</dt><dd>{formatCreditQuantity(deal.remainingCreditAmount, deal.initialCreditAmount)}</dd></div><div><dt>Vintage filter</dt><dd>{deal.vintage || 'Any'}</dd></div><div><dt>Destination account</dt><dd>{deal.destinationAccountNumber || 'Retirement through Puro'}</dd></div><div><dt>Buyer email</dt><dd>{deal.buyersEmail || 'Not needed for retirement'}</dd></div></dl></section>
      <section className="panel"><div className="panel__header"><div><span className="eyebrow">Auto matching</span><h2>Settlement through matches</h2></div></div><div className="panel__subsection"><p className="muted-copy">The backend creates compatible matches and owns the settlement source account and credit amount. Open Matches to settle after buyer payment is confirmed off-platform.</p><div className="form-actions compact-actions"><Link className="button" to="/matches">Open matches</Link></div></div></section>
    </div>
    {retirement ? <section className="panel"><div className="panel__header"><h2>Saved retirement details</h2></div><dl className="detail-list detail-list--columns"><div><dt>Beneficiary</dt><dd>{retirement.beneficiaryName || 'Not provided'}</dd></div><div><dt>Location</dt><dd>{retirement.beneficiaryLocation || 'Not provided'}</dd></div><div><dt>Usage type</dt><dd>{retirement.usageType || 'Not provided'}</dd></div><div><dt>Purpose</dt><dd>{retirement.retirementPurpose || 'Not provided'}</dd></div><div><dt>Country of consumption</dt><dd>{retirement.countryOfConsumption || 'Not provided'}</dd></div><div><dt>Offtake agreement</dt><dd>{retirement.offtakeAgreementId || 'Not provided'}</dd></div></dl></section> : null}
    <section className="panel"><div className="panel__header"><div><span className="eyebrow">Audit trail</span><h2>Puro operations history</h2></div><span className="count-badge">{operations.length}</span></div>{!operations.length ? <EmptyState title="No Puro operations yet" detail="Completed transfers or retirements will appear here." /> : <div className="table-wrap"><table><thead><tr><th>Operation</th><th>Status</th><th>Last checked</th><th className="number">Credits</th><th>Source account</th><th>Destination / transaction</th><th>Created</th></tr></thead><tbody>{operations.map((operation, index) => <tr key={operation.operationId || operation.puroTransactionId || index}><td>{operation.type || deal.purchaseType}</td><td>{operation.status ? <StatusBadge status={operation.status} /> : '—'}</td><td>{formatDateTime(operation.lastStatusCheckedAt)}</td><td className="number">{operation.creditAmount === undefined ? '—' : formatCredits(operation.creditAmount)}</td><td>{operation.sourceAccountNumber || '—'}</td><td>{operation.destinationAccountNumber || operation.puroTransactionId || operation.reference || '—'}</td><td>{formatDate(operation.occurredAt || operation.createdAt)}</td></tr>)}</tbody></table></div>}</section>
  </>
}
