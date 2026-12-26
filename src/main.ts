import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { PiniaColada } from '@pinia/colada'
import App from './App.vue'
import router from './router.ts'
import { queryDefaults } from './queries/catalog.queries.ts'
import './assets/styles/tokens.css'
import './assets/styles/global.css'

createApp(App)
  .use(createPinia())
  .use(PiniaColada, { queryOptions: queryDefaults })
  .use(router)
  .mount('#app')
