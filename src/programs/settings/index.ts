import type { AppManifest } from '../../os/types'
import { SettingsApp } from './SettingsApp'
import { MdSettings } from 'react-icons/md'

export const settingsManifest: AppManifest = {
  id: 'settings',
  name: 'Settings',
  icon: MdSettings,
  maxInstance: 1, // Single instance demo
  component: SettingsApp,
}
