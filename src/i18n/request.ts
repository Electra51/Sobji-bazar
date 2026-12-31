import {getRequestConfig} from 'next-intl/server'

import {routing} from './routing'

type Messages = Record<string, unknown>

export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale
  const locale =
    requested && routing.locales.includes(requested as never)
      ? requested
      : routing.defaultLocale

  const [base, adminContent, adminOps, sellerPages, dashboardShared] =
    await Promise.all([
      import(`../../messages/${locale}.json`),
      import(`../../messages/${locale}/admin-content.json`),
      import(`../../messages/${locale}/admin-ops.json`),
      import(`../../messages/${locale}/seller-pages.json`),
      import(`../../messages/${locale}/dashboard-shared.json`),
    ])

  return {
    locale,
    messages: {
      ...(base.default as Messages),
      ...(adminContent.default as Messages),
      ...(adminOps.default as Messages),
      ...(sellerPages.default as Messages),
      ...(dashboardShared.default as Messages),
    },
  }
})
