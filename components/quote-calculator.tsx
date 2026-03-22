'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';

export function QuoteCalculator() {
  const locale = useLocale();
  const t = useTranslations('calculators.quote');
  const [estimatedHours, setEstimatedHours] = useState('24');
  const [hourlyRate, setHourlyRate] = useState('85');
  const [fixedCosts, setFixedCosts] = useState('200');
  const [bufferRate, setBufferRate] = useState('15');
  const [depositRate, setDepositRate] = useState('40');

  const formatter = useMemo(
    () => ({
      currency: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }),
      decimal: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
    }),
    [locale]
  );

  const result = useMemo(() => {
    const parsedEstimatedHours = Number(estimatedHours);
    const parsedHourlyRate = Number(hourlyRate);
    const parsedFixedCosts = Number(fixedCosts);
    const parsedBufferRate = Number(bufferRate);
    const parsedDepositRate = Number(depositRate);

    if (![parsedEstimatedHours, parsedHourlyRate, parsedFixedCosts, parsedBufferRate, parsedDepositRate].every(Number.isFinite)) {
      return { error: t('errors.invalidNumbers') };
    }

    if (parsedEstimatedHours <= 0 || parsedHourlyRate < 0 || parsedFixedCosts < 0 || parsedBufferRate < 0 || parsedDepositRate < 0) {
      return { error: t('errors.invalidRange') };
    }

    if (parsedDepositRate > 100) {
      return { error: t('errors.invalidPercentage') };
    }

    const laborCost = parsedEstimatedHours * parsedHourlyRate;
    const baseQuote = laborCost + parsedFixedCosts;
    const bufferAmount = baseQuote * (parsedBufferRate / 100);
    const totalQuote = baseQuote + bufferAmount;
    const depositAmount = totalQuote * (parsedDepositRate / 100);
    const balanceDue = totalQuote - depositAmount;
    const effectiveRate = totalQuote / parsedEstimatedHours;

    return {
      parsedEstimatedHours,
      parsedBufferRate,
      parsedDepositRate,
      laborCost,
      baseQuote,
      bufferAmount,
      totalQuote,
      depositAmount,
      balanceDue,
      effectiveRate
    };
  }, [bufferRate, depositRate, estimatedHours, fixedCosts, hourlyRate, t]);

  const formatCurrency = (value: number) => formatter.currency.format(value);
  const formatNumber = (value: number) => formatter.decimal.format(value);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="quote-hours" name="estimatedHours" label={t('fields.estimatedHours')} hint={t('fields.estimatedHoursHint')} value={estimatedHours} onChange={setEstimatedHours} />
        <Field id="quote-rate" name="hourlyRate" label={t('fields.hourlyRate')} hint={t('fields.hourlyRateHint')} value={hourlyRate} onChange={setHourlyRate} />
        <Field id="quote-costs" name="fixedCosts" label={t('fields.fixedCosts')} hint={t('fields.fixedCostsHint')} value={fixedCosts} onChange={setFixedCosts} />
        <Field id="quote-buffer" name="bufferRate" label={t('fields.bufferRate')} hint={t('fields.bufferRateHint')} value={bufferRate} onChange={setBufferRate} />
        <Field id="quote-deposit" name="depositRate" label={t('fields.depositRate')} hint={t('fields.depositRateHint')} value={depositRate} onChange={setDepositRate} />
      </div>

      {'error' in result ? (
        <div aria-live="polite" className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard label={t('results.totalQuote')} value={formatCurrency(result.totalQuote)} />
            <ResultCard label={t('results.depositAmount')} value={formatCurrency(result.depositAmount)} />
            <ResultCard label={t('results.balanceDue')} value={formatCurrency(result.balanceDue)} />
            <ResultCard label={t('results.effectiveRate')} value={formatCurrency(result.effectiveRate)} />
          </div>
          <div className="rounded-2xl bg-accent px-4 py-4 text-sm leading-7 text-accent-foreground">
            {t('results.summary', {
              hours: formatNumber(result.parsedEstimatedHours),
              buffer: `${formatNumber(result.parsedBufferRate)}%`,
              deposit: `${formatNumber(result.parsedDepositRate)}%`,
              total: formatCurrency(result.totalQuote)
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
