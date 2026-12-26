import { useInfiniteQuery, useQuery } from '@pinia/colada'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import {
  getConfiguration,
  getDetail,
  getOnAir,
  getPeople,
  getTop,
  getUpcoming,
  language,
  searchCatalog,
} from '@/services/catalog.services.ts'
import type {
  CatalogSelection,
  TitleType,
  Page,
  CatalogItem,
} from '@/types/catalog.types.ts'

const minute = 60_000

// Sets shared freshness and retention times for cached queries.
export const queryDefaults = {
  staleTime: 30 * minute,
  gcTime: 60 * minute,
  refetchOnWindowFocus: false,
}

// Caches TMDB image configuration for 24 hours.
export function useConfigurationQuery() {
  return useQuery({
    key: ['tmdb', 'configuration'],
    query: getConfiguration,
    staleTime: 24 * 60 * minute,
    gcTime: 24 * 60 * minute,
  })
}

// Caches each detail separately by type, ID and language.
export function useDetailQuery(selection: MaybeRefOrGetter<CatalogSelection>) {
  return useQuery({
    key: () => [
      'tmdb',
      'detail',
      toValue(selection).type,
      toValue(selection).id,
      language,
    ],
    query: () => getDetail(toValue(selection)),
    staleTime: 60 * minute,
  })
}

// Fetches top-rated catalog items and exposes the first ten results.
export function useTopQuery(type: TitleType) {
  const query = useQuery({
    key: ['tmdb', 'top', type, language],
    query: () => getTop(type),
  })
  const results = computed(() => query.data.value?.results.slice(0, 10) ?? [])
  return { ...query, results }
}

// Shares pagination options and keeps loaded pages in one cache entry.
function useCatalogPagesQuery(
  key: MaybeRefOrGetter<readonly string[]>,
  fetchPage: (page: number) => Promise<Page<CatalogItem>>,
  options: { enabled?: MaybeRefOrGetter<boolean>; staleTime?: number } = {},
) {
  return useInfiniteQuery({
    key,
    ...options,
    initialPageParam: 1,
    query: ({ pageParam }) => fetchPage(pageParam),
    getNextPageParam: (page) =>
      page.page < page.total_pages ? page.page + 1 : null,
  })
}

// Provides cached, paginated upcoming movies.
export function useUpcomingQuery() {
  return useCatalogPagesQuery(['tmdb', 'upcoming', language], getUpcoming)
}

// Provides cached, paginated TV shows currently on air.
export function useOnAirQuery() {
  return useCatalogPagesQuery(['tmdb', 'on-air', language], getOnAir)
}

// Provides cached, paginated popular people.
export function usePeopleQuery() {
  return useCatalogPagesQuery(['tmdb', 'people', language], getPeople)
}

// Caches global searches and skips terms shorter than two characters.
export function useSearchQuery(search: MaybeRefOrGetter<string>) {
  const term = computed(() => toValue(search).trim())
  const enabled = computed(() => term.value.length >= 2)
  const query = useCatalogPagesQuery(
    () => ['tmdb', 'search', 'all', language, term.value],
    (page) => searchCatalog(term.value, page),
    { enabled, staleTime: 10 * minute },
  )
  return { ...query, enabled }
}
