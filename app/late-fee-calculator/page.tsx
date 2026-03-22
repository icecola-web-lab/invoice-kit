import { redirect } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export default function LegacyLateFeeCalculatorPage() {
  redirect({ href: '/late-fee-calculator', locale: routing.defaultLocale });
}
