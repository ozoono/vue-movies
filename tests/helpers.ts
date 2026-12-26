import { createPinia } from 'pinia'
import type { Plugin } from 'vue'
import type { PiniaColadaOptions } from '@pinia/colada'
import { PiniaColada } from '@pinia/colada'
import { createMemoryHistory, createRouter } from 'vue-router'
import { queryDefaults } from '@/queries/catalog.queries.ts'
import type {
  TitleDetail,
  PersonDetail,
  CatalogItem,
  Page,
} from '@/types/catalog.types.ts'

export const configuration = {
  images: { secure_base_url: 'https://images.example/' },
}
export const movie: CatalogItem = {
  id: 1,
  type: 'movie',
  title: 'Movie title',
  posterPath: '/movie.jpg',
}
export const tv: CatalogItem = {
  id: 1,
  type: 'tv',
  title: 'TV title',
  posterPath: '/tv.jpg',
}
export const detail: TitleDetail = {
  ...movie,
  type: 'movie',
  date: '2020-01-02',
  overview: 'An overview',
  homepage: 'https://example.com',
  genres: [{ id: 1, name: 'Drama' }],
  voteAverage: 8.5,
  voteCount: 1234,
  director: 'Director name',
  runtime: 125,
  status: 'Released',
  numberOfSeasons: null,
  cast: 'Actor One, Actor Two',
}

export const person: CatalogItem = {
  id: 3,
  type: 'person',
  title: 'Person name',
  posterPath: '/person.jpg',
}
export const personDetail: PersonDetail = {
  ...person,
  type: 'person',
  biography: 'A biography of this person.',
  birthday: '1980-01-02',
  deathday: null,
  placeOfBirth: 'Madrid, Spain',
  department: 'Acting',
  homepage: null,
  imdbId: 'nm0000003',
  filmography: {
    cast: [
      { ...movie, type: 'movie', date: '2020-01-02', roles: ['Lead'] },
      { ...tv, type: 'tv', date: '2019-01-02', roles: ['Guest'] },
    ],
    crew: [],
  },
}

export function page(
  results: CatalogItem[],
  current = 1,
  total = 1,
): Page<CatalogItem> {
  return { page: current, results, total_pages: total, total_results: 2 }
}

export function queryPlugins() {
  return [
    createPinia(),
    [PiniaColada, { queryOptions: queryDefaults }] as [
      Plugin,
      PiniaColadaOptions,
    ],
  ]
}

export function testRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/tops' },
      {
        path: '/tops',
        name: 'tops',
        component: () => import('@/views/TopsView.vue'),
      },
      {
        path: '/movies',
        name: 'movies',
        component: () => import('@/views/MoviesView.vue'),
      },
      {
        path: '/tv-shows',
        name: 'tv-shows',
        component: () => import('@/views/TvShowsView.vue'),
      },
      {
        path: '/people',
        name: 'people',
        component: () => import('@/views/PeopleView.vue'),
      },
      {
        path: '/people/:id',
        name: 'person',
        component: () => import('@/views/PersonView.vue'),
      },
      {
        path: '/search',
        name: 'search',
        component: () => import('@/views/SearchView.vue'),
      },
    ],
  })
}

export function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: Error) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}
