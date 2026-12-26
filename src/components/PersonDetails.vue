<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import dayjs from 'dayjs'
import AppIcon from './AppIcon.vue'
import PersonFilmography from './PersonFilmography.vue'
import { usePoster } from '@/composables/usePoster.ts'
import type { CatalogSelection, PersonDetail } from '@/types/catalog.types.ts'

const props = defineProps<{ person: PersonDetail }>()
const emit = defineEmits<{ 'item-clicked': [selection: CatalogSelection] }>()
const biographyViewport =
  useTemplateRef<HTMLParagraphElement>('biographyViewport')
const biographyContent = useTemplateRef<HTMLSpanElement>('biographyContent')
const hasMoreBiography = ref(false)
let biographyObserver: ResizeObserver | undefined
const photo = usePoster(() => props.person.posterPath, 'person')
const name = computed(() => props.person.title?.trim() || 'N/A')
const hasPhoto = computed(() => Boolean(props.person.posterPath))
const biography = computed(() => props.person.biography?.trim() || 'N/A')
const biographyClasses = computed(() => ({
  'biography-panel--more': hasMoreBiography.value,
}))
const birthday = computed(() => formatDate(props.person.birthday))
const deathday = computed(() => formatDate(props.person.deathday))
const hasDeathday = computed(() => Boolean(props.person.deathday))
const department = computed(() => props.person.department?.trim() || 'N/A')
const placeOfBirth = computed(() => props.person.placeOfBirth?.trim() || 'N/A')
const homepage = computed(() => props.person.homepage?.trim() || undefined)
const imdbUrl = computed(() => {
  const id = props.person.imdbId
  return id && /^nm\d+$/.test(id)
    ? `https://www.imdb.com/name/${id}/`
    : undefined
})

function formatDate(value: string | null) {
  const text = value?.trim()
  if (!text) return 'N/A'
  const date = dayjs(text)
  return date.isValid() ? date.format('MMM D, YYYY') : 'N/A'
}

function viewDetail(selection: CatalogSelection) {
  emit('item-clicked', selection)
}

function updateBiographyScroll() {
  const element = biographyViewport.value
  hasMoreBiography.value = Boolean(
    element &&
    element.scrollHeight - element.scrollTop - element.clientHeight > 1,
  )
}

watch(
  biography,
  () => {
    if (biographyViewport.value) biographyViewport.value.scrollTop = 0
    updateBiographyScroll()
  },
  { flush: 'post' },
)

onMounted(() => {
  updateBiographyScroll()
  if (typeof ResizeObserver === 'undefined') return
  biographyObserver = new ResizeObserver(updateBiographyScroll)
  if (biographyViewport.value)
    biographyObserver.observe(biographyViewport.value)
  if (biographyContent.value) biographyObserver.observe(biographyContent.value)
})

onUnmounted(() => biographyObserver?.disconnect())
</script>

<template>
  <div>
    <div class="person-summary">
      <h1>{{ name }}</h1>
      <aside class="portrait">
        <figure>
          <img
            v-if="hasPhoto"
            :src="photo"
            :alt="name"
          />
          <AppIcon
            v-else
            name="person"
            class="person-placeholder"
          />
        </figure>
        <div class="personal-data">
          <h2 class="label">Known for</h2>
          <p>{{ department }}</p>
          <h2 class="label">Born</h2>
          <p>{{ birthday }}</p>
          <template v-if="hasDeathday">
            <h2 class="label">Died</h2>
            <p>{{ deathday }}</p>
          </template>
          <h2 class="label">Place of birth</h2>
          <p>{{ placeOfBirth }}</p>
          <h2 class="label">Website</h2>
          <p
            v-if="homepage"
            class="web"
          >
            <a
              :href="homepage"
              :title="homepage"
              class="text-link"
              >{{ homepage }}</a
            >
          </p>
          <p v-else>N/A</p>
          <h2 class="label">IMDb</h2>
          <p
            v-if="imdbUrl"
            class="imdb"
          >
            <a
              :href="imdbUrl"
              class="text-link"
              target="_blank"
              rel="noopener noreferrer"
              >View on IMDb</a
            >
          </p>
          <p v-else>N/A</p>
        </div>
      </aside>
      <section class="info">
        <h2 class="label">Biography</h2>
        <div
          class="biography-panel"
          :class="biographyClasses"
        >
          <p
            ref="biographyViewport"
            class="biography"
            tabindex="0"
            role="region"
            aria-label="Biography"
            @scroll="updateBiographyScroll"
          >
            <span ref="biographyContent">{{ biography }}</span>
          </p>
        </div>
      </section>
    </div>
    <PersonFilmography
      :key="person.id"
      :credits="person.filmography"
      @item-clicked="viewDetail"
    />
  </div>
</template>

<style scoped>
.person-summary {
  display: grid;
  grid-template-areas: 'name' 'portrait' 'biography';
  gap: 1.5rem;
}

figure {
  margin: 0;
}

img {
  width: 100%;
  height: auto;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 0.625rem;
}

.portrait .person-placeholder {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 2 / 3;
  padding: 20%;
  box-sizing: border-box;
  background-color: var(--background-input);
  color: var(--color-menu);
}

h1 {
  grid-area: name;
  margin: 0;
  font-size: 2rem;
  color: var(--color-primary);
}

p {
  margin: 0;
  line-height: 1.4;
}

.biography-panel {
  position: relative;
}

.biography-panel--more::after {
  content: '';
  position: absolute;
  right: 1rem;
  bottom: 0;
  left: 0;
  height: 3rem;
  background: linear-gradient(
    to bottom,
    transparent,
    var(--background-primary)
  );
  pointer-events: none;
}

.biography {
  max-height: 16rem;
  padding-right: 1rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-wrap: anywhere;
  scrollbar-width: thin;
  scrollbar-gutter: stable;
  scrollbar-color: var(--scrollbar-color-thumb) var(--scrollbar-color-track);
  white-space: pre-line;
}

.biography > span {
  display: block;
}

.biography:focus-visible {
  outline: 1px solid var(--background-border);
  outline-offset: 0.25rem;
}

.portrait {
  grid-area: portrait;
}

.info {
  grid-area: biography;
  min-width: 0;
  min-height: 0;
  margin: 0;
}

.info .label {
  margin-top: 0;
}

.personal-data .label {
  margin-top: 1.25rem;
}

.label {
  margin: 2rem 0 0.2rem;
  font-family: var(--font-secondary), sans-serif;
  color: var(--color-secondary);
  font-size: 1rem;
  text-transform: uppercase;
}

.web a,
.imdb a {
  display: inline-block;
  max-width: min(100%, 25ch);
  padding-bottom: var(--link-underline-offset);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (min-width: 640px) {
  .biography {
    max-height: 40rem;
  }

  .person-summary {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    grid-template-rows: auto 1fr;
    grid-template-areas: 'portrait name' 'portrait biography';
    column-gap: 2rem;
  }
}
</style>
