import { useState, useEffect, useRef } from 'react'
import { 
  FluentProvider, 
  webLightTheme, 
  Toolbar, 
  ToolbarButton, 
  Textarea,
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogContent,
  DialogActions,
  Button
} from '@fluentui/react-components'
import { trpc } from '#/lib/trpc'

export function NotepadApp({ instanceId, data }: { instanceId: string; data?: { url?: string; fileName?: string; path?: string } }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dialogMessage, setDialogMessage] = useState<{ title: string; message: string } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const writeFile = trpc.fs.writeFile.useMutation()

  useEffect(() => {
    if (data?.url) {
      setLoading(true)
      fetch(data.url)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to load file')
          return res.text()
        })
        .then((text) => setContent(text))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false))
    }
  }, [data?.url])

  const handleSave = () => {
    if (data?.path) {
      writeFile.mutate({ path: data.path, content }, {
        onSuccess: () => setDialogMessage({ title: 'Success', message: 'File saved successfully!' }),
        onError: (err) => setDialogMessage({ title: 'Error', message: `Failed to save: ${err.message}` })
      })
    } else {
      setDialogMessage({ title: 'Warning', message: 'No path provided to save to.' })
    }
  }

  return (
    <FluentProvider theme={webLightTheme} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div ref={containerRef} style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <Toolbar size="small" style={{ padding: '0px 4px', borderBottom: '1px solid #e5e5e5', background: '#f5f6f7', minHeight: '28px' }}>
          <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }} onClick={handleSave} disabled={!data?.path || writeFile.isPending}>Save</ToolbarButton>
        </Toolbar>
        
        {loading && <div style={{ padding: '16px' }}>Loading...</div>}
        {error && <div style={{ padding: '16px', color: 'red' }}>Error: {error}</div>}
        
        {!loading && !error && (
          <Textarea
            value={content}
            onChange={(e, d) => setContent(d.value)}
            resize="none"
            style={{ flex: 1, border: 'none', borderRadius: 0, height: '100%' }}
            textarea={{ style: { fontFamily: 'monospace', padding: '8px', fontSize: '13px', height: '100%' } }}
          />
        )}
      </div>

      <Dialog open={dialogMessage !== null} onOpenChange={(_, d) => !d.open && setDialogMessage(null)}>
        <DialogSurface mountNode={containerRef.current} backdrop={{ style: { position: 'absolute' } }} style={{ position: 'absolute' }}>
          <DialogBody>
            <DialogTitle>{dialogMessage?.title}</DialogTitle>
            <DialogContent>
              <div style={{ paddingTop: '8px' }}>
                {dialogMessage?.message}
              </div>
            </DialogContent>
            <DialogActions>
              <Button appearance="primary" onClick={() => setDialogMessage(null)}>OK</Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </FluentProvider>
  )
}