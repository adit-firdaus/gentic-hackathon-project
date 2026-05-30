import { FluentProvider, webLightTheme, Toolbar, ToolbarButton } from '@fluentui/react-components'

export function PicturesApp({ instanceId, data }: { instanceId: string; data?: { url?: string; fileName?: string } }) {
  return (
    <FluentProvider theme={webLightTheme} style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#222' }}>
      <Toolbar size="small" style={{ padding: '0px 4px', borderBottom: '1px solid #333', background: '#111' }}>
        <ToolbarButton appearance="subtle" style={{ color: 'white', minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>File</ToolbarButton>
        <ToolbarButton appearance="subtle" style={{ color: 'white', minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>View</ToolbarButton>
      </Toolbar>
      
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', overflow: 'hidden' }}>
        {data?.url ? (
          <img 
            src={data.url} 
            alt={data?.fileName || 'image'} 
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
          />
        ) : (
          <div style={{ color: '#888' }}>No image loaded</div>
        )}
      </div>
    </FluentProvider>
  )
}