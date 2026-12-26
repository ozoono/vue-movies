<script setup lang="ts">
import { computed, useId } from 'vue'

const noiseId = useId()
const screenId = useId()
const noiseFilter = computed(() => `url(#${noiseId})`)
const screenClip = computed(() => `url(#${screenId})`)
</script>

<template>
  <div
    class="empty-state"
    role="status"
  >
    <svg
      class="illustration"
      viewBox="0 0 320 220"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter
          :id="noiseId"
          x="0"
          y="0"
          width="100%"
          height="100%"
          color-interpolation-filters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            seed="7"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="saturate"
            values="0"
          />
          <feComponentTransfer>
            <feFuncR
              type="linear"
              slope="1.5"
              intercept="-0.25"
            />
            <feFuncG
              type="linear"
              slope="1.5"
              intercept="-0.25"
            />
            <feFuncB
              type="linear"
              slope="1.5"
              intercept="-0.25"
            />
            <feFuncA
              type="linear"
              slope="0"
              intercept="1"
            />
          </feComponentTransfer>
        </filter>
        <clipPath :id="screenId">
          <rect
            x="72"
            y="73"
            width="146"
            height="98"
            rx="13"
          />
        </clipPath>
      </defs>
      <ellipse
        cx="160"
        cy="205"
        rx="110"
        ry="8"
        class="shadow"
      />
      <path
        d="m94 188-8 15m142-15 8 15M151 53l-35-32m35 32 29-40"
        class="tv-outline"
      />
      <path
        d="M139 55a12 12 0 0 1 24 0"
        class="tv-body"
      />
      <rect
        x="51"
        y="55"
        width="218"
        height="136"
        rx="17"
        class="tv-body"
      />
      <rect
        x="64"
        y="65"
        width="162"
        height="114"
        rx="18"
        class="screen-frame"
      />
      <g :clip-path="screenClip">
        <rect
          x="72"
          y="73"
          width="146"
          height="98"
          :filter="noiseFilter"
        />
        <path
          d="M72 91h146m-146 22h146m-146 29h146m-146 15h146"
          class="interference"
        />
      </g>
      <circle
        cx="246"
        cy="87"
        r="10"
        class="tv-dial"
      />
      <path
        d="m242 91 8-8"
        class="dial-mark"
      />
      <circle
        cx="246"
        cy="116"
        r="7"
        class="tv-dial"
      />
      <path
        d="M238 139h16m-16 7h16m-16 7h16m-16 7h16"
        class="speaker"
      />
      <circle
        cx="246"
        cy="175"
        r="3"
        class="power-light"
      />
    </svg>
    <h2>Nothing tuned in</h2>
    <p>Try another search. There’s plenty to discover.</p>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 24rem;
  padding: 1.5rem 0;
  text-align: center;
}

.illustration {
  width: min(100%, 20rem);
  height: auto;
  margin-bottom: 1rem;
}

.shadow {
  fill: var(--background-secondary);
}

.tv-body {
  fill: var(--background-secondary);
  stroke: var(--background-input-border);
  stroke-width: 2;
}

.tv-outline {
  stroke: var(--background-input-border);
  stroke-width: 4;
  stroke-linecap: round;
}

.screen-frame {
  fill: var(--background-primary);
  stroke: var(--background-border);
  stroke-width: 2;
}

.interference {
  stroke: var(--background-primary);
  stroke-width: 3;
  opacity: 0.25;
}

.tv-dial {
  fill: var(--background-primary);
  stroke: var(--color-menu);
  stroke-width: 2;
}

.dial-mark,
.speaker {
  stroke: var(--background-input-border);
  stroke-width: 2;
  stroke-linecap: round;
}

.power-light {
  fill: var(--color-primary);
}

h2 {
  margin: 0 0 0.75rem;
  font-size: 1.375rem;
  font-weight: 650;
  letter-spacing: -0.03125rem;
}

p {
  max-width: 25rem;
  margin: 0;
  color: var(--color-menu);
  font-size: 0.875rem;
  line-height: 1.7;
}
</style>
