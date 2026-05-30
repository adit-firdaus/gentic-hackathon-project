import type { AppManifest } from '../../os/types'
import { ExplorerApp } from './ExplorerApp'
import { FaFolder } from 'react-icons/fa'

export const explorerManifest: AppManifest = {
  id: 'explorer',
  name: 'File Explorer',
  icon: FaFolder,
  component: ExplorerApp,
}
