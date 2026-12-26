import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ItemCard from '@/components/ItemCard.vue'
import { configuration, movie, queryPlugins, tv } from '../helpers.ts'

vi.mock('@/services/catalog.services.ts', () => ({ getConfiguration: vi.fn() }))
import { getConfiguration } from '@/services/catalog.services.ts'

describe('ItemCard', () => {
  it('loads the poster and emits the selected catalog type and id', async () => {
    vi.mocked(getConfiguration).mockResolvedValue(configuration)
    const wrapper = mount(ItemCard, {
      props: { item: tv, showType: true },
      global: { plugins: queryPlugins() },
    })
    await flushPromises()
    expect(wrapper.get('img').attributes('src')).toBe(
      'https://images.example/w500/tv.jpg',
    )
    expect(wrapper.get('img').attributes('alt')).toBe('TV title')
    await wrapper.get('a').trigger('click')
    expect(wrapper.emitted('item-clicked')).toEqual([[{ id: 1, type: 'tv' }]])
  })

  it('uses the existing placeholder when the poster is missing', async () => {
    vi.mocked(getConfiguration).mockResolvedValue(configuration)
    const wrapper = mount(ItemCard, {
      props: { item: { ...movie, posterPath: null } },
      global: { plugins: queryPlugins() },
    })
    await flushPromises()
    expect(wrapper.get('img').attributes('src')).toContain(
      'poster-not-available.png',
    )
  })
})
