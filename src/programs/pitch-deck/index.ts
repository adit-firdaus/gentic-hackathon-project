import type { AppManifest } from '#/os/types'
import { OS_APP_ICONS } from '#/components/os/icons'
import { PitchDeckApp } from './PitchDeckApp'

export const pitchDeckManifest: AppManifest = {
  id: 'pitch-deck',
  name: 'Pitch Deck',
  icon: OS_APP_ICONS['pitch-deck'],
  component: PitchDeckApp,
}
