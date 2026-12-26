import { createRouter, createWebHashHistory } from 'vue-router'

export default createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { left: 0, top: 0 }
  },
  routes: [
    { path: '/', redirect: { name: 'tops' } },
    {
      path: '/tops',
      name: 'tops',
      component: () => import('@/views/TopsView.vue'),
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('@/views/SearchView.vue'),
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
    { path: '/:pathMatch(.*)*', redirect: { name: 'tops' } },
  ],
})
