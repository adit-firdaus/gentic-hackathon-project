import type { AppManifest } from '#/os/types'
import { OS_APP_ICONS } from '#/components/os/icons'
import { NotepadApp } from './NotepadApp'

export const notepadManifest: AppManifest = {
  id: 'notepad',
  name: 'Notepad',
  icon: OS_APP_ICONS.notepad,
  component: NotepadApp,
}