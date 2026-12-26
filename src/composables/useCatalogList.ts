import { computed } from 'vue'
import type { UseInfiniteQueryReturn } from '@pinia/colada'
import { errorMessage } from '@/services/api.ts'
import type { CatalogItem, Page } from '@/types/catalog.types.ts'

type CatalogListQuery = UseInfiniteQueryReturn<Page<CatalogItem>, Error, number>

function listMessage(
  query: CatalogListQuery,
  count: number,
  loadingMessage: string,
) {
  if (query.error.value) return errorMessage(query.error.value)
  if (query.isLoading.value && !count) return loadingMessage
  return count ? '' : 'No results found.'
}

export function useCatalogList(
  query: CatalogListQuery,
  loadingMessage = 'Loading...',
) {
  const results = computed(
    () => query.data.value?.pages.flatMap((page) => page.results) ?? [],
  )
  const totalResults = computed(
    () => query.data.value?.pages[0]?.total_results ?? 0,
  )
  const message = computed(() =>
    listMessage(query, results.value.length, loadingMessage),
  )
  const showResults = computed(() => Boolean(query.data.value))

  function loadMore() {
    if (!query.isLoading.value && query.hasNextPage.value)
      void query.loadNextPage({ cancelRefetch: false })
  }

  function retry() {
    if (query.isLoading.value) return
    if (query.data.value && query.hasNextPage.value) loadMore()
    else void query.refetch()
  }

  return {
    results,
    totalResults,
    loading: query.isLoading,
    message,
    showResults,
    hasNextPage: query.hasNextPage,
    error: query.error,
    loadMore,
    retry,
  }
}
