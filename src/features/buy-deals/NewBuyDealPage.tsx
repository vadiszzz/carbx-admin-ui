import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Save } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useCreateBuyDeal } from '../../api/queries'
import { MutationError } from '../../components/Feedback'
import { Field } from '../../components/FormFields'
import { PageHeader } from '../../components/PageHeader'
import { puroBeneficiaryTypeOptions, puroUsageTypeOptions } from '../../domain/retirementOptions'
import { createBuyDealSchema, type CreateBuyDealFormInput, type CreateBuyDealValues } from '../../domain/schemas'

export const NewBuyDealPage = () => {
  const navigate = useNavigate()
  const mutation = useCreateBuyDeal()
  const { register, handleSubmit, control, formState: { errors } } = useForm<CreateBuyDealFormInput, unknown, CreateBuyDealValues>({
    resolver: zodResolver(createBuyDealSchema),
    shouldUnregister: true,
    defaultValues: { currency: 'EUR', purchaseType: 'PURCHASE' },
  })
  const purchaseType = useWatch({ control, name: 'purchaseType' })

  return <>
    <PageHeader eyebrow="Buy deals / Create" title="New buy deal" description="Leave the deal name empty to let the backend generate one." actions={<Link className="button button--ghost" to="/buy-deals"><ArrowLeft size={16} />Back</Link>} />
    <form className="form-panel" onSubmit={handleSubmit(async (values) => {
      const deal = await mutation.mutateAsync(values)
      navigate(`/buy-deals/${deal.buyDealId}`)
    })}>
      <div className="form-section"><div className="form-section__intro"><h2>Purchase terms</h2><p>Buy price can match sell deals at equal or lower sell prices.</p></div><div className="form-grid">
        <Field label="Deal name" error={errors.name?.message} hint="Optional. Backend generates one if empty."><input {...register('name')} /></Field>
        <Field label="Price per credit" error={errors.pricePerCredit?.message}><input type="number" step="0.01" {...register('pricePerCredit')} /></Field>
        <Field label="Credits to buy" error={errors.requestedCreditAmount?.message}><input type="number" step="1" {...register('requestedCreditAmount')} /></Field>
        <Field label="Currency" error={errors.currency?.message}><input maxLength={3} {...register('currency')} /></Field>
        <Field label="Vintage filter" error={errors.vintage?.message} hint="Leave empty to match any vintage"><input type="number" {...register('vintage')} /></Field>
        <Field label="Purchase type" error={errors.purchaseType?.message}><select {...register('purchaseType')}><option value="PURCHASE">Purchase</option><option value="PURCHASE_AND_RETIRE">Purchase and retire</option></select></Field>
        {purchaseType === 'PURCHASE' ? <Field label="Destination Puro account" error={errors.destinationAccountNumber?.message}><input {...register('destinationAccountNumber')} /></Field> : null}
        {purchaseType === 'PURCHASE' ? <Field label="Buyer email" error={errors.buyersEmail?.message} hint="Sent to Puro during settlement"><input type="email" {...register('buyersEmail')} /></Field> : null}
      </div></div>
      {purchaseType === 'PURCHASE_AND_RETIRE' ? <div className="form-section"><div className="form-section__intro"><h2>Retirement details</h2><p>Saved with the deal and used for Puro retirement.</p></div><div className="form-grid">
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
      <div className="form-actions"><Link className="button button--secondary" to="/buy-deals">Cancel</Link><button className="button" disabled={mutation.isPending}><Save size={16} />{mutation.isPending ? 'Creating…' : 'Create buy deal'}</button></div>
    </form>
  </>
}
