import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiGet, errorMessage, HttpError } from '@/services/api.ts'
import { getDetail, searchCatalog } from '@/services/catalog.services.ts'

const fetchMock = vi.fn<typeof fetch>()
beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('VITE_TMDB_API_KEY', 'test-key')
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('TMDB API with fetch', () => {
  it('encodes query parameters and preserves people and the total count', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        page: 1,
        total_pages: 1,
        total_results: 3,
        results: [
          { id: 1, media_type: 'movie', title: 'A movie', poster_path: null },
          {
            id: 1,
            media_type: 'tv',
            name: 'A TV show',
            poster_path: '/tv.jpg',
          },
          {
            id: 3,
            media_type: 'person',
            name: 'An actor',
            profile_path: '/person.jpg',
          },
        ],
      }),
    )
    const result = await searchCatalog('A & B? #café', 1)
    const url = new URL(String(fetchMock.mock.calls[0]![0]))
    expect(url.origin + url.pathname).toBe(
      'https://api.themoviedb.org/3/search/multi',
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      api_key: 'test-key',
      language: 'en-US',
      query: 'A & B? #café',
      page: '1',
      include_adult: 'false',
    })
    expect(url.hash).toBe('')
    expect(result.results.map((item) => item.type)).toEqual([
      'movie',
      'tv',
      'person',
    ])
    expect(result.total_results).toBe(3)
    expect(result.results[2]).toMatchObject({
      title: 'An actor',
      posterPath: '/person.jpg',
    })
    expect(result.results[1]!.title).toBe('A TV show')
  })

  it('normalizes TV details and limits the cast to six people', async () => {
    fetchMock.mockImplementation(async (input) =>
      jsonResponse(
        new URL(String(input)).pathname.endsWith('/credits')
          ? {
              cast: Array.from({ length: 8 }, (_, id) => ({
                id,
                name: `Actor ${id}`,
              })),
            }
          : {
              id: 7,
              name: 'TV show',
              poster_path: null,
              first_air_date: '2020-01-02',
              overview: '',
              homepage: null,
              genres: [],
              vote_average: 8,
            },
      ),
    )
    const result = await getDetail({ id: 7, type: 'tv' })
    expect(result).toMatchObject({
      type: 'tv',
      title: 'TV show',
      date: '2020-01-02',
      cast: 'Actor 0, Actor 1, Actor 2, Actor 3, Actor 4, Actor 5',
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('separates cast and crew, sorts by date and excludes talk-show appearances', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: 3,
        name: 'Person name',
        profile_path: '/person.jpg',
        biography: 'A biography.',
        birthday: null,
        deathday: null,
        place_of_birth: null,
        known_for_department: 'Production',
        homepage: null,
        combined_credits: {
          cast: [
            {
              id: 99,
              media_type: 'tv',
              name: 'A talk show appearance',
              genre_ids: [10767],
              first_air_date: '2026-01-01',
            },
            {
              id: 1,
              media_type: 'movie',
              title: 'A movie',
              poster_path: null,
              release_date: '2020-01-02',
              character: 'Lead',
            },
            {
              id: 1,
              media_type: 'tv',
              name: 'A TV show',
              poster_path: null,
              first_air_date: '2010-01-02',
              first_credit_air_date: '2024-01-02',
              character: 'Guest',
            },
          ],
          crew: [
            {
              id: 1,
              media_type: 'movie',
              title: 'A movie',
              poster_path: null,
              release_date: '2020-01-02',
              job: 'Producer',
            },
            {
              id: 2,
              media_type: 'movie',
              title: 'A production credit',
              poster_path: null,
              job: 'Director',
            },
          ],
        },
      }),
    )
    const result = await getDetail({ id: 3, type: 'person' })
    const url = new URL(String(fetchMock.mock.calls[0]![0]))
    expect(url.pathname).toBe('/3/person/3')
    expect(url.searchParams.get('append_to_response')).toBe('combined_credits')
    expect(result).toMatchObject({
      type: 'person',
      title: 'Person name',
      biography: 'A biography.',
      department: 'Production',
      posterPath: '/person.jpg',
      filmography: {
        cast: [
          { id: 1, type: 'tv', date: '2024-01-02', roles: ['Guest'] },
          { id: 1, type: 'movie', date: '2020-01-02', roles: ['Lead'] },
        ],
        crew: [
          { id: 1, type: 'movie', date: '2020-01-02', roles: ['Producer'] },
          { id: 2, type: 'movie', date: '', roles: ['Director'] },
        ],
      },
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('reports a missing API key before making a network request', async () => {
    vi.stubEnv('VITE_TMDB_API_KEY', '')
    await expect(searchCatalog('Alien', 1)).rejects.toThrow(
      'Set VITE_TMDB_API_KEY',
    )
    expect(fetchMock).not.toHaveBeenCalled()
    expect(errorMessage(new Error('Configuration missing'))).toBe(
      'Configuration missing',
    )
  })

  it('rejects HTTP errors, including errors with non-JSON bodies', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('Unauthorized', { status: 401 }),
    )
    await expect(apiGet('configuration')).rejects.toMatchObject({
      name: 'HttpError',
      status: 401,
      message: 'The TMDB API key is invalid.',
    })
    fetchMock.mockResolvedValueOnce(
      new Response('<h1>Not found</h1>', { status: 404 }),
    )
    await expect(apiGet('configuration')).rejects.toMatchObject({
      name: 'HttpError',
      status: 404,
    })
    expect(errorMessage(new HttpError(500))).toBe(
      'Unable to load data. Please try again.',
    )
  })

  it('reports a network error without exposing browser details', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(apiGet('configuration')).rejects.toThrow(
      'Unable to load data. Please try again.',
    )
  })

  it('aborts requests after 15 seconds and clears the timeout', async () => {
    vi.useFakeTimers()
    fetchMock.mockImplementation(
      (_url, options) =>
        new Promise((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          )
        }),
    )
    const request = expect(apiGet('configuration')).rejects.toThrow(
      'The request timed out. Please try again.',
    )
    await vi.advanceTimersByTimeAsync(15_000)
    await request
    expect(fetchMock.mock.calls[0]![1]?.signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })
})
