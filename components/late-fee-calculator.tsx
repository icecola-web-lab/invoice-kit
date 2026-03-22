'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';

export function LateFeeCalculator() {
  const locale = useLocale();
  const t = useTranslations('calculators.lateFee');
  const [invoiceAmount, setInvoiceAmount] = useState('1800');
  const [annualInterestRate, setAnnualInterestRate] = useState('8');
  const [daysLate, setDaysLate] = useState('30');
  const [fixedFee, setFixedFee] = useState('25');

  const formatter = useMemo(
    () => ({
      currency: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }),
      decimal: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
    }),
    [locale]
  );

  const result = useMemo(() => {
    const parsedInvoiceAmount = Number(invoiceAmount);
    const parsedAnnualInterestRate = Number(annualInterestRate);
    const parsedDaysLate = Number(daysLate);
    const parsedFixedFee = Number(fixedFee);

    if (![parsedInvoiceAmount, parsedAnnualInterestRate, parsedDaysLate, parsedFixedFee].every(Number.isFinite)) {
      return { error: t('errors.invalidNumbers') };
    }

    if (parsedInvoiceAmount <= 0 || parsedAnnualInterestRate < 0 || parsedDaysLate < 0 || parsedFixedFee < 0) {
      return { error: t('errors.invalidRange') };
    }

    const dailyInterest = (parsedInvoiceAmount * (parsedAnnualInterestRate / 100)) / 365;
    const interestFee = dailyInterest * parsedDaysLate;
    const totalLateFee = interestFee + parsedFixedFee;
    const newAmountDue = parsedInvoiceAmount + totalLateFee;

    return {
      parsedAnnualInterestRate,
      parsedDaysLate,
      dailyInterest,
      interestFee,
      totalLateFee,
      newAmountDue
    };
  }, [annualInterestRate, daysLate, fixedFee, invoiceAmount, t]);

  const formatCurrency = (value: number) => formatter.currency.format(value);
  const formatNumber = (value: number) => formatter.decimal.format(value);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="late-amount" name="invoiceAmount" label={t('fields.invoiceAmount')} hint={t('fields.invoiceAmountHint')} value={invoiceAmount} onChange={setInvoiceAmount} />
        <Field
          id="late-interest"
          name="annualInterestRate"
          label={t('fields.annualInterestRate')}
          hint={t('fields.annualInterestRateHint')}
          value={annualInterestRate}
          onChange={setAnnualInterestRate}
        />
        <Field id="late-days" name="daysLate" label={t('fields.daysLate')} hint={t('fields.daysLateHint')} value={daysLate} onChange={setDaysLate} />
        <Field id="late-fixed" name="fixedFee" label={t('fields.fixedFee')} hint={t('fields.fixedFeeHint')} value={fixedFee} onChange={setFixedFee} />
      </div>

      {'error' in result ? (
        <div aria-live="polite" className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard label={t('results.totalLateFee')} value={formatCurrency(result.totalLateFee)} />
            <ResultCard label={t('results.newAmountDue')} value={formatCurrency(result.newAmountDue)} />
            <ResultCard label={t('results.interestFee')} value={formatCurrency(result.interestFee)} />
            <ResultCard label={t('results.dailyInterest')} value={formatCurrency(result.dailyInterest)} />
          </div>
          <div className="rounded-2xl bg-accent px-4 py-4 text-sm leading-7 text-accent-foreground">
            {t('results.summary', {
              rate: `${formatNumber(result.parsedAnnualInterestRate)}%`,
              days: formatNumber(result.parsedDaysLate),
              fee: formatCurrency(result.totalLateFee),
              total: formatCurrency(result.newAmountDue)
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
