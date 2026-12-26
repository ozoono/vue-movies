import type { CatalogType } from '@/types/catalog.types.ts'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import placeholder from '@/assets/images/poster-not-available.png'
import { useConfigurationQuery } from '@/queries/catalog.queries.ts'

export function usePoster(
  path: MaybeRefOrGetter<string | null | undefined>,
  type: MaybeRefOrGetter<CatalogType> = 'movie',
) {
  const configuration = useConfigurationQuery()
  const posterUrl = computed(() => {
    const base = configuration.data.value?.images.secure_base_url
    const posterPath = toValue(path)
    const size = toValue(type) === 'person' ? 'h632' : 'w500'
    return base && posterPath ? `${base}${size}${posterPath}` : placeholder
  })

  return posterUrl
}
