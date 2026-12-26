import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ItemListMore from '@/components/ItemListMore.vue'

describe('ItemListMore', () => {
  it('emits a request for the next page and disables the link while loading', async () => {
    const wrapper = mount(ItemListMore, {
      props: { loading: false, loadMore: true },
    })
    await wrapper.get('a').trigger('click')
    expect(wrapper.emitted('view-more')).toHaveLength(1)
    await wrapper.setProps({ loading: true })
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.text()).toContain('Loading...')
    await wrapper.setProps({ loading: false, loadMore: false })
    expect(wrapper.find('.more-container').exists()).toBe(false)
  })
})
