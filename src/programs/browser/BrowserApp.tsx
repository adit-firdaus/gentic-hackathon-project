import { useState } from 'react'
import type { FormEvent } from 'react'
import { FluentProvider, webLightTheme, Input, Button } from '@fluentui/react-components'
import { ArrowLeftRegular, ArrowRightRegular, ArrowClockwiseRegular } from '@fluentui/react-icons'
import { trpc } from '#/lib/trpc'

const btnStyle = { minWidth: '28px', padding: '0', height: '28px' }

const formatUrl = (url: string) => {
  let finalUrl = url
  if (!finalUrl.startsWith('/') && !/^https?:\/\//i.test(finalUrl)) {
    finalUrl = 'https://' + finalUrl
  }
  if (finalUrl.includes('docs.google.com') && finalUrl.includes('/edit')) {
    finalUrl = finalUrl.split('/edit')[0] + '/preview'
  }
  if (finalUrl.includes('youtube.com/watch?v=')) {
    finalUrl = finalUrl.replace('watch?v=', 'embed/')
  }
  return finalUrl
}

export function BrowserApp({ instanceId, data: initialData }: { instanceId: string; data?: { url?: string } }) {
  const initialUrl = initialData?.url ? formatUrl(initialData.url) : 'https://www.agenticos.dev/'
  const [urlInput, setUrlInput] = useState(initialUrl)
  const [currentUrl, setCurrentUrl] = useState(initialUrl)

  const isLocal = currentUrl.startsWith('/')
  
  // Sites that should bypass proxy and be loaded directly via src (must be iframeable, e.g., preview/embed URLs)
  const isBypassingProxy = isLocal || currentUrl.includes('docs.google.com') || currentUrl.includes('youtube.com/embed')

  const { data, isLoading, error, refetch } = trpc.browser.fetch.useQuery({ url: isLocal ? 'https://dummy.com' : currentUrl }, {
    retry: false,
    refetchOnWindowFocus: false,
    enabled: !isBypassingProxy,
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const finalUrl = formatUrl(urlInput)
    
    setCurrentUrl(finalUrl)
    setUrlInput(finalUrl)
  }

  const handleRefresh = () => {
    if (!isBypassingProxy) {
      refetch()
    } else {
      // For iframe src, we can't easily refresh without changing key, but we can just reset url
      setCurrentUrl(currentUrl + '#')
      setTimeout(() => setCurrentUrl(currentUrl.replace('#', '')), 10)
    }
  }

  return (
    <FluentProvider theme={webLightTheme} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', padding: '4px 8px', borderBottom: '1px solid #e5e5e5', background: '#f5f6f7', gap: '4px', alignItems: 'center' }}>
        <Button appearance="subtle" icon={<ArrowLeftRegular />} aria-label="Back" style={btnStyle} />
        <Button appearance="subtle" icon={<ArrowRightRegular />} aria-label="Forward" style={btnStyle} />
        <Button appearance="subtle" icon={<ArrowClockwiseRegular />} aria-label="Refresh" style={btnStyle} onClick={handleRefresh} />
        <form onSubmit={handleSubmit} style={{ flex: 1, display: 'flex' }}>
          <Input 
            value={urlInput}
            onChange={(e, data) => setUrlInput(data.value)}
            appearance="outline"
            style={{ flex: 1, minWidth: '150px' }}
          />
        </form>
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          background: '#fff',
          position: 'relative',
        }}
      >
        {!isBypassingProxy && isLoading && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.8)' }}>
            Loading...
          </div>
        )}
        {!isBypassingProxy && error && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: '#fff', color: 'red', padding: '20px', textAlign: 'center' }}>
            Failed to load page: {error.message}
          </div>
        )}
        <iframe 
          src={isBypassingProxy ? currentUrl : undefined}
          srcDoc={!isBypassingProxy ? (data?.html || '') : undefined} 
          style={{ width: '100%', height: '100%', border: 'none' }} 
          title="Browser App"
          sandbox={isLocal ? undefined : "allow-same-origin allow-scripts allow-popups allow-forms allow-presentation allow-downloads"}
        />
      </div>
    </FluentProvider>
  )
}
