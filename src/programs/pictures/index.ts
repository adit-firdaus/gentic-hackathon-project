import type { AppManifest } from '#/os/types'
import { OS_APP_ICONS } from '#/components/os/icons'
import { PicturesApp } from './PicturesApp'

export const picturesManifest: AppManifest = {
  id: 'pictures',
  name: 'Image Viewer',
  icon: OS_APP_ICONS.pictures,
  component: PicturesApp,
}