<script setup lang="ts">
import AppIcon from '@/components/AppIcon.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const query = ref('')

function search() {
  const term = query.value.trim()
  if (term.length < 2) return
  void router.push({ name: 'search', query: { q: term } })
  resetSearch()
}

function resetSearch() {
  query.value = ''
}
</script>

<template>
  <form
    class="search-container"
    @submit.prevent="search"
  >
    <input
      v-model="query"
      type="text"
      maxlength="20"
      aria-label="Search movies, TV shows or people"
      placeholder="Search movies, TV or people..."
    />
    <button
      type="submit"
      aria-label="Search"
      @mousedown.prevent
    >
      <AppIcon
        name="search"
        :size="1"
        class="icon-search"
      />
    </button>
  </form>
</template>

<style scoped>
.search-container {
  position: relative;
  flex: 0 0 100%;
  min-width: 0;
  height: 2.75rem;
  margin: 0;
}

input {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 0.5rem 3rem 0.5rem 0.875rem;
  border: 1px solid var(--background-input-border);
  border-radius: 0.625rem;
  outline: 0;
  color: var(--color-text-primary);
  background-color: var(--background-input);
  font-size: 1rem;
}

input::placeholder {
  color: var(--color-menu);
}

input:focus {
  border-color: var(--color-primary);
}

button {
  position: absolute;
  top: 0.3125rem;
  right: 0.3125rem;
  display: grid;
  place-items: center;
  width: 2.125rem;
  height: 2.125rem;
  padding: 0;
  border: 0;
  border-radius: 0.5rem;
  color: var(--background-primary);
  background-color: var(--color-primary);
  cursor: pointer;
}

input:focus-visible,
button:focus-visible {
  outline: 1px solid var(--color-primary);
  outline-offset: 2px;
}

@media (min-width: 901px) {
  .search-container {
    flex: 0 1 21.25rem;
    min-width: 15rem;
  }

  input {
    font-size: 0.8125rem;
  }
}
</style>
