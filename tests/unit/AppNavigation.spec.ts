import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AppNavigation from '@/components/AppNavigation.vue'
import { testRouter } from '../helpers.ts'

describe('AppNavigation', () => {
  it('links the brand and navigation to the existing pages', async () => {
    const router = testRouter()
    await router.push('/tops')
    const wrapper = mount(AppNavigation, { global: { plugins: [router] } })
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(
      ['/tops', '/tops', '/movies', '/tv-shows', '/people'],
    )
    expect(wrapper.get('.brand').attributes('aria-label')).toBe(
      'Vue Movies home',
    )
    expect(wrapper.get('li a').classes()).toContain('router-link-active')
    expect(wrapper.get('input').attributes('placeholder')).toBe(
      'Search movies, TV or people...',
    )
  })
})
