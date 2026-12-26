<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ItemList from '@/components/ItemList.vue'
import ItemListMore from '@/components/ItemListMore.vue'
import SearchEmptyState from '@/components/SearchEmptyState.vue'
import { useSearchQuery } from '@/queries/catalog.queries.ts'
import { useCatalogList } from '@/composables/useCatalogList.ts'
import type { CatalogSelection } from '@/types/catalog.types.ts'

const route = useRoute()
const query = computed(() =>
  typeof route.query.q === 'string' ? route.query.q.trim() : '',
)
const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const search = useSearchQuery(query)
const {
  results,
  totalResults,
  showResults,
  loading,
  message: resultMessage,
  hasNextPage,
  error,
  loadMore,
  retry,
} = useCatalogList(search, 'Searching...')
const message = computed(() => {
  if (!search.enabled.value) return 'Enter at least 2 characters to search.'
  if (showResults.value && !loading.value && !error.value) return ''
  return resultMessage.value
})
const isEmpty = computed(
  () =>
    search.enabled.value &&
    showResults.value &&
    !loading.value &&
    !error.value &&
    totalResults.value === 0 &&
    results.value.length === 0,
)

function viewDetail(selection: CatalogSelection) {
  emit('item-clicked', selection)
}
</script>

<template>
  <div>
    <div class="message">
      <div
        v-if="message"
        role="status"
      >
        {{ message }}
      </div>
      <button
        v-if="error"
        type="button"
        :disabled="loading"
        @click="retry"
      >
        Try again
      </button>
      <div
        v-if="showResults"
        class="results-summary"
      >
        Results found for
        <span class="query">{{ query }}</span>
        : {{ totalResults }}
      </div>
    </div>
    <SearchEmptyState v-if="isEmpty" />
    <ItemList
      v-else
      :results="results"
      show-type
      @item-clicked="viewDetail"
    />
    <ItemListMore
      :loading="loading"
      :load-more="hasNextPage"
      @view-more="loadMore"
    />
  </div>
</template>

<style scoped>
.results-summary {
  font-size: 1rem;
}

.query {
  color: var(--color-primary);
  font-weight: bold;
  text-transform: uppercase;
}
</style>
