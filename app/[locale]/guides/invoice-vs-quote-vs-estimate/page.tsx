import { getTranslations, setRequestLocale } from 'next-intl/server';
import { StructuredData } from '@/components/structured-data';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo';
import { buildArticleSchema, buildBreadcrumbSchema, buildFaqSchema } from '@/lib/structured-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SeoFaqSection, type SeoFaqItem } from '@/components/seo-sections';
import type { AppLocale } from '@/i18n/routing';

type LocalePageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LocalePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'guide.meta' });
  return buildPageMetadata({ locale, path: '/guides/invoice-vs-quote-vs-estimate', title: t('title'), description: t('description') });
}

export default async function GuidePage({ params }: LocalePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('guide');
  const common = await getTranslations('common');
  const nav = await getTranslations('nav');
  const checklist = t.raw('checklist') as string[];
  const faq = t.raw('faq') as SeoFaqItem[];
  const appLocale = locale as AppLocale;

  const schemas = [
    buildArticleSchema({ locale: appLocale, path: '/guides/invoice-vs-quote-vs-estimate', title: t('title'), description: t('description') }),
    buildBreadcrumbSchema(appLocale, [
      { name: nav('home'), path: '/' },
      { name: t('title'), path: '/guides/invoice-vs-quote-vs-estimate' }
    ]),
    buildFaqSchema(appLocale, faq)
  ];

  return (
    <main className="container py-10 sm:py-14">
      <StructuredData data={schemas} />
      <section className="mb-8">
        <span className="section-kicker">{common('guide')}</span>
        <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">{t('title')}</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">{t('description')}</p>
      </section>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('summaryTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 prose-muted">
            <p>{t('summaryText')}</p>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>{t('cards.estimate.title')}</CardTitle>
            </CardHeader>
            <CardContent className="prose-muted">
              <p>{t('cards.estimate.description')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>{t('cards.quote.title')}</CardTitle>
            </CardHeader>
            <CardContent className="prose-muted">
              <p>{t('cards.quote.description')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>{t('cards.invoice.title')}</CardTitle>
            </CardHeader>
            <CardContent className="prose-muted">
              <p>{t('cards.invoice.description')}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('checklistTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
              {checklist.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('ctaTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 prose-muted">
            <p>{t('ctaText')}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/quote-calculator" className="text-sm font-semibold text-primary">
                {t('quoteCta')}
              </Link>
              <Link href="/invoice-calculator" className="text-sm font-semibold text-primary">
                {t('invoiceCta')}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <SeoFaqSection title={t('faqTitle')} items={faq} />
    </main>
  );
}
