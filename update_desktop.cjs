const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src/components/os/Desktop.tsx');
let content = fs.readFileSync(file, 'utf8');

// 1. Add imports
content = content.replace(
  "import { useAtomValue, useSetAtom } from 'jotai'",
  "import { useAtom, useAtomValue, useSetAtom } from 'jotai'"
);

content = content.replace(
  "  wallpaperAtom,\n} from '#/os/desktopState'",
  "  wallpaperAtom,\n  mobileModeAtom,\n  toggleMobileModeAtom,\n  ensureMobileMaximizedAtom,\n} from '#/os/desktopState'"
);

// 2. Add mobile mode hooks in OsDesktop
content = content.replace(
  "  const windows = useAtomValue(instancesAtom)",
  `  const [mobileMode, setMobileMode] = useAtom(mobileModeAtom)
  const toggleMobile = useSetAtom(toggleMobileModeAtom)
  const ensureMax = useSetAtom(ensureMobileMaximizedAtom)
  const isMobile = mobileMode || (typeof window !== 'undefined' && (window.innerWidth < 768 || 'ontouchstart' in window))

  const windows = useAtomValue(instancesAtom)

  useEffect(() => {
    if (isMobile) {
      windows.forEach(w => ensureMax(w.id))
    }
  }, [isMobile, windows.length, ensureMax])`
);

// 3. Update openApp
content = content.replace(
  `  const openApp = useCallback((appId: string, title?: string) => {
    spawnProgram({ appId, title })
    setStartOpen(false)
  }, [spawnProgram])`,
  `  const openApp = useCallback((appId: string, title?: string) => {
    spawnProgram({ appId, title })
    setStartOpen(false)
    if (isMobile) ensureMax()
  }, [spawnProgram, isMobile, ensureMax])`
);

// 4. Update conditional rendering in return
// 4a. Update className of os
content = content.replace(
  `    <div className="os" onClick={() => {`,
  `    <div className={\`os \${isMobile ? 'mobile-mode' : ''}\`} onClick={() => {`
);

// 4b. Conditional desktop icons
content = content.replace(
  `      <div className="os-desktop-icons">`,
  `      {!isMobile && (
        <div className="os-desktop-icons">`
);
content = content.replace(
  `          </button>
        ))}
      </div>`,
  `          </button>
        ))}
      </div>
      )}
      {isMobile && (
        <div className="mobile-home-tiles">
          {['Documents', 'Pictures', 'Edge', 'Settings'].map(a => (
            <button key={a} onClick={(e) => { e.stopPropagation(); openApp(a.toLowerCase(), a) }} className="tile">📱 {a}</button>
          ))}
        </div>
      )}`
);

// 4c. Update DraggableWindow win prop
content = content.replace(
  `                win={win}`,
  `                win={{...win, maximized: isMobile || win.maximized}}`
);

// 4d. Update start menu
content = content.replace(
  `            className="os-start-menu"`,
  `            className={\`os-start-menu \${isMobile ? 'mobile-full' : ''}\`}`
);
content = content.replace(
  `            <nav className={\`os-start-nav \${navExpanded ? 'expanded' : ''}\`}>`,
  `            {isMobile && (
              <div className="mobile-tiles-grid">
                {START_APPS.map(a => (
                  <button key={a.label} onClick={(e) => { e.stopPropagation(); openApp(a.app, a.label); }} className="tile">
                    <OsIcon icon={a.icon} size={24} /> {a.label}
                  </button>
                ))}
              </div>
            )}
            {!isMobile && (
              <>
            <nav className={\`os-start-nav \${navExpanded ? 'expanded' : ''}\`}>`
);
content = content.replace(
  `            <div className="os-start-apps">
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
            </div>`,
  `            <div className="os-start-apps">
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
            )}`
);

// 4e. Update taskbar
content = content.replace(
  `      <footer
        className="os-taskbar"`,
  `      <footer
        className={\`os-taskbar \${isMobile ? 'mobile-nav' : ''}\`}`
);
content = content.replace(
  `        <button
          type="button"
          className={\`os-start-btn \${startOpen ? 'active' : ''}\`}`,
  `        {!isMobile && (
          <>
        <button
          type="button"
          className={\`os-start-btn \${startOpen ? 'active' : ''}\`}`
);
content = content.replace(
  `          <div className="os-clock">
            <div>{clock.time}</div>
            <div>{clock.date}</div>
          </div>
        </div>`,
  `          <div className="os-clock">
            <div>{clock.time}</div>
            <div>{clock.date}</div>
          </div>
        </div>
        </>
        )}
        {isMobile && (
          <div className="mobile-bottom-icons" style={{display: 'flex', width: '100%'}}>
            <button onClick={(e) => {e.stopPropagation(); setStartOpen(true)}}>🏠 Start</button>
            <button onClick={(e) => {e.stopPropagation(); /* open search */}}>🔍</button>
            <button onClick={(e) => {e.stopPropagation(); /* recent apps list */}}>📋 Apps</button>
            <button onClick={(e) => {e.stopPropagation(); toggleMobile()}}>📱/🖥️</button>
          </div>
        )}
        <button onClick={(e) => {e.stopPropagation(); toggleMobile()}} style={{marginLeft:'auto', display: isMobile ? 'none' : 'block'}}>📱 Mode</button>`
);

fs.writeFileSync(file, content);
console.log('done');
