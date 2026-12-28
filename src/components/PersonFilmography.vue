<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import ItemCard from './ItemCard.vue'
import ItemListMore from './ItemListMore.vue'
import type { CatalogSelection, Filmography } from '@/types/catalog.types.ts'

type CreditGroup = 'cast' | 'crew'
const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const props = defineProps<{ credits: Filmography }>()
const activeGroup = ref<CreditGroup>('cast')
const visibleCounts = reactive({ cast: 10, crew: 10 })
const groups = computed(
  () =>
    [
      {
        id: 'cast',
        label: `Cast (${props.credits.cast.length})`,
        active: activeGroup.value === 'cast',
      },
      {
        id: 'crew',
        label: `Crew (${props.credits.crew.length})`,
        active: activeGroup.value === 'crew',
      },
    ] as const,
)
const activeCredits = computed(() => props.credits[activeGroup.value])
const visibleCredits = computed(() =>
  activeCredits.value
    .slice(0, visibleCounts[activeGroup.value])
    .map((credit) => ({
      key: `${credit.type}-${credit.id}`,
      item: credit,
      year: credit.date.slice(0, 4) || 'N/A',
      roles: credit.roles.join(', ') || 'N/A',
    })),
)
const hasCredits = computed(() => activeCredits.value.length > 0)
const hasMore = computed(
  () => visibleCounts[activeGroup.value] < activeCredits.value.length,
)

watch(
  () => props.credits,
  (credits) => {
    if (credits[activeGroup.value].length) return
    activeGroup.value = credits.cast.length ? 'cast' : 'crew'
  },
  { immediate: true },
)

function selectGroup(group: CreditGroup) {
  activeGroup.value = group
}

function loadMore() {
  visibleCounts[activeGroup.value] += 10
}

function viewDetail(selection: CatalogSelection) {
  emit('item-clicked', selection)
}
</script>

<template>
  <div class="filmography">
    <h2 class="label">Filmography</h2>
    <div
      class="credit-tabs"
      role="group"
      aria-label="Filmography credits"
    >
      <button
        v-for="group in groups"
        :key="group.id"
        type="button"
        :aria-pressed="group.active"
        @click="selectGroup(group.id)"
      >
        {{ group.label }}
      </button>
    </div>
    <ul
      v-if="hasCredits"
      class="catalog-grid"
    >
      <ItemCard
        v-for="credit in visibleCredits"
        :key="credit.key"
        :item="credit.item"
        show-type
        @item-clicked="viewDetail"
      >
        <template #details>
          <span class="credit-details">
            <span>{{ credit.year }}</span>
            <span>{{ credit.roles }}</span>
          </span>
        </template>
      </ItemCard>
    </ul>
    <p v-else>N/A</p>
    <ItemListMore
      :loading="false"
      :load-more="hasMore"
      @view-more="loadMore"
    />
  </div>
</template>

<style scoped>
.label {
  margin: 2rem 0 1rem;
  font-family: var(--font-secondary), sans-serif;
  color: var(--color-secondary);
  font-size: 1rem;
  text-transform: uppercase;
}

.credit-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.credit-tabs button {
  padding: 0.5rem 1rem;
  border: 1px solid var(--background-border);
  border-radius: 4px;
  color: var(--color-text-primary);
  background-color: transparent;
  font: inherit;
  cursor: pointer;
}

.credit-tabs button:hover,
.credit-tabs button[aria-pressed='true'] {
  color: var(--color-text-secondary);
  background-color: var(--color-primary);
}

.credit-tabs button:focus-visible {
  outline: 1px solid var(--color-primary);
  outline-offset: 0.25rem;
}

.credit-details {
  display: block;
  margin-top: 0.25rem;
  color: var(--color-menu);
  font-size: 0.8rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.credit-details > span {
  display: block;
}
</style>
