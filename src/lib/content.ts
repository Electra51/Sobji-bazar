/** Pick Bangla content when available for the active locale, else fall back. */
export const localize = (
  locale: string,
  english?: string | null,
  bangla?: string | null,
) => {
  if (locale === 'bn') return bangla?.trim() || english?.trim() || ''
  return english?.trim() || bangla?.trim() || ''
}
