import { useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import type { IconValue } from '#/components/Icon'
import { useAtomValue, useSetAtom } from 'jotai'
import { motion, AnimatePresence } from 'framer-motion'
import { easeOutExpo } from 'easing-utils'
import {
  instancesAtom,
  activeInstanceIdAtom,
  spawnProgramAtom,
  closeProgramAtom,
  focusProgramAtom,
  toggleMinimizeProgramAtom,
  toggleMaximizeProgramAtom,
  updateProgramPositionAtom,
  updateProgramSizeAtom,
  wallpaperAtom,
  ensureMobileMaximizedAtom,
} from '#/os/desktopState'
import { registry } from '#/os/registry'
// Ensure programs are registered
import '#/programs'
import {
  DndContext,
  useDraggable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  FaFolder,
  FaUser,
  MdMenu,
  MdPowerSettingsNew,
  MdSettings,
  MdSearch,
  OS_APP_ICONS,
  OsIcon,
} from './icons'
import './os.css'
import { FluentProvider, webDarkTheme, Input } from '@fluentui/react-components'

import type { ProgramInstance } from '#/os/types'
import { DesktopTaskbar } from './DesktopTaskbar'
import { MobileTaskbar } from './MobileTaskbar'

const DESKTOP_ICONS: Array<{ app: string; label: string; icon: IconValue }> = [
  { app: 'browser', label: 'Browser', icon: OS_APP_ICONS.browser },
  { app: 'explorer', label: 'File Explorer', icon: FaFolder },
  { app: 'settings', label: 'Settings', icon: MdSettings },
]

const START_APPS: Array<{ app: string; label: string; icon: IconValue }> = [
  { app: 'browser', label: 'Browser', icon: OS_APP_ICONS.browser },
  { app: 'explorer', label: 'File Explorer', icon: FaFolder },
  { app: 'settings', label: 'Settings', icon: MdSettings },
]

function DraggableWindow({
  win,
  isActive,
  onFocus,
  onMinimize,
  onMaximize,
  onClose,
}: {
  win: ProgramInstance
  isActive: boolean
  onFocus: (id: string) => void
  onMinimize: (id: string) => void
  onMaximize: (id: string) => void
  onClose: (id: string) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging, transform } = useDraggable({
    id: win.id,
    disabled: win.maximized // Nonaktifkan dragging saat mode fullscreen
  })

  const updateProgramSize = useSetAtom(updateProgramSizeAtom)
  const [isResizing, setIsResizing] = useState(false)

  const dragX = isDragging && transform ? transform.x : 0
  const dragY = isDragging && transform ? transform.y : 0
  
  const currentWidth = win.width || 720
  const currentHeight = win.height || 460

  const handleResizeStart = (e: React.PointerEvent, dir: 'r' | 'b' | 'br') => {
    e.stopPropagation()
    setIsResizing(true)
    const startX = e.clientX
    const startY = e.clientY
    const startWidth = currentWidth
    const startHeight = currentHeight

    const onPointerMove = (eMove: PointerEvent) => {
      let newWidth = startWidth
      let newHeight = startHeight

      if (dir === 'r' || dir === 'br') {
        newWidth = Math.max(320, startWidth + (eMove.clientX - startX))
      }
      if (dir === 'b' || dir === 'br') {
        newHeight = Math.max(200, startHeight + (eMove.clientY - startY))
      }

      updateProgramSize({ id: win.id, width: newWidth, height: newHeight })
    }

    const onPointerUp = () => {
      setIsResizing(false)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  const manifest = registry.getApp(win.appId)
  const icon = manifest?.icon || OS_APP_ICONS.explorer

  return (
    <motion.section
      ref={setNodeRef}
      initial={{ 
        opacity: 0, 
        scale: 0.95,
        left: win.maximized ? 0 : win.x,
        top: win.maximized ? 0 : win.y,
        x: 0,
        y: 0,
        width: win.maximized ? '100%' : currentWidth,
        height: win.maximized ? '100%' : currentHeight,
      }}
      animate={
        win.minimized
          ? {
              opacity: 0,
              scale: 0.95,
              transitionEnd: { display: 'none' },
            }
          : win.maximized
            ? {
                display: 'block',
                opacity: 1,
                scale: 1,
                left: 0,
                top: 0,
                x: 0,
                y: 0,
                width: '100%',
                height: '100%',
              }
            : {
                display: 'block',
                opacity: 1,
                scale: 1,
                left: win.x,
                top: win.y,
                x: dragX,
                y: dragY,
                width: currentWidth,
                height: currentHeight,
              }
      }
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ 
        duration: isDragging || isResizing ? 0 : 0.3, 
        ease: easeOutExpo 
      }}
      style={{ position: 'absolute', zIndex: isActive ? 10 : 1 }}
      className={`os-window-wrapper ${isActive ? '' : 'inactive'}`}
    >
      <div className="os-window" onPointerDown={() => {
        onFocus(win.id)
        // Ensure start menu closes when clicking a window
        document.querySelector('.os')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      }}>
            <header className="os-titlebar" onDoubleClick={(e) => {
                if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.os-titlebar-drag')) {
                  onMaximize(win.id)
                }
              }}>
                <div 
                  className="os-titlebar-drag" 
                  {...listeners} 
                  {...attributes} 
                >
                <OsIcon
                  icon={icon}
                  size={14}
                  className="os-titlebar-icon"
                />
                <span className="os-titlebar-text">{win.title}</span>
              </div>
              <div className="os-titlebar-controls" onPointerDown={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="os-titlebar-btn"
                  aria-label="Minimize"
                  onClick={(e) => {
                    e.stopPropagation()
                    onMinimize(win.id)
                  }}
                >
                  &#8212;
                </button>
                <button
                  type="button"
                  className="os-titlebar-btn"
                  aria-label="Maximize"
                  onClick={(e) => {
                    e.stopPropagation()
                    onMaximize(win.id)
                  }}
                >
                  &#9633;
                </button>
                <button
                  type="button"
                  className="os-titlebar-btn close"
                  aria-label="Close"
                  onClick={(e) => {
                    e.stopPropagation()
                    onClose(win.id)
                  }}
                >
                  &#10005;
                </button>
              </div>
            </header>
            <div className="os-window-body">
              {manifest ? <manifest.component instanceId={win.id} data={win.data} /> : <div>App not found</div>}
            </div>
            
            {!win.maximized && (
              <>
                <div className="os-resize-handle resize-r" onPointerDown={(e) => handleResizeStart(e, 'r')} />
                <div className="os-resize-handle resize-b" onPointerDown={(e) => handleResizeStart(e, 'b')} />
                <div className="os-resize-handle resize-br" onPointerDown={(e) => handleResizeStart(e, 'br')} />
              </>
            )}
      </div>
    </motion.section>
  )
}

export function OsDesktop() {
  const [startOpen, setStartOpen] = useState(false)
  const [taskManagerOpen, setTaskManagerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null)
  
  const [navExpanded, setNavExpanded] = useState(false)
  
  useEffect(() => {
    if (!startOpen) {
      setNavExpanded(false)
    }
  }, [startOpen])

  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && (window.innerWidth < 768 || 'ontouchstart' in window))

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(typeof window !== 'undefined' && (window.innerWidth < 768 || 'ontouchstart' in window))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const ensureMax = useSetAtom(ensureMobileMaximizedAtom)
  const windows = useAtomValue(instancesAtom)

  useEffect(() => {
    if (isMobile) {
      windows.forEach(w => ensureMax(w.id))
    }
  }, [isMobile, windows.length, ensureMax])
  const activeId = useAtomValue(activeInstanceIdAtom)
  
  const spawnProgram = useSetAtom(spawnProgramAtom)
  const closeProgram = useSetAtom(closeProgramAtom)
  const focusProgram = useSetAtom(focusProgramAtom)
  const toggleMinimize = useSetAtom(toggleMinimizeProgramAtom)
  const toggleMaximize = useSetAtom(toggleMaximizeProgramAtom)
  const updateProgramPosition = useSetAtom(updateProgramPositionAtom)

  const wallpaper = useAtomValue(wallpaperAtom)
  
  const navigate = useNavigate()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 0,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 50,
        tolerance: 5,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    // We no longer restore window on drag when maximized
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event
    if (active && delta) {
      const win = windows.find((w) => w.id === active.id)
      if (win) {
        updateProgramPosition({ id: active.id as string, x: win.x + delta.x, y: win.y + delta.y })
      }
    }
  }

  const openApp = useCallback((appId: string, title?: string) => {
    spawnProgram({ appId, title })
    setStartOpen(false)
    setTaskManagerOpen(false)
    if (isMobile) ensureMax()
  }, [spawnProgram, isMobile, ensureMax])

  return (
    <div className={`os ${isMobile ? 'mobile-mode' : ''}`} onClick={() => {
      setSelectedIcon(null)
      setStartOpen(false)
      setTaskManagerOpen(false)
    }}>
      <div 
        className="os-wallpaper" 
        style={{ background: wallpaper === 'default' ? 'var(--os-desktop-bg)' : wallpaper }} 
      />

      {!isMobile && (
        <div className="os-desktop-icons">
        {DESKTOP_ICONS.map((item) => (
          <button
            key={item.label}
            type="button"
            className={`os-icon ${selectedIcon === item.label ? 'selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedIcon(item.label)
            }}
            onDoubleClick={(e) => {
              e.stopPropagation()
              openApp(item.app, item.label)
            }}
          >
            <span className="os-icon-glyph">
              <OsIcon icon={item.icon} size={28} />
            </span>
            <span className="os-icon-label">{item.label}</span>
          </button>
        ))}
      </div>
      )}
      {isMobile && (
        <div className="mobile-home-tiles">
          {START_APPS.filter(a => ['edge', 'settings', 'explorer'].includes(a.app)).map(a => (
            <button key={a.label} onClick={(e) => { e.stopPropagation(); openApp(a.app, a.label) }} className="tile">
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'}}>
                <OsIcon icon={a.icon} size={32} />
                <span>{a.label}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="os-windows">
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <AnimatePresence>
            {windows.map((win) => (
              <DraggableWindow
                key={win.id}
                win={{...win, maximized: isMobile || win.maximized}}
                isActive={activeId === win.id}
                onFocus={focusProgram}
                onMinimize={toggleMinimize}
                onMaximize={toggleMaximize}
                onClose={closeProgram}
              />
            ))}
          </AnimatePresence>
        </DndContext>
      </div>

      <AnimatePresence>
        {startOpen && (
          <motion.aside
            initial={{ y: "100%", opacity: 0.25 }}
            animate={{ y: 0, opacity: 1}} 
            exit={{ y: "100%", opacity: 0.2 }}
            transition={{ duration: 0.3, ease: easeOutExpo }}
            className={`os-start-menu ${isMobile ? 'mobile-full' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            {isMobile && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ padding: '40px 20px 20px' }}>
                  <FluentProvider theme={webDarkTheme} style={{ background: 'transparent' }}>
                    <Input 
                      contentBefore={<OsIcon icon={MdSearch} size={16} />}
                      placeholder="Search apps..." 
                      style={{ width: '100%', background: 'rgba(255,255,255,0.1)', color: 'white' }}
                      value={searchQuery}
                      onChange={(e, data) => setSearchQuery(data.value)}
                    />
                  </FluentProvider>
                </div>
                <div className="mobile-tiles-grid" style={{ overflow: 'auto' }}>
                  {START_APPS.filter(a => a.label.toLowerCase().includes(searchQuery.toLowerCase())).map(a => (
                    <button key={a.label} onClick={(e) => { e.stopPropagation(); openApp(a.app, a.label); }} className="tile">
                      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'}}>
                        <OsIcon icon={a.icon} size={32} />
                        <span style={{ fontSize: '12px' }}>{a.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!isMobile && (
              <>
            <nav className={`os-start-nav ${navExpanded ? 'expanded' : ''}`}>
              <button type="button" className="os-start-nav-btn active" aria-label="START" onClick={() => setNavExpanded(!navExpanded)}>
                <div className="os-start-nav-icon"><OsIcon icon={MdMenu} size={18} /></div>
                <span className="os-start-nav-label">START</span>
              </button>
              <button type="button" className="os-start-nav-btn" aria-label="Account">
                <div className="os-start-nav-icon"><OsIcon icon={FaUser} size={16} /></div>
                <span className="os-start-nav-label">Admin</span>
              </button>
              <button type="button" className="os-start-nav-btn" aria-label="Settings" onClick={() => openApp('settings')}>
                <div className="os-start-nav-icon"><OsIcon icon={MdSettings} size={18} /></div>
                <span className="os-start-nav-label">Settings</span>
              </button>
              <button 
                type="button" 
                className="os-start-nav-btn" 
                aria-label="Power"
                onClick={() => navigate({ to: '/' })}
                style={{ marginTop: 'auto' }}
              >
                <div className="os-start-nav-icon"><OsIcon icon={MdPowerSettingsNew} size={18} /></div>
                <span className="os-start-nav-label">Power</span>
              </button>
            </nav>

            <div className="os-start-apps">
              <div className="os-start-section-title">All Apps</div>
              <div className="os-start-list">
                {START_APPS.map((app) => (
                  <button
                    key={app.label}
                    type="button"
                    className="os-start-app"
                    onClick={() => openApp(app.app, app.label)}
                  >
                    <OsIcon icon={app.icon} size={16} />
                    <span>{app.label}</span>
                  </button>
                ))}
              </div>
            </div>
            </>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {isMobile ? (
        <MobileTaskbar 
          startOpen={startOpen} 
          setStartOpen={setStartOpen} 
          taskManagerOpen={taskManagerOpen} 
          setTaskManagerOpen={setTaskManagerOpen} 
        />
      ) : (
        <DesktopTaskbar 
          startOpen={startOpen} 
          setStartOpen={setStartOpen} 
          openApp={openApp} 
        />
      )}
    </div>
  )
}
