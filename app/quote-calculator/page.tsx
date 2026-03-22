import { redirect } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export default function LegacyQuoteCalculatorPage() {
  redirect({ href: '/quote-calculator', locale: routing.defaultLocale });
}
