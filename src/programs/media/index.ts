import type { AppManifest } from '#/os/types'
import { OS_APP_ICONS } from '#/components/os/icons'
import { MediaApp } from './MediaApp'

export const mediaManifest: AppManifest = {
  id: 'media',
  name: 'Media Player',
  icon: OS_APP_ICONS.media,
  component: MediaApp,
}