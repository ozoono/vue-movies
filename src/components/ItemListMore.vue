<script setup lang="ts">
defineProps<{ loading: boolean; loadMore: boolean }>()
const emit = defineEmits<{ 'view-more': [] }>()

function viewMoreData() {
  emit('view-more')
}
</script>

<template>
  <div>
    <div
      v-if="loadMore"
      class="more-container"
    >
      <span v-if="loading">Loading...</span>
      <a
        v-else
        href="#"
        @click.prevent="viewMoreData"
      >
        <span>Load more results</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.more-container {
  text-align: center;
  margin-top: 2rem;
}

.more-container a {
  display: inline-block;
  padding: 10px 0;
  border: 1px solid var(--background-border);
  border-radius: 0.5rem;
  width: 10rem;
  background-color: transparent;
  font-size: 1rem;
  font-family: var(--font-primary), sans-serif;
  text-decoration: none;
  cursor: pointer;
}

.more-container a:hover {
  border-color: var(--color-link-hover);
}
</style>
