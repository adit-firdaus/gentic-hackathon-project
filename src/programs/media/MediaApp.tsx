import { FluentProvider, webDarkTheme, Toolbar, ToolbarButton } from '@fluentui/react-components'

export function MediaApp({ instanceId, data }: { instanceId: string; data?: { url?: string; fileName?: string; type?: 'video' | 'audio' } }) {
  return (
    <FluentProvider theme={webDarkTheme} style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#000' }}>
      <Toolbar size="small" style={{ padding: '0px 4px', borderBottom: '1px solid #333', background: '#111' }}>
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>File</ToolbarButton>
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>Playback</ToolbarButton>
      </Toolbar>
      
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', overflow: 'hidden' }}>
        {data?.url ? (
          data.type === 'video' ? (
            <video 
              src={data.url} 
              controls 
              autoPlay 
              style={{ maxWidth: '100%', maxHeight: '100%' }} 
            />
          ) : (
            <audio 
              src={data.url} 
              controls 
              autoPlay 
              style={{ width: '100%', maxWidth: '400px' }} 
            />
          )
        ) : (
          <div style={{ color: '#888' }}>No media loaded</div>
        )}
      </div>
    </FluentProvider>
  )
}