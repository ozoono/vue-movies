<script setup lang="ts">
import { computed } from 'vue'
import ItemCard from '@/components/ItemCard.vue'
import type { CatalogItem, CatalogSelection } from '@/types/catalog.types.ts'

const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const props = withDefaults(
  defineProps<{
    results: CatalogItem[]
    showType?: boolean
    ranked?: boolean
  }>(),
  {
    showType: false,
    ranked: false,
  },
)
const cards = computed(() =>
  props.results.map((item, index) => ({
    key: `${item.type}-${item.id}`,
    item,
    rank: props.ranked ? index + 1 : undefined,
  })),
)

function viewDetail(selection: CatalogSelection) {
  emit('item-clicked', selection)
}
</script>

<template>
  <ul class="catalog-grid">
    <ItemCard
      v-for="card in cards"
      :key="card.key"
      :item="card.item"
      :show-type="showType"
      :rank="card.rank"
      @item-clicked="viewDetail"
    />
  </ul>
</template>
