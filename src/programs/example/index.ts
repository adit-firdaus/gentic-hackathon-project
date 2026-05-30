import type { AppManifest } from '#/os/types'
import { OS_APP_ICONS } from '#/components/os/icons'
import { ExampleApp } from './ExampleApp'

export const exampleManifest: AppManifest = {
  id: 'example',
  name: 'UI Example',
  icon: OS_APP_ICONS.example,
  component: ExampleApp,
}