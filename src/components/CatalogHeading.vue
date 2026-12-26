<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import AppIcon from './AppIcon.vue'
import type { IconName } from '@/assets/icons/index.ts'

defineProps<{
  title: string
  accent: string
  icon: IconName
  subtitle?: string
  to?: RouteLocationRaw
}>()
</script>

<template>
  <div class="catalog-heading">
    <div class="heading-group">
      <AppIcon
        :name="icon"
        :size="1.5"
        class="heading-icon"
      />
      <div>
        <h2>
          {{ title }} <span>{{ accent }}</span>
        </h2>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
    </div>
    <RouterLink
      v-if="to"
      :to="to"
      class="view-all"
    >
      View all
      <AppIcon
        name="arrow-up-right"
        :size="0.875"
      />
    </RouterLink>
  </div>
</template>

<style scoped>
.catalog-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.heading-group {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  min-width: 0;
}

.heading-icon {
  flex-shrink: 0;
  color: var(--color-primary);
}

h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 750;
  line-height: 1.15;
  letter-spacing: -0.04375rem;
}

h2 span {
  color: var(--color-primary);
}

p {
  margin: 0.5rem 0 0;
  color: var(--color-menu);
  font-size: 0.75rem;
  line-height: 1.5;
}

.view-all {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
  font-size: 0.75rem;
  text-decoration: none;
  white-space: nowrap;
}

.view-all:focus-visible {
  outline: 1px solid var(--color-link-hover);
  outline-offset: 0.25rem;
}

@media (min-width: 640px) {
  h2 {
    font-size: 2rem;
    letter-spacing: -0.0625rem;
  }
}
</style>
