const baseUrl = 'https://api.themoviedb.org/3/'
const requestTimeout = 15_000
type QueryParams = Record<string, string | number | boolean>

export class HttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super(
      status === 401
        ? 'The TMDB API key is invalid.'
        : 'Unable to load data. Please try again.',
    )
    this.name = 'HttpError'
    this.status = status
  }
}

export async function apiGet<T>(
  path: string,
  params: QueryParams = {},
): Promise<T> {
  const key = import.meta.env.VITE_TMDB_API_KEY?.trim()
  if (!key || key === 'your_tmdb_api_key') {
    throw new Error('Set VITE_TMDB_API_KEY in .env.local to load TMDB data.')
  }

  const url = new URL(path, baseUrl)
  url.searchParams.set('api_key', key)
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, String(value))
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), requestTimeout)
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) throw new HttpError(response.status)
    return (await response.json()) as T
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new Error(
      controller.signal.aborted
        ? 'The request timed out. Please try again.'
        : 'Unable to load data. Please try again.',
      { cause: error },
    )
  } finally {
    clearTimeout(timeout)
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to load data. Please try again.'
}
