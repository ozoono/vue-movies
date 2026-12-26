<script setup lang="ts">
import AppIcon from '@/components/AppIcon.vue'
import { computed } from 'vue'
import { usePoster } from '@/composables/usePoster.ts'
import type { IconName } from '@/assets/icons/index.ts'
import type {
  CatalogItem,
  CatalogSelection,
  CatalogType,
} from '@/types/catalog.types.ts'

const props = withDefaults(
  defineProps<{ item: CatalogItem; showType?: boolean; rank?: number }>(),
  {
    showType: false,
    rank: undefined,
  },
)
const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const urlImg = usePoster(
  () => props.item.posterPath,
  () => props.item.type,
)
const typeIcons: Record<CatalogType, IconName> = {
  movie: 'film',
  tv: 'tv',
  person: 'person',
}
const rankLabel = computed(() =>
  props.rank === undefined ? '' : String(props.rank).padStart(2, '0'),
)
const icon = computed(() => typeIcons[props.item.type])
const showPersonPlaceholder = computed(
  () => props.item.type === 'person' && !props.item.posterPath,
)

function viewDetail() {
  emit('item-clicked', { id: props.item.id, type: props.item.type })
}
</script>

<template>
  <li class="card">
    <div>
      <a
        href="#"
        @click.prevent="viewDetail"
      >
        <figure>
          <AppIcon
            v-if="showPersonPlaceholder"
            name="person"
            class="person-placeholder"
          />
          <img
            v-else
            :src="urlImg"
            :alt="item.title"
            loading="lazy"
          />
          <span
            v-if="rankLabel"
            class="rank"
            aria-hidden="true"
            >{{ rankLabel }}</span
          >
        </figure>
        <span class="card-caption">
          <span class="card-title">{{ item.title }}</span>
          <span
            v-show="showType"
            class="icon-container"
          >
            <AppIcon
              :name="icon"
              :size="0.9"
              class="icon"
            />
          </span>
        </span>
        <slot name="details" />
      </a>
    </div>
  </li>
</template>

<style scoped>
.card {
  min-width: 0;
  list-style: none;
}

a {
  display: block;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    color 0.15s ease;
}

a:hover {
  transform: translateY(-0.3125rem);
}

a:focus-visible {
  outline: 1px solid var(--color-link-hover);
  outline-offset: 0.25rem;
  border-radius: 0.625rem;
}

figure {
  position: relative;
  box-sizing: border-box;
  aspect-ratio: 2 / 3;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--poster-border);
  border-radius: 0.625rem;
  background: var(--background-secondary);
  box-shadow: 0 0.5rem 1.125rem var(--poster-shadow);
}

img,
.card .person-placeholder {
  position: absolute;
  inset: 0;
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card .person-placeholder {
  padding: 20%;
  background-color: var(--background-input);
  color: var(--color-menu);
}

.rank {
  position: absolute;
  bottom: 0.5rem;
  left: 0.5rem;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  min-width: 1.625rem;
  height: 1.625rem;
  padding: 0 0.3125rem;
  border: 1px solid var(--rank-border);
  border-radius: 0.375rem;
  color: var(--color-primary);
  background: var(--rank-background);
  font-size: 0.8125rem;
  font-weight: 750;
  text-shadow: 0 1px 3px var(--rank-shadow);
}

.card-caption {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.45;
}

.card-title {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.icon-container {
  flex-shrink: 0;
}
</style>
