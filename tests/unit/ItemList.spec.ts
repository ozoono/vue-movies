import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ItemList from '@/components/ItemList.vue'
import { configuration, movie, queryPlugins, tv } from '../helpers.ts'

vi.mock('@/services/catalog.services.ts', () => ({ getConfiguration: vi.fn() }))
import { getConfiguration } from '@/services/catalog.services.ts'

describe('ItemList', () => {
  it('renders movies and TV with the same id and forwards the correct selection', async () => {
    vi.mocked(getConfiguration).mockResolvedValue(configuration)
    const wrapper = mount(ItemList, {
      props: { results: [movie, tv], showType: true },
      global: { plugins: queryPlugins() },
    })
    await flushPromises()
    expect(wrapper.findAll('li')).toHaveLength(2)
    await wrapper.findAll('a')[1]!.trigger('click')
    expect(wrapper.emitted('item-clicked')).toEqual([[{ id: 1, type: 'tv' }]])
    expect(getConfiguration).toHaveBeenCalledTimes(1)
  })
})
