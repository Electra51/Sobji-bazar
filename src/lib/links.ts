export const categoryShopHref = (slug: string) =>
  `/shop?category=${encodeURIComponent(slug)}`

/** Old `/category/<slug>` banner links now open the filtered shop page. */
export const normalizeShopHref = (href: string) => {
  const match = href.match(/^\/category\/([^/?#]+)\/?$/)

  if (!match) return href

  return categoryShopHref(decodeURIComponent(match[1]))
}
