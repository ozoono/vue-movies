import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import AppModal from '@/components/AppModal.vue'
import { configuration, deferred, detail, queryPlugins } from '../helpers.ts'
import type { CatalogDetail } from '@/types/catalog.types.ts'

vi.mock('@/services/catalog.services.ts', () => ({
  getConfiguration: vi.fn(),
  getDetail: vi.fn(),
  language: 'en-US',
}))
import { getConfiguration, getDetail } from '@/services/catalog.services.ts'

beforeEach(() => {
  vi.mocked(getConfiguration).mockResolvedValue(configuration)
  vi.mocked(getDetail).mockResolvedValue(detail)
})

describe('AppModal', () => {
  it('renders detail, date, genres and emits close on Escape', async () => {
    const wrapper = mount(AppModal, {
      props: { selection: { id: 1, type: 'movie' } },
      global: { plugins: queryPlugins() },
    })
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('Movie title')
    expect(wrapper.text()).toContain('Jan 2, 2020')
    expect(wrapper.text()).toContain('DRAMA')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close-modal')).toHaveLength(1)
  })

  it('shows an error and allows retrying', async () => {
    vi.mocked(getDetail).mockRejectedValueOnce(new Error('Detail failed'))
    const wrapper = mount(AppModal, {
      props: { selection: { id: 1, type: 'movie' } },
      global: { plugins: queryPlugins() },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('Detail failed')
    expect(wrapper.text()).not.toContain('Loading ...')
    await wrapper.get('.item_content button').trigger('click')
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('Movie title')
  })

  it('does not replace a new selection with a slower previous response', async () => {
    const first = deferred<CatalogDetail>()
    const second = deferred<CatalogDetail>()
    vi.mocked(getDetail)
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)
    const wrapper = mount(AppModal, {
      props: { selection: { id: 1, type: 'movie' } },
      global: { plugins: queryPlugins() },
    })
    await flushPromises()
    await wrapper.setProps({ selection: { id: 2, type: 'tv' } })
    second.resolve({ ...detail, id: 2, type: 'tv', title: 'New selection' })
    await flushPromises()
    first.resolve(detail)
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('New selection')
  })

  it('reuses cached detail on reopening and shows N/A for an empty homepage', async () => {
    vi.mocked(getDetail).mockResolvedValue({ ...detail, homepage: '' })
    const plugins = queryPlugins()
    const options = {
      props: { selection: { id: 1, type: 'movie' as const } },
      global: { plugins },
    }
    const first = mount(AppModal, options)
    await flushPromises()
    first.unmount()
    const reopened = mount(AppModal, options)
    await flushPromises()
    expect(getDetail).toHaveBeenCalledTimes(1)
    expect(reopened.find('.web').exists()).toBe(false)
    expect(reopened.text()).toContain('N/A')
  })
})
