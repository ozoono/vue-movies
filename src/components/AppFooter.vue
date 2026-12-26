<script setup lang="ts">
import GitHubLink from './GitHubLink.vue'
</script>

<template>
  <div class="footer">
    <p class="source">
      Data from
      <a
        href="https://www.themoviedb.org/documentation/api"
        class="text-link"
        >The Movie DB</a
      >
    </p>
    <GitHubLink
      href="https://github.com/ozoono/vue-movies"
      username="ozoono"
    />
  </div>
</template>

<style scoped>
.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  max-width: var(--content-width);
  margin: 0 auto;
  padding: 1.5rem var(--page-gutter);
  box-sizing: border-box;
  font-size: 0.75rem;
}

.source {
  margin: 0;
}
</style>
