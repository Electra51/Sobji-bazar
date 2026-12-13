export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000'

export async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, { cache: 'no-store' })

    if (!response.ok) {
      return null
    }

    return (await response.json()) as T
  } catch {
    // The API may not be running while the storefront is being developed.
    return null
  }
}
