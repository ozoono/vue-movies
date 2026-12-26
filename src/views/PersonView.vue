<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PersonDetails from '@/components/PersonDetails.vue'
import { useDetailQuery } from '@/queries/catalog.queries.ts'
import { errorMessage } from '@/services/api.ts'
import type { CatalogSelection } from '@/types/catalog.types.ts'

const route = useRoute()
const router = useRouter()
const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const selection = computed<CatalogSelection>(() => ({
  id: Number(route.params.id),
  type: 'person',
}))
const { data, error, isLoading, refetch } = useDetailQuery(selection)
const person = computed(() =>
  data.value?.type === 'person' ? data.value : undefined,
)
const message = computed(() =>
  error.value ? errorMessage(error.value) : isLoading.value ? 'Loading...' : '',
)
const backHref = computed(() => {
  const previous = router.options.history.state.back
  return router.resolve(
    typeof previous === 'string' ? previous : { name: 'people' },
  ).href
})

function goBack() {
  if (router.options.history.state.back) router.back()
  else void router.push({ name: 'people' })
}

function retry() {
  if (!isLoading.value) void refetch()
}

function viewDetail(item: CatalogSelection) {
  emit('item-clicked', item)
}
</script>

<template>
  <div class="person-page">
    <a
      :href="backHref"
      class="back-link text-link"
      @click.prevent="goBack"
      >&lt;&lt; Back</a
    >
    <div
      v-if="message"
      class="message"
      role="status"
    >
      {{ message }}
      <button
        v-if="error"
        type="button"
        :disabled="isLoading"
        @click="retry"
      >
        Try again
      </button>
    </div>
    <PersonDetails
      v-if="person"
      :person="person"
      @item-clicked="viewDetail"
    />
  </div>
</template>

<style scoped>
.person-page {
  padding: 0;
}

.back-link {
  display: inline-block;
  margin-bottom: 1.5rem;
  font-size: 1rem;
}
</style>
