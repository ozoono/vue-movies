<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import AppIcon from './AppIcon.vue'
import TitleDetails from './TitleDetails.vue'
import { useDetailQuery } from '@/queries/catalog.queries.ts'
import { errorMessage } from '@/services/api.ts'
import type { TitleSelection } from '@/types/catalog.types.ts'

const props = defineProps<{ selection: TitleSelection }>()
const emit = defineEmits<{ 'close-modal': [] }>()
const {
  data: itemInfo,
  error,
  asyncStatus,
  refetch,
} = useDetailQuery(() => props.selection)
const titleInfo = computed(() => {
  const info = itemInfo.value
  return info && info.type !== 'person' ? info : undefined
})
const message = computed(() =>
  error.value ? errorMessage(error.value) : 'Loading ...',
)
const isLoading = computed(() => asyncStatus.value === 'loading')

function closeModal() {
  emit('close-modal')
}

function retry() {
  if (!isLoading.value) void refetch()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeModal()
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    class="modal"
    role="dialog"
    aria-modal="true"
    aria-label="Movie or TV show details"
  >
    <div
      class="overlay"
      @click="closeModal"
    ></div>
    <div class="modal_content">
      <div class="item_content clearfix">
        <TitleDetails
          v-if="titleInfo"
          :item="titleInfo"
        />
        <template v-else-if="isLoading">{{ message }}</template>
        <div v-if="error">
          <p>{{ message }}</p>
          <button
            type="button"
            :disabled="isLoading"
            @click="retry"
          >
            Try again
          </button>
        </div>
      </div>
      <button
        type="button"
        title="Close"
        aria-label="Close details"
        class="close_modal"
        @click="closeModal"
      >
        <AppIcon
          name="xmark"
          :size="1.5"
        />
      </button>
    </div>
  </div>
</template>

<style scoped>
.item_content {
  padding: 2rem;
}

.item_content p {
  margin: 0;
  line-height: 1.4;
}

button {
  color: var(--color-text-secondary);
}

.modal {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 990;
}

.modal .overlay {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 995;
  background: var(--modal-background-overlay);
}

.modal .modal_content {
  z-index: 999;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--modal-background);
  box-shadow: 0 1px 5px var(--modal-color-shadow);
  text-align: left;
  border-radius: 0.75rem;
  width: 780px;
  max-width: 90%;
  max-height: 90%;
  overflow-y: auto;
}

.modal .modal_content .buttons_wrapper {
  padding: 20px;
}

.modal .modal_content::-webkit-scrollbar {
  border-radius: 10px;
  width: 8px;
}

.modal .modal_content::-webkit-scrollbar-thumb {
  background: var(--scrollbar-color-thumb);
  border-radius: 10px;
}

.modal .modal_content::-webkit-scrollbar-track {
  border-radius: 10px;
  background: var(--scrollbar-color-track);
}

.modal .close_modal {
  position: absolute;
  right: 0.375rem;
  top: 0.375rem;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  color: var(--color-link);
  cursor: pointer;
  background: none;
  border: none;
  transition: color 0.15s ease;
}

.modal .close_modal:hover {
  color: var(--color-link-hover);
}

.modal .close_modal:focus-visible {
  outline: 1px solid var(--color-link-hover);
  outline-offset: 2px;
  border-radius: 0.375rem;
}
</style>
