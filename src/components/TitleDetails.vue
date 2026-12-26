<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import AppIcon from './AppIcon.vue'
import ScoreIndicator from './ScoreIndicator.vue'
import { usePoster } from '@/composables/usePoster.ts'
import type { TitleDetail } from '@/types/catalog.types.ts'

const props = defineProps<{ item: TitleDetail }>()
const urlImg = usePoster(() => props.item.posterPath)
const title = computed(() => props.item.title?.trim() || 'N/A')
const overview = computed(() => props.item.overview?.trim() || 'N/A')
const cast = computed(() => props.item.cast?.trim() || 'N/A')
const genres = computed(() =>
  (props.item.genres ?? [])
    .map((genre) => ({
      id: genre.id,
      name: genre.name?.trim().toUpperCase() || '',
    }))
    .filter((genre) => genre.name),
)
const hasGenres = computed(() => genres.value.length > 0)
const date = computed(() => {
  const value = props.item.date?.trim()
  if (!value) return 'N/A'
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('MMM D, YYYY') : 'N/A'
})
const isMovie = computed(() => props.item.type === 'movie')
const dateLabel = computed(() =>
  isMovie.value ? 'Release date' : 'First air date',
)
const icon = computed(() => (isMovie.value ? 'film' : 'tv'))
const homepage = computed(() => props.item.homepage?.trim() || undefined)
const hasHomepage = computed(() => Boolean(homepage.value))
const director = computed(() => props.item.director?.trim() || 'N/A')
const runtime = computed(() => {
  const minutes = props.item.runtime
  if (!minutes || !Number.isFinite(minutes) || minutes < 0) return 'N/A'
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (!hours) return `${remainder}m`
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`
})
const status = computed(() => props.item.status?.trim() || 'N/A')
const numberOfSeasons = computed(() => {
  const count = props.item.numberOfSeasons
  return count !== null && Number.isInteger(count) && count >= 0 ? count : 'N/A'
})
const voteCount = computed(() => {
  const count = props.item.voteCount
  if (count === null || !Number.isFinite(count) || count < 0)
    return 'Votes: N/A'
  const label = count === 1 ? 'vote' : 'votes'
  return `${count.toLocaleString('en-US')} ${label}`
})
</script>

<template>
  <div class="clearfix">
    <aside class="poster">
      <figure>
        <img
          :src="urlImg"
          :alt="title"
        />
      </figure>
      <ScoreIndicator :score="item.voteAverage" />
      <i>Vote Average</i>
      <p class="vote-count">{{ voteCount }}</p>
    </aside>
    <section class="info">
      <h1>{{ title }}</h1>
      <p>{{ overview }}</p>
      <h2 class="label">
        <AppIcon
          :name="icon"
          class="icon"
        />&nbsp;
        {{ dateLabel }}
      </h2>
      <p>{{ date }}</p>
      <template v-if="isMovie">
        <h2 class="label">Director</h2>
        <p>{{ director }}</p>
        <h2 class="label">Runtime</h2>
        <p>{{ runtime }}</p>
      </template>
      <template v-else>
        <h2 class="label">Status</h2>
        <p>{{ status }}</p>
        <h2 class="label">Seasons</h2>
        <p>{{ numberOfSeasons }}</p>
      </template>
      <h2 class="label">Genres</h2>
      <ul v-if="hasGenres">
        <li
          v-for="genre in genres"
          :key="genre.id"
        >
          {{ genre.name }}
        </li>
      </ul>
      <p v-else>N/A</p>
      <h2 class="label">CAST</h2>
      <p>{{ cast }}</p>
      <h2 class="label">Website</h2>
      <p
        v-if="hasHomepage"
        class="web"
      >
        <a
          :href="homepage"
          :title="homepage"
          class="text-link"
          >Visit official website</a
        >
      </p>
      <p v-else>N/A</p>
    </section>
  </div>
</template>

<style scoped>
figure {
  margin: 0 0 1rem;
}

img {
  width: 100%;
  height: auto;
  border-radius: 0.625rem;
}

h1 {
  margin-top: 0;
  font-size: 2rem;
  color: var(--color-primary);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.3125rem;
}

li {
  display: inline;
  padding: 4px;
  margin-right: 5px;
  background-color: var(--color-tags);
  color: var(--color-text-secondary);
  font-size: 0.9rem;
}

p {
  margin: 0;
  line-height: 1.4;
}

.poster {
  display: block;
  margin-bottom: 2rem;
  text-align: center;
}

.info {
  display: block;
}

.poster .vote-count {
  margin-top: 0.5rem;
  color: var(--color-menu);
  font-size: 0.8125rem;
}

.label {
  margin: 2rem 0 0.2rem;
  font-family: var(--font-secondary), sans-serif;
  color: var(--color-secondary);
  font-size: 1rem;
  text-transform: uppercase;
}

.web a {
  display: inline-block;
  max-width: 100%;
  overflow-wrap: anywhere;
}

@media (min-width: 640px) {
  .poster {
    float: left;
    margin: 0;
    width: 33%;
    text-align: center;
  }

  .info {
    display: block;
    padding-left: 2rem;
    margin-left: 33%;
  }
}
</style>
