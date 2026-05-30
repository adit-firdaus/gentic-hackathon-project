import { FaGlobe, FaFolder, FaTrash, FaUser, FaUserCircle, FaVolumeUp } from 'react-icons/fa'
import { IoChevronUp } from 'react-icons/io5'
import {
  MdComputer,
  MdDescription,
  MdMenu,
  MdNotes,
  MdPhoto,
  MdPowerSettingsNew,
  MdSettings,
  MdStore,
  MdWifi,
  MdHome,
  MdSearch,
  MdViewAgenda,
  MdPhonelink,
  MdFullscreen,
  MdFullscreenExit,
  MdDesignServices,
  MdSlideshow,
} from 'react-icons/md'
import { Icon, type IconValue } from '#/components/Icon'

export type OsAppId = 'explorer' | 'browser' | 'settings' | 'notepad' | 'pictures' | 'media' | 'example' | 'pitch-deck'

export const OS_APP_ICONS: Record<OsAppId, IconValue> = {
  explorer: FaFolder,
  browser: FaGlobe,
  settings: MdSettings,
  notepad: MdNotes,
  pictures: MdPhoto,
  media: MdPhonelink,
  example: MdDesignServices,
  'pitch-deck': MdSlideshow,
}

export {
  FaGlobe,
  FaFolder,
  FaTrash,
  FaUser,
  FaUserCircle,
  FaVolumeUp,
  IoChevronUp,
  MdComputer,
  MdDescription,
  MdMenu,
  MdNotes,
  MdPhoto,
  MdPowerSettingsNew,
  MdSettings,
  MdStore,
  MdWifi,
  MdHome,
  MdSearch,
  MdViewAgenda,
  MdPhonelink,
  MdFullscreen,
  MdFullscreenExit,
}

export function OsIcon({
  icon,
  className,
  size = typeof window !== 'undefined' && window.innerWidth < 768 ? 24 : 20,
}: {
  icon: IconValue
  className?: string
  size?: number
}) {
  return <Icon icon={icon} size={size} className={className ? `os-icon-slot ${className}` : 'os-icon-slot'} />
}
