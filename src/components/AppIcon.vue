<script setup lang="ts">
import { computed } from 'vue'
import spriteUrl from '@/assets/icons/sprite.svg?no-inline'
import { icons, type IconName } from '@/assets/icons/index.ts'

const props = withDefaults(
  defineProps<{
    name: IconName
    size?: number
    shrink?: number
  }>(),
  { size: 1, shrink: 0 },
)

const icon = computed(() => icons[props.name])
const viewBox = computed(() => `0 0 ${icon.value.width} ${icon.value.height}`)
const href = computed(() => `${spriteUrl}#${props.name}`)
const styles = computed(() => ({
  '--icon-size': `${props.size}rem`,
}))
const transform = computed(() => {
  const x = icon.value.width / 2
  const y = icon.value.height / 2
  const scale = Math.max(0, 1 - props.shrink / 16)
  return `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`
})
</script>

<template>
  <svg
    class="app-icon"
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="viewBox"
    :style="styles"
    aria-hidden="true"
    focusable="false"
  >
    <g :transform="transform">
      <use :href="href" />
    </g>
  </svg>
</template>

<style scoped>
.app-icon {
  display: inline-block;
  width: calc(var(--icon-size) * 1.25);
  height: var(--icon-size);
  font-size: var(--icon-size);
  overflow: visible;
  vertical-align: calc(var(--icon-size) * -0.125);
  fill: currentColor;
}
</style>
