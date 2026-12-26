<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ href: string; username: string }>()
const displayName = computed(() => `@${props.username}`)
</script>

<template>
  <a
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    title="View the source code on GitHub"
    class="github-link"
  >
    <AppIcon
      name="github"
      class="github-link__icon"
    />
    <span>{{ displayName }}</span>
  </a>
</template>

<style scoped>
.github-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: 6px;
  font-size: inherit;
  text-decoration: none;
}

.github-link:focus-visible {
  outline: 2px solid var(--color-link-hover);
  outline-offset: 4px;
  border-radius: 3px;
}

.github-link .github-link__icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}
</style>
