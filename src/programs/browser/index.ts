import type { AppManifest } from '../../os/types'
import { BrowserApp } from './BrowserApp'
import { FaGlobe } from 'react-icons/fa'

export const browserManifest: AppManifest = {
  id: 'browser',
  name: 'Browser',
  icon: FaGlobe,
  maxInstance: 1, // Single instance demo
  component: BrowserApp,
}
