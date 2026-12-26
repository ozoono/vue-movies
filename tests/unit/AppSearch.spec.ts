import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import AppSearch from '@/components/AppSearch.vue'
import { testRouter } from '../helpers.ts'

describe('AppSearch', () => {
  it('navigates with an encoded query and clears the input', async () => {
    const router = testRouter()
    await router.push('/tops')
    const wrapper = mount(AppSearch, { global: { plugins: [router] } })
    await wrapper.get('input').setValue('  A & B?  ')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    await vi.waitFor(() =>
      expect(router.currentRoute.value.query.q).toBe('A & B?'),
    )
    expect(router.currentRoute.value.fullPath).toContain('A+%26+B?')
    expect(wrapper.get('input').element.value).toBe('')
  })

  it('ignores a query shorter than two characters', async () => {
    const router = testRouter()
    await router.push('/tops')
    const wrapper = mount(AppSearch, { global: { plugins: [router] } })
    await wrapper.get('input').setValue(' a ')
    await wrapper.get('form').trigger('submit')
    expect(router.currentRoute.value.path).toBe('/tops')
  })

  it('allows the same search after navigating away', async () => {
    const router = testRouter()
    await router.push('/tops')
    const wrapper = mount(AppSearch, { global: { plugins: [router] } })
    await wrapper.get('input').setValue('Alien')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    await router.push('/movies')
    await wrapper.get('input').setValue('Alien')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.query.q).toBe('Alien')
  })
})
