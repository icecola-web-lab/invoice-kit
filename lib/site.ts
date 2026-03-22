import type { AppLocale } from '@/i18n/routing';

export const siteConfig = {
  name: 'Invoice Kit',
  shortName: 'Invoice Kit',
  description: 'Free invoice, quote, and late fee calculators for freelancers, consultants, and small studios.',
  keywords: ['invoice calculator', 'quote calculator', 'late fee calculator', 'freelance invoice', 'project quote'],
  category: 'business',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://invoice-kit.vercel.app',
  defaultLocale: 'en' as AppLocale,
  localeMetadata: {
    en: {
      bcp47: 'en',
      og: 'en_US'
    },
    ja: {
      bcp47: 'ja',
      og: 'ja_JP'
    },
    'zh-Hant': {
      bcp47: 'zh-Hant',
      og: 'zh_TW'
    },
    'zh-Hans': {
      bcp47: 'zh-Hans',
      og: 'zh_CN'
    }
  }
} as const;

export function getLocaleMetadata(locale: AppLocale) {
  return siteConfig.localeMetadata[locale] ?? siteConfig.localeMetadata[siteConfig.defaultLocale];
}

export function toAbsoluteUrl(path: string) {
  return new URL(path, siteConfig.url).toString();
}
