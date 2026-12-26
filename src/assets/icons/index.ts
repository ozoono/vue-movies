export const icons = {
  play: { width: 24, height: 24 },
  'arrow-up-right': { width: 24, height: 24 },
  person: { width: 24, height: 24 },
  github: { width: 16, height: 16 },
  film: { width: 448, height: 512 },
  tv: { width: 576, height: 512 },
  search: { width: 512, height: 512 },
  xmark: { width: 384, height: 512 },
  star: { width: 576, height: 512 },
} as const

export type IconName = keyof typeof icons
