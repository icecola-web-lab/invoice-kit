import { redirect } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export default function LegacyInvoiceCalculatorPage() {
  redirect({ href: '/invoice-calculator', locale: routing.defaultLocale });
}
