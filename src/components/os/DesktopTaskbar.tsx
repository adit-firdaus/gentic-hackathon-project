import { useState, useEffect, useMemo } from 'react'
import { OsIcon, OS_APP_ICONS, FaUserCircle, MdFullscreen, MdFullscreenExit } from './icons'
import { registry } from '#/os/registry'
import { useAtomValue, useSetAtom } from 'jotai'
import { instancesAtom, activeInstanceIdAtom, focusProgramAtom, toggleMinimizeProgramAtom } from '#/os/desktopState'
import { FluentProvider, webDarkTheme, Combobox, Option } from '@fluentui/react-components'

interface DesktopTaskbarProps {
  startOpen: boolean;
  setStartOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  openApp: (appId: string, title?: string) => void;
}

function formatClock(date: Date) {
  return {
    time: date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    date: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
  }
}

export function DesktopTaskbar({ startOpen, setStartOpen, openApp }: DesktopTaskbarProps) {
  const windows = useAtomValue(instancesAtom)
  const activeId = useAtomValue(activeInstanceIdAtom)
  const focusProgram = useSetAtom(focusProgramAtom)
  const toggleMinimize = useSetAtom(toggleMinimizeProgramAtom)

  const [now, setNow] = useState(() => new Date())
  const clock = useMemo(() => formatClock(now), [now])
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => {})
    } else {
      await document.exitFullscreen().catch(() => {})
    }
  }

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <footer
      className="os-taskbar"
      onClick={(e) => {
        e.stopPropagation()
        setStartOpen(false)
      }}
    >
      <button
        type="button"
        className={`os-start-btn ${startOpen ? 'active' : ''}`}
        aria-label="Start"
        onClick={(e) => {
          e.stopPropagation()
          setStartOpen((open) => !open)
        }}
      >
        <OsIcon icon={FaUserCircle} size={22} />
      </button>
      <FluentProvider theme={webDarkTheme} style={{ background: 'transparent' }}>
        <Combobox
          placeholder="Type here to search"
          appearance="filled-darker"
          onOptionSelect={(e, data) => {
            if (data.optionValue) {
              openApp(data.optionValue, data.optionText)
            }
          }}
          style={{ minWidth: '240px', marginLeft: '2px' }}
        >
          {registry.getAllApps().map((app) => (
            <Option key={app.id} value={app.id} text={app.name}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <OsIcon icon={app.icon || OS_APP_ICONS.explorer} size={16} />
                <span>{app.name}</span>
              </div>
            </Option>
          ))}
        </Combobox>
      </FluentProvider>
      <div className="os-taskbar-apps">
        {windows.map((win) => {
          const isActive = !win.minimized && activeId === win.id
          const manifest = registry.getApp(win.appId)
          if (!manifest) return null
          return (
            <button
              key={win.id}
              type="button"
              className={`os-taskbar-app ${isActive ? 'active' : ''}`}
              aria-label={win.title}
              onClick={(e) => {
                e.stopPropagation()
                if (isActive) {
                  toggleMinimize(win.id)
                } else {
                  focusProgram(win.id)
                }
              }}
            >
              <OsIcon icon={manifest.icon || OS_APP_ICONS.explorer} size={18} />
            </button>
          )
        })}
      </div>
      <div className="os-tray">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            toggleFullscreen()
          }}
          className="os-tray-btn"
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          <OsIcon icon={isFullscreen ? MdFullscreenExit : MdFullscreen} size={18} />
        </button>
        <div className="os-clock">
          <div>{clock.time}</div>
          <div>{clock.date}</div>
        </div>
      </div>
    </footer>
  )
}
