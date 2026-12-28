<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import AppNavigation from '@/components/AppNavigation.vue'
import AppFooter from '@/components/AppFooter.vue'
import AppModal from '@/components/AppModal.vue'
import { useConfigurationQuery } from '@/queries/catalog.queries.ts'
import { errorMessage } from '@/services/api.ts'
import type { CatalogSelection, TitleSelection } from '@/types/catalog.types.ts'

const router = useRouter()
const route = useRoute()
const selection = shallowRef<TitleSelection | null>(null)
const configuration = useConfigurationQuery()
const configurationError = computed(() =>
  configuration.error.value ? errorMessage(configuration.error.value) : '',
)

watch(() => route.fullPath, closeModal)

function viewDetail(item: CatalogSelection) {
  if (item.type === 'person') {
    closeModal()
    void router.push({ name: 'person', params: { id: item.id } })
    return
  }
  selection.value = { id: item.id, type: item.type }
}

function closeModal() {
  selection.value = null
}

function retryConfiguration() {
  void configuration.refetch()
}
</script>

<template>
  <div>
    <header class="app-header"><AppNavigation /></header>
    <main class="app-content">
      <div
        v-if="configurationError"
        class="message"
        role="alert"
      >
        {{ configurationError }}
        <button
          type="button"
          @click="retryConfiguration"
        >
          Try again
        </button>
      </div>
      <RouterView v-slot="{ Component }">
        <component
          :is="Component"
          @item-clicked="viewDetail"
        />
      </RouterView>
      <AppModal
        v-if="selection"
        :selection="selection"
        @close-modal="closeModal"
      />
    </main>
    <footer class="app-footer"><AppFooter /></footer>
  </div>
</template>
