'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';

export function InvoiceCalculator() {
  const locale = useLocale();
  const t = useTranslations('calculators.invoice');
  const [serviceAmount, setServiceAmount] = useState('1200');
  const [expenses, setExpenses] = useState('150');
  const [discountRate, setDiscountRate] = useState('0');
  const [taxRate, setTaxRate] = useState('10');
  const [depositRate, setDepositRate] = useState('30');

  const formatter = useMemo(
    () => ({
      currency: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }),
      decimal: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
    }),
    [locale]
  );

  const result = useMemo(() => {
    const parsedServiceAmount = Number(serviceAmount);
    const parsedExpenses = Number(expenses);
    const parsedDiscountRate = Number(discountRate);
    const parsedTaxRate = Number(taxRate);
    const parsedDepositRate = Number(depositRate);

    if (![parsedServiceAmount, parsedExpenses, parsedDiscountRate, parsedTaxRate, parsedDepositRate].every(Number.isFinite)) {
      return { error: t('errors.invalidNumbers') };
    }

    if (parsedServiceAmount < 0 || parsedExpenses < 0 || parsedDiscountRate < 0 || parsedTaxRate < 0 || parsedDepositRate < 0) {
      return { error: t('errors.invalidRange') };
    }

    if (parsedDiscountRate > 100 || parsedDepositRate > 100) {
      return { error: t('errors.invalidPercentage') };
    }

    const subtotal = parsedServiceAmount + parsedExpenses;

    if (subtotal <= 0) {
      return { error: t('errors.emptyInvoice') };
    }

    const discountAmount = subtotal * (parsedDiscountRate / 100);
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * (parsedTaxRate / 100);
    const totalDue = taxableAmount + taxAmount;
    const depositAmount = totalDue * (parsedDepositRate / 100);
    const balanceDue = totalDue - depositAmount;

    return {
      parsedDiscountRate,
      parsedDepositRate,
      subtotal,
      discountAmount,
      taxableAmount,
      taxAmount,
      totalDue,
      depositAmount,
      balanceDue
    };
  }, [depositRate, discountRate, expenses, serviceAmount, t, taxRate]);

  const formatCurrency = (value: number) => formatter.currency.format(value);
  const formatNumber = (value: number) => formatter.decimal.format(value);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="invoice-service" name="serviceAmount" label={t('fields.serviceAmount')} hint={t('fields.serviceAmountHint')} value={serviceAmount} onChange={setServiceAmount} />
        <Field id="invoice-expenses" name="expenses" label={t('fields.expenses')} hint={t('fields.expensesHint')} value={expenses} onChange={setExpenses} />
        <Field id="invoice-discount" name="discountRate" label={t('fields.discountRate')} hint={t('fields.discountRateHint')} value={discountRate} onChange={setDiscountRate} />
        <Field id="invoice-tax" name="taxRate" label={t('fields.taxRate')} hint={t('fields.taxRateHint')} value={taxRate} onChange={setTaxRate} />
        <Field id="invoice-deposit" name="depositRate" label={t('fields.depositRate')} hint={t('fields.depositRateHint')} value={depositRate} onChange={setDepositRate} />
      </div>

      {'error' in result ? (
        <div aria-live="polite" className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard label={t('results.totalDue')} value={formatCurrency(result.totalDue)} />
            <ResultCard label={t('results.balanceDue')} value={formatCurrency(result.balanceDue)} />
            <ResultCard label={t('results.taxAmount')} value={formatCurrency(result.taxAmount)} />
            <ResultCard label={t('results.depositAmount')} value={formatCurrency(result.depositAmount)} />
          </div>
          <div className="rounded-2xl bg-accent px-4 py-4 text-sm leading-7 text-accent-foreground">
            {t('results.summary', {
              subtotal: formatCurrency(result.subtotal),
              discount: `${formatNumber(result.parsedDiscountRate)}%`,
              deposit: `${formatNumber(result.parsedDepositRate)}%`,
              total: formatCurrency(result.totalDue)
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  id,
  name,
  label,
  hint,
  value,
  onChange
}: {
  id: string;
  name: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-foreground" htmlFor={id}>
        {label}
      </label>
      <Input
        id={id}
        name={name}
        type="number"
        inputMode="decimal"
        autoComplete="off"
        step="any"
        value={value}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}

function ResultCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
    </div>
  );
}
