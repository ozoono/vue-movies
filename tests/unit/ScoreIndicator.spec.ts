import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ScoreIndicator from '@/components/ScoreIndicator.vue'

afterEach(() => vi.unstubAllGlobals())

describe('ScoreIndicator', () => {
  it('animates to the rating and cancels animation on unmount', async () => {
    let step!: FrameRequestCallback
    vi.spyOn(performance, 'now').mockReturnValue(0)
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => {
        step = callback
        return 42
      }),
    )
    const cancel = vi.fn()
    vi.stubGlobal('cancelAnimationFrame', cancel)
    const wrapper = mount(ScoreIndicator, { props: { score: 8.5 } })
    step(450)
    await nextTick()
    expect(wrapper.get('.percent').text()).toBe('4.25')
    step(900)
    await nextTick()
    expect(wrapper.get('.percent').text()).toBe('8.50')
    wrapper.unmount()
    expect(cancel).toHaveBeenCalledWith(42)
  })

  it('shows N/A for a zero rating without starting an animation', () => {
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 1),
    )
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    const wrapper = mount(ScoreIndicator, { props: { score: 0 } })
    expect(wrapper.get('.percent').text()).toBe('N/A')
    expect(requestAnimationFrame).not.toHaveBeenCalled()
    expect(wrapper.html()).not.toContain('NaN')
    expect(wrapper.html()).not.toContain('Infinity')
  })
})
