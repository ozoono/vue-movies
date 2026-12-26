<script setup lang="ts">
import CatalogHeading from '@/components/CatalogHeading.vue'
import { computed } from 'vue'
import ItemList from '@/components/ItemList.vue'
import { usePeopleQuery, useTopQuery } from '@/queries/catalog.queries.ts'
import { errorMessage } from '@/services/api.ts'
import type { IconName } from '@/assets/icons/index.ts'
import type { CatalogSelection } from '@/types/catalog.types.ts'

const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const movies = useTopQuery('movie')
const tv = useTopQuery('tv')
const people = usePeopleQuery()
const resultsMovie = movies.results
const resultsTv = tv.results
const resultsPeople = computed(
  () => people.data.value?.pages[0]?.results.slice(0, 10) ?? [],
)
const sections = computed(() => [
  {
    id: 'movies',
    title: 'Top 10 rated',
    accent: 'Movies',
    icon: 'film' as IconName,
    subtitle: 'The highest-rated movies on TMDB.',
    results: resultsMovie.value,
  },
  {
    id: 'tv',
    title: 'Top 10 rated',
    accent: 'TV shows',
    icon: 'tv' as IconName,
    subtitle: 'The highest-rated TV shows on TMDB.',
    results: resultsTv.value,
  },
  {
    id: 'people',
    title: 'Top 10 Popular',
    accent: 'People',
    icon: 'person' as IconName,
    subtitle: 'The most popular people on TMDB.',
    results: resultsPeople.value,
    to: { name: 'people' },
  },
])
const loading = computed(
  () =>
    movies.asyncStatus.value === 'loading' ||
    tv.asyncStatus.value === 'loading' ||
    people.asyncStatus.value === 'loading',
)
const error = computed(
  () => movies.error.value ?? tv.error.value ?? people.error.value,
)
const message = computed(() =>
  error.value ? errorMessage(error.value) : loading.value ? 'Loading...' : '',
)

function retry() {
  if (movies.error.value) void movies.refetch()
  if (tv.error.value) void tv.refetch()
  if (people.error.value) void people.refetch()
}

function viewDetail(selection: CatalogSelection) {
  emit('item-clicked', selection)
}
</script>

<template>
  <div>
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
    <section
      v-for="section in sections"
      :key="section.id"
      class="top-section"
    >
      <CatalogHeading
        :title="section.title"
        :accent="section.accent"
        :icon="section.icon"
        :subtitle="section.subtitle"
        :to="section.to"
      />
      <ItemList
        :results="section.results"
        ranked
        show-type
        @item-clicked="viewDetail"
      />
    </section>
  </div>
</template>

<style scoped>
.top-section + .top-section {
  margin-top: 2.625rem;
  padding-top: 1.875rem;
  border-top: 1px solid var(--background-border);
}
</style>
