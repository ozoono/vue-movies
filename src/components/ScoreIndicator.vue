<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    score: number
    size?: number
    strokeWidth?: number
  }>(),
  { size: 82, strokeWidth: 5 },
)

const progress = ref(0)
const duration = 900
let frame: number | undefined
const center = computed(() => Math.floor(props.size / 2))
const radius = computed(() => Math.max(0, center.value - props.strokeWidth))
const safeScore = computed(() =>
  Number.isFinite(props.score) ? Math.min(10, Math.max(0, props.score)) : 0,
)
const hasScore = computed(() => safeScore.value > 0)
const strokePathStyles = computed(() => ({
  stroke: hasScore.value ? 'var(--color-primary)' : 'var(--color-menu)',
  strokeWidth: props.strokeWidth,
}))
const strokeFillStyles = computed(() => {
  const circumference = 2 * Math.PI * radius.value
  return {
    ...strokePathStyles.value,
    strokeDasharray: circumference,
    strokeDashoffset:
      circumference * (1 - (safeScore.value * progress.value) / 10),
  }
})
const displayedScore = computed(() =>
  (safeScore.value * progress.value).toFixed(2),
)
const valueInt = computed(() =>
  hasScore.value ? `${displayedScore.value.split('.')[0]}.` : 'N/A',
)
const valueDec = computed(() =>
  hasScore.value ? displayedScore.value.split('.')[1] : '',
)

watch(safeScore, animate)

function animate() {
  if (frame !== undefined) cancelAnimationFrame(frame)
  progress.value = 0
  if (!hasScore.value) return
  const start = performance.now()
  function step(now: number) {
    progress.value = Math.min(1, (now - start) / duration)
    if (progress.value < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

onMounted(animate)
onUnmounted(() => {
  if (frame !== undefined) cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="display">
    <div class="circle">
      <svg
        :width="size"
        :height="size"
        class="circle__svg"
      >
        <circle
          :cx="center"
          :cy="center"
          :r="radius"
          class="circle__progress circle__progress--path"
          :style="strokePathStyles"
        />
        <circle
          :cx="center"
          :cy="center"
          :r="radius"
          class="circle__progress circle__progress--fill"
          :style="strokeFillStyles"
        />
      </svg>

      <div class="percent">
        <span class="percent__int">{{ valueInt }}</span>
        <span class="percent__dec">{{ valueDec }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.display {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.circle {
  position: relative;
}

.circle__svg {
  transform: rotate(-90deg);
}

.circle__progress {
  fill: none;
  stroke-opacity: 0.3;
  stroke-linecap: round;
}

.circle__progress--fill {
  stroke-opacity: 1;
}

.percent {
  width: 100%;
  top: 50%;
  left: 50%;
  position: absolute;
  font-weight: bold;
  text-align: center;
  line-height: 2rem;
  transform: translate(-50%, -50%);
}

.percent__int {
  font-size: 1.8rem;
}

.percent__dec {
  font-size: 1.4rem;
}
</style>
