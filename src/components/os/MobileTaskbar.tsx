import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { OsIcon, OS_APP_ICONS, MdHome, MdViewAgenda, MdFullscreen, MdFullscreenExit } from './icons'
import { registry } from '#/os/registry'
import { useAtomValue, useSetAtom } from 'jotai'
import { instancesAtom, activeInstanceIdAtom, focusProgramAtom, closeProgramAtom } from '#/os/desktopState'

interface MobileTaskbarProps {
  startOpen: boolean;
  setStartOpen: (open: boolean) => void;
  taskManagerOpen: boolean;
  setTaskManagerOpen: (open: boolean) => void;
}

export function MobileTaskbar({ startOpen, setStartOpen, taskManagerOpen, setTaskManagerOpen }: MobileTaskbarProps) {
  const windows = useAtomValue(instancesAtom)
  const activeId = useAtomValue(activeInstanceIdAtom)
  const focusProgram = useSetAtom(focusProgramAtom)
  const closeProgram = useSetAtom(closeProgramAtom)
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

  return (
    <footer
      className="os-taskbar mobile-nav"
      onClick={(e) => {
        e.stopPropagation()
        setStartOpen(false)
        setTaskManagerOpen(false)
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <AnimatePresence>
          {taskManagerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px 20px 0', maxHeight: '50vh', overflowY: 'auto' }}>
                <span style={{color: 'white', fontSize: '12px', opacity: 0.7, marginBottom: '4px'}}>Active Tabs</span>
                {windows.map((win) => {
                  const manifest = registry.getApp(win.appId)
                  if (!manifest) return null
                  const isActive = !win.minimized && activeId === win.id
                  return (
                    <button
                      key={win.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        focusProgram(win.id)
                        setTaskManagerOpen(false)
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        width: '100%',
                        cursor: 'pointer'
                      }}
                    >
                      <OsIcon icon={manifest.icon || OS_APP_ICONS.explorer} size={20} />
                      <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{win.title}</span>
                      <div 
                        onClick={(e) => {
                          e.stopPropagation()
                          closeProgram(win.id)
                        }}
                        style={{ padding: '4px 8px', background: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}
                      >
                        &#10005;
                      </div>
                    </button>
                  )
                })}
                {windows.length === 0 && <span style={{color: 'white', opacity: 0.5, paddingBottom: '16px'}}>No apps running</span>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mobile-bottom-icons">
          <button onClick={(e) => {e.stopPropagation(); toggleFullscreen()}}>
            <OsIcon icon={isFullscreen ? MdFullscreenExit : MdFullscreen} size={24} />
          </button>
          <button onClick={(e) => {e.stopPropagation(); setStartOpen(!startOpen); setTaskManagerOpen(false)}}>
            <OsIcon icon={MdHome} size={24} />
          </button>
          <button onClick={(e) => {e.stopPropagation(); setTaskManagerOpen(!taskManagerOpen); setStartOpen(false)}}>
            <OsIcon icon={MdViewAgenda} size={24} />
          </button>
        </div>
      </div>
    </footer>
  )
}
