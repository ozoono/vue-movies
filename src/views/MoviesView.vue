<script setup lang="ts">
import CatalogHeading from '@/components/CatalogHeading.vue'
import ItemList from '@/components/ItemList.vue'
import ItemListMore from '@/components/ItemListMore.vue'
import { useUpcomingQuery } from '@/queries/catalog.queries.ts'
import { useCatalogList } from '@/composables/useCatalogList.ts'
import type { CatalogSelection } from '@/types/catalog.types.ts'

const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const { results, loading, message, hasNextPage, error, loadMore, retry } =
  useCatalogList(useUpcomingQuery())

function viewDetail(selection: CatalogSelection) {
  emit('item-clicked', selection)
}
</script>

<template>
  <div>
    <CatalogHeading
      title="Upcoming"
      accent="Movies"
      icon="film"
      subtitle="Discover upcoming movie releases."
    />
    <div
      v-if="message"
      class="message"
      role="status"
    >
      {{ message }}
      <button
        v-if="error"
        type="button"
        :disabled="loading"
        @click="retry"
      >
        Try again
      </button>
    </div>
    <ItemList
      :results="results"
      @item-clicked="viewDetail"
    />
    <ItemListMore
      :loading="loading"
      :load-more="hasNextPage"
      @view-more="loadMore"
    />
  </div>
</template>
