<script setup lang="ts">
import AppIcon from '@/components/AppIcon.vue'
import { RouterLink } from 'vue-router'
import AppSearch from '@/components/AppSearch.vue'

const links = [
  { url: '/tops', text: 'Discover' },
  { url: '/movies', text: 'Movies' },
  { url: '/tv-shows', text: 'TV shows' },
  { url: '/people', text: 'People' },
] as const
</script>

<template>
  <nav
    class="navigation"
    aria-label="Main navigation"
  >
    <RouterLink
      class="brand"
      :to="{ name: 'tops' }"
      aria-label="Vue Movies home"
    >
      <span class="brand-mark"
        ><AppIcon
          name="play"
          :size="0.875"
      /></span>
      <span>Vue <span class="brand-accent">Movies</span></span>
    </RouterLink>
    <ul>
      <li
        v-for="link in links"
        :key="link.url"
      >
        <RouterLink
          :to="link.url"
          :aria-label="link.text"
          >{{ link.text }}</RouterLink
        >
      </li>
    </ul>
    <AppSearch />
  </nav>
</template>

<style scoped>
.navigation {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem 0;
  max-width: var(--content-width);
  margin: 0 auto;
  padding: 0.75rem var(--page-gutter);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  width: 100%;
  color: var(--color-text-primary);
  font-size: 1.1875rem;
  font-weight: 800;
  letter-spacing: -0.04375rem;
  text-decoration: none;
  white-space: nowrap;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 1.875rem;
  height: 1.875rem;
  border-radius: 0.5625rem;
  background: var(--color-primary);
  color: var(--background-primary);
}

.brand-accent {
  color: var(--color-primary);
}

ul {
  display: flex;
  align-self: stretch;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  margin: 0 0 0 auto;
  padding: 0;
  list-style: none;
}

li a {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: 2.75rem;
  border-bottom: 2px solid transparent;
  font-size: 0.875rem;
  text-decoration: none;
  white-space: nowrap;
}

li a.router-link-active {
  color: var(--color-link-hover);
}

li a.router-link-active {
  border-color: var(--color-link);
}

a:focus-visible {
  outline: 1px solid var(--color-link-hover);
  outline-offset: 0.25rem;
}

@media (min-width: 541px) {
  .navigation {
    gap: 1.25rem;
  }

  .brand {
    width: auto;
  }

  ul {
    justify-content: flex-start;
    gap: 1.5rem;
    width: auto;
  }
}

@media (min-width: 901px) {
  .navigation {
    flex-wrap: nowrap;
    gap: 1.75rem;
    padding-top: 0;
    padding-bottom: 0;
  }

  li a {
    min-height: 4.75rem;
  }
}
</style>
