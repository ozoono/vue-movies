import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import App from '@/App.vue'
import {
  configuration,
  detail,
  movie,
  person,
  personDetail,
  page,
  queryPlugins,
  testRouter,
  tv,
} from '../helpers.ts'

vi.mock('@/services/catalog.services.ts', () => ({
  getConfiguration: vi.fn(),
  getDetail: vi.fn(),
  getTop: vi.fn(),
  getUpcoming: vi.fn(),
  getOnAir: vi.fn(),
  getPeople: vi.fn(),
  searchCatalog: vi.fn(),
  language: 'en-US',
}))
import {
  getConfiguration,
  getDetail,
  getOnAir,
  getPeople,
  getTop,
  getUpcoming,
  searchCatalog,
} from '@/services/catalog.services.ts'

beforeEach(() => {
  vi.mocked(getConfiguration).mockResolvedValue(configuration)
  vi.mocked(getDetail).mockImplementation(async (selection) =>
    selection.type === 'person' ? personDetail : detail,
  )
  vi.mocked(getTop).mockImplementation(async (type) =>
    page([type === 'movie' ? movie : tv]),
  )
  vi.mocked(getUpcoming).mockImplementation(async (current) =>
    page([{ ...movie, id: current, title: `Movie ${current}` }], current, 2),
  )
  vi.mocked(getOnAir).mockResolvedValue(page([tv]))
  vi.mocked(getPeople).mockResolvedValue(page([person]))
  vi.mocked(searchCatalog).mockImplementation(async (term) =>
    page([{ ...movie, title: term }]),
  )
})

describe('App integration without a custom store', () => {
  it('opens and closes detail and reuses it on reopening', async () => {
    const router = testRouter()
    await router.push('/tops')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    await wrapper.get('.card a').trigger('click')
    await flushPromises()
    expect(wrapper.get('[role="dialog"] h1').text()).toBe('Movie title')
    await wrapper.get('.close_modal').trigger('click')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    await wrapper.get('.card a').trigger('click')
    await flushPromises()
    expect(getDetail).toHaveBeenCalledTimes(1)
  })

  it('keeps loaded pages in the cache after navigating away and back', async () => {
    const router = testRouter()
    await router.push('/movies')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    await wrapper.get('.more-container a').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('.card')).toHaveLength(2)
    expect(wrapper.find('.more-container').exists()).toBe(false)
    await router.push('/tv-shows')
    await flushPromises()
    expect(wrapper.get('.card').text()).toContain('TV title')
    await router.push('/movies')
    await flushPromises()
    expect(wrapper.findAll('.card')).toHaveLength(2)
    expect(getUpcoming).toHaveBeenCalledTimes(2)
  })

  it('reacts to a changed search without retaining the previous results', async () => {
    const router = testRouter()
    await router.push('/search?q=Alien')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    expect(wrapper.get('.card').text()).toBe('Alien')
    await router.push('/search?q=Arrival')
    await flushPromises()
    expect(wrapper.get('.card').text()).toBe('Arrival')
    await router.push('/search?q=Alien')
    await flushPromises()
    expect(wrapper.get('.card').text()).toBe('Alien')
    expect(searchCatalog).toHaveBeenCalledTimes(2)
  })

  it('opens a person and then a title from their filmography', async () => {
    const router = testRouter()
    await router.push('/people')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    await wrapper.get('.card a').trigger('click')
    await flushPromises()
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe('person'),
    )
    await flushPromises()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    const profile = wrapper.get('.person-page')
    expect(profile.get('h1').text()).toBe('Person name')
    expect(profile.text()).toContain('A biography of this person.')
    expect(profile.find('.percent').exists()).toBe(false)
    expect(profile.get('img').attributes('src')).toBe(
      'https://images.example/h632/person.jpg',
    )
    await profile.get('.filmography .card a').trigger('click')
    await flushPromises()
    expect(wrapper.get('[role="dialog"] h1').text()).toBe('Movie title')
    expect(getDetail).toHaveBeenLastCalledWith({ id: 1, type: 'movie' })
  })

  it('shows every global search result and the matching total', async () => {
    vi.mocked(searchCatalog).mockResolvedValue({
      ...page([movie, tv, person]),
      total_results: 3,
    })
    const router = testRouter()
    await router.push('/search?q=Example')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    expect(wrapper.findAll('.card')).toHaveLength(3)
    expect(wrapper.get('.results-summary').text()).toContain(': 3')
    await wrapper.findAll('.card a')[2]!.trigger('click')
    await flushPromises()
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe('person'),
    )
    await flushPromises()
    expect(wrapper.get('.person-page h1').text()).toBe('Person name')
  })

  it('does not query TMDB for a missing or invalid search term', async () => {
    const router = testRouter()
    await router.push('/search?q=a')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    expect(searchCatalog).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Enter at least 2 characters')
  })

  it('retains existing results when the next page fails and retries that page', async () => {
    vi.mocked(getUpcoming)
      .mockResolvedValueOnce(page([movie], 1, 2))
      .mockRejectedValueOnce(new Error('Page failed'))
    const router = testRouter()
    await router.push('/movies')
    const wrapper = mount(App, {
      global: { plugins: [...queryPlugins(), router] },
    })
    await flushPromises()
    await wrapper.get('.more-container a').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('.card')).toHaveLength(1)
    expect(wrapper.text()).toContain('Page failed')
    await wrapper.get('[role="status"] button').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('.card')).toHaveLength(2)
    expect(getUpcoming).toHaveBeenLastCalledWith(2)
  })
})
