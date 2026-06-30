import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Check, Copy, Save } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useCreateSellDeal } from '../../api/queries'
import { MutationError } from '../../components/Feedback'
import { Field } from '../../components/FormFields'
import { PageHeader } from '../../components/PageHeader'
import { createSellDealSchema, type CreateSellDealFormInput, type CreateSellDealValues } from '../../domain/schemas'
import type { SellDeal } from '../../domain/types'

export const NewSellDealPage = () => {
  const mutation = useCreateSellDeal()
  const [created, setCreated] = useState<SellDeal>()
  const [copied, setCopied] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<CreateSellDealFormInput, unknown, CreateSellDealValues>({
    resolver: zodResolver(createSellDealSchema),
    defaultValues: { currency: 'EUR' },
  })

  const copy = async () => {
    if (!created) return
    await navigator.clipboard.writeText(created.puroAccountNumber)
    setCopied(true)
  }

  if (created) {
    return <>
      <PageHeader eyebrow="Sell deal created" title={created.name || created.sellDealId} description="Share this Puro receiving account with the supplier." />
      <section className="account-callout"><span>Puro receiving account</span><strong>{created.puroAccountNumber}</strong><button className="button" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy account'}</button><Link className="button button--secondary" to={`/sell-deals/${created.sellDealId}`}>Open deal</Link></section>
    </>
  }

  return <>
    <PageHeader eyebrow="Sell deals / Create" title="New sell deal" description="The backend creates a dedicated Puro receiving subaccount." actions={<Link className="button button--ghost" to="/sell-deals"><ArrowLeft size={16} />Back</Link>} />
    <form className="form-panel" onSubmit={handleSubmit(async (values) => setCreated(await mutation.mutateAsync(values)))}>
      <div className="form-section"><div className="form-section__intro"><h2>Supplier agreement</h2><p>Credit attributes will be imported from incoming Puro transactions.</p></div><div className="form-grid">
        <Field label="Admin note" error={errors.name?.message} hint="Optional name for human convenience only"><input {...register('name')} /></Field>
        <Field label="Supplier name" error={errors.supplierName?.message}><input {...register('supplierName')} /></Field>
        <Field label="Price per credit" error={errors.pricePerCredit?.message}><input type="number" step="0.01" {...register('pricePerCredit')} /></Field>
        <Field label="Currency" error={errors.currency?.message}><input maxLength={3} {...register('currency')} /></Field>
        <Field label="Notes" error={errors.notes?.message}><textarea rows={3} {...register('notes')} /></Field>
      </div></div>
      <MutationError error={mutation.error} />
      <div className="form-actions"><Link className="button button--secondary" to="/sell-deals">Cancel</Link><button className="button" disabled={mutation.isPending}><Save size={16} />{mutation.isPending ? 'Creating…' : 'Create sell deal'}</button></div>
    </form>
  </>
}
