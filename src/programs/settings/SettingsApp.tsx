import { useAtom } from 'jotai'
import { wallpaperAtom } from '#/os/desktopState'
import { FluentProvider, webLightTheme, Title1, Title3, Body1, Card } from '@fluentui/react-components'

const PREDEFINED_WALLPAPERS = [
  { id: 'default', name: 'Default Blue', bg: '#0067b8' },
  { id: 'mountain', name: 'Mountain Lake', bg: 'url(https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2000) center/cover no-repeat' },
  { id: 'city', name: 'Neon City', bg: 'url(https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=2000) center/cover no-repeat' },
  { id: 'abstract', name: 'Abstract Liquid', bg: 'url(https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000) center/cover no-repeat' },
  { id: 'space', name: 'Deep Space', bg: 'url(https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=2000) center/cover no-repeat' },
]

export function SettingsApp() {
  const [wallpaper, setWallpaper] = useAtom(wallpaperAtom)

  return (
    <FluentProvider theme={webLightTheme} style={{ height: '100%', overflow: 'auto' }}>
      <div style={{ padding: 24, maxWidth: '800px', margin: '0 auto' }}>
        <Title1>Settings</Title1>
        
        <div style={{ marginTop: 32 }}>
          <Title3>Personalization</Title3>
          <Body1 style={{ display: 'block', marginBottom: 16, color: '#5c5c5c' }}>Choose your desktop background</Body1>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 16 }}>
            {PREDEFINED_WALLPAPERS.map((wp) => (
              <Card
                key={wp.id}
                onClick={() => setWallpaper(wp.bg)}
                style={{
                  padding: 8,
                  cursor: 'pointer',
                  borderColor: wallpaper === wp.bg ? 'var(--colorBrandStroke1)' : undefined,
                  boxShadow: wallpaper === wp.bg ? '0 0 0 1px var(--colorBrandStroke1)' : undefined,
                }}
              >
                <div style={{ width: '100%', aspectRatio: '16/9', background: wp.bg, borderRadius: 4, border: '1px solid #ccc' }} />
                <Body1 style={{ textAlign: 'center', marginTop: 8 }}>{wp.name}</Body1>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </FluentProvider>
  )
}
