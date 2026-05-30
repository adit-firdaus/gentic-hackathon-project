import { useRef, useState } from 'react'
import { OsIcon } from '#/components/os/icons'
import { FaFolder, FaFile, FaFileImage, FaFileVideo, FaFileAudio, FaFilePdf, FaFileCode, FaFileAlt, FaFileArchive } from 'react-icons/fa'
import { MdArrowUpward } from 'react-icons/md'
import '#/components/os/os.css'
import { 
  FluentProvider, 
  webLightTheme, 
  Body1, 
  Button,
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogContent,
  DialogActions,
  Input
} from '@fluentui/react-components'
import { trpc } from '#/lib/trpc'
import { useSetAtom } from 'jotai'
import { spawnProgramAtom } from '#/os/desktopState'

const btnStyle = { minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }

const getFileType = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase() || ''
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'image'
  if (['mp4', 'webm', 'ogg'].includes(ext)) return 'video'
  if (['mp3', 'wav', 'aac'].includes(ext)) return 'audio'
  if (['pdf'].includes(ext)) return 'pdf'
  if (['zip', 'tar', 'gz', 'rar', '7z'].includes(ext)) return 'archive'
  if (['txt', 'md', 'json', 'js', 'ts', 'jsx', 'tsx', 'css', 'html', 'csv'].includes(ext)) return 'text'
  return 'unknown'
}

const getFileIconAndColor = (file: { name: string, type: string }) => {
  if (file.type === 'directory') return { icon: FaFolder, color: '#f6d274' }
  
  const fileType = getFileType(file.name)
  switch (fileType) {
    case 'image': return { icon: FaFileImage, color: '#4CAF50' }
    case 'video': return { icon: FaFileVideo, color: '#F44336' }
    case 'audio': return { icon: FaFileAudio, color: '#9C27B0' }
    case 'pdf': return { icon: FaFilePdf, color: '#E53935' }
    case 'archive': return { icon: FaFileArchive, color: '#FF9800' }
    case 'text': 
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (['js', 'ts', 'jsx', 'tsx', 'json', 'html', 'css'].includes(ext || '')) {
        return { icon: FaFileCode, color: '#2196F3' }
      }
      return { icon: FaFileAlt, color: '#607D8B' }
    default: return { icon: FaFile, color: '#9E9E9E' }
  }
}

type DialogState = 
  | { type: 'NONE' }
  | { type: 'CREATE_FILE' }
  | { type: 'CREATE_DIR' }
  | { type: 'RENAME', oldName: string }
  | { type: 'DELETE', name: string }
  | { type: 'ALERT', message: string }

export function ExplorerApp() {
  const [currentPath, setCurrentPath] = useState('/')
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  
  const [dialogState, setDialogState] = useState<DialogState>({ type: 'NONE' })
  const [dialogInput, setDialogInput] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const trpcContext = trpc.useUtils()
  const { data, isLoading, error } = trpc.fs.list.useQuery({ path: currentPath })
  const spawnProgram = useSetAtom(spawnProgramAtom)

  const createDir = trpc.fs.createDir.useMutation({ onSuccess: () => trpcContext.fs.list.invalidate() })
  const createFile = trpc.fs.createFile.useMutation({ onSuccess: () => trpcContext.fs.list.invalidate() })
  const uploadFile = trpc.fs.uploadFile.useMutation({ onSuccess: () => trpcContext.fs.list.invalidate() })
  const renameFile = trpc.fs.rename.useMutation({ onSuccess: () => { trpcContext.fs.list.invalidate(); setSelectedFile(null); } })
  const deleteFile = trpc.fs.delete.useMutation({ onSuccess: () => { trpcContext.fs.list.invalidate(); setSelectedFile(null); } })

  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  const handleDoubleClick = (file: { name: string, type: string }) => {
    if (file.type === 'directory') {
      setCurrentPath((prev) => {
        const newPath = prev === '/' ? `/${file.name}` : `${prev}/${file.name}`
        return newPath
      })
      setSelectedFile(null)
    } else {
      const url = encodeURI(`/session${currentPath === '/' ? '' : currentPath}/${file.name}`)
      const fileType = getFileType(file.name)
      
      if (fileType === 'image') {
        spawnProgram({ appId: 'pictures', title: file.name, data: { url, fileName: file.name } })
      } else if (fileType === 'text' || fileType === 'unknown') {
        // Fallback unknown to notepad for now, or we could add a download prompt
        // Let's pass the relative path as well so Notepad can save it later
        const relPath = currentPath === '/' ? `/${file.name}` : `${currentPath}/${file.name}`
        spawnProgram({ appId: 'notepad', title: file.name, data: { url, fileName: file.name, path: relPath } })
      } else if (fileType === 'video' || fileType === 'audio') {
        spawnProgram({ appId: 'media', title: file.name, data: { url, fileName: file.name, type: fileType } })
      } else if (fileType === 'pdf') {
        spawnProgram({ appId: 'browser', title: file.name, data: { url } })
      } else {
        // Unknown or generic download
        window.open(url, '_blank')
      }
    }
  }

  const handleUp = () => {
    setCurrentPath((prev) => {
      if (prev === '/') return '/'
      const parts = prev.split('/').filter(Boolean)
      parts.pop()
      return '/' + parts.join('/')
    })
    setSelectedFile(null)
  }

  const handleCreateFile = () => {
    setDialogInput('')
    setDialogState({ type: 'CREATE_FILE' })
  }

  const handleCreateDir = () => {
    setDialogInput('')
    setDialogState({ type: 'CREATE_DIR' })
  }

  const handleRename = () => {
    if (!selectedFile) return
    setDialogInput(selectedFile)
    setDialogState({ type: 'RENAME', oldName: selectedFile })
  }

  const handleDelete = () => {
    if (!selectedFile) return
    setDialogState({ type: 'DELETE', name: selectedFile })
  }

  const handleDownload = () => {
    if (!selectedFile) return
    const file = data?.files.find(f => f.name === selectedFile)
    if (file?.type === 'directory') {
      setDialogState({ type: 'ALERT', message: 'Cannot download directories.' })
      return
    }
    const url = encodeURI(`/session${currentPath === '/' ? '' : currentPath}/${selectedFile}`)
    const a = document.createElement('a')
    a.href = url
    a.download = selectedFile
    a.click()
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        if (result) {
          uploadFile.mutate({
            path: currentPath,
            name: file.webkitRelativePath || file.name,
            contentBase64: result
          })
        }
      }
      reader.readAsDataURL(file)
    })
    
    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (folderInputRef.current) {
      folderInputRef.current.value = ''
    }
  }

  const formatSize = (size: number) => {
    if (size === 0) return ''
    if (size < 1024) return `${size} B`
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
    return `${(size / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleDialogConfirm = () => {
    if (dialogState.type === 'CREATE_FILE' && dialogInput) {
      createFile.mutate({ path: currentPath, name: dialogInput })
    } else if (dialogState.type === 'CREATE_DIR' && dialogInput) {
      createDir.mutate({ path: currentPath, name: dialogInput })
    } else if (dialogState.type === 'RENAME' && dialogInput && dialogInput !== dialogState.oldName) {
      renameFile.mutate({ path: currentPath, oldName: dialogState.oldName, newName: dialogInput })
    } else if (dialogState.type === 'DELETE') {
      deleteFile.mutate({ path: currentPath, name: dialogState.name })
    }
    setDialogState({ type: 'NONE' })
  }

  return (
    <FluentProvider theme={webLightTheme} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div ref={containerRef} style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <input type="file" multiple ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
      <input type="file" multiple {...{ webkitdirectory: "", directory: "" } as any} ref={folderInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
      <div style={{ display: 'flex', gap: '4px', padding: '4px 8px', background: '#f5f6f7', borderBottom: '1px solid #e5e5e5' }}>
        <Button appearance="subtle" style={btnStyle} onClick={handleCreateFile}>New File</Button>
        <Button appearance="subtle" style={btnStyle} onClick={handleCreateDir}>New Folder</Button>
        <Button appearance="subtle" style={btnStyle} onClick={() => fileInputRef.current?.click()} disabled={uploadFile.isPending}>Upload File</Button>
        <Button appearance="subtle" style={btnStyle} onClick={() => folderInputRef.current?.click()} disabled={uploadFile.isPending}>Upload Folder</Button>
        <Button appearance="subtle" style={btnStyle} onClick={handleDownload} disabled={!selectedFile}>Download</Button>
        <Button appearance="subtle" style={btnStyle} onClick={handleRename} disabled={!selectedFile}>Rename</Button>
        <Button appearance="subtle" style={btnStyle} onClick={handleDelete} disabled={!selectedFile}>Delete</Button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', padding: '4px 8px', borderBottom: '1px solid #e5e5e5', background: '#fff', gap: '8px' }}>
        <Button appearance="subtle" icon={<MdArrowUpward />} onClick={handleUp} disabled={currentPath === '/'} style={btnStyle} />
        <div style={{ flex: 1, border: '1px solid #ccc', padding: '2px 8px', fontSize: '12px', background: '#fff' }}>
          {currentPath}
        </div>
      </div>
      <div className="os-explorer" onClick={() => setSelectedFile(null)}>
        <aside className="os-explorer-sidebar">
          <div className="os-explorer-item active" onClick={(e) => { e.stopPropagation(); setCurrentPath('/'); setSelectedFile(null); }}>
            <OsIcon icon={FaFolder} size={16} /> <Body1>Session</Body1>
          </div>
        </aside>
        <main className="os-explorer-main">
          {isLoading && <div style={{ padding: '16px' }}>Loading...</div>}
          {error && <div style={{ padding: '16px', color: 'red' }}>Error: {error.message}</div>}
          {!isLoading && !error && (
            <div className="os-explorer-list">
              {data?.files.map((file) => {
                const { icon: FileIcon, color } = getFileIconAndColor(file)
                return (
                <div 
                  key={file.name} 
                  className={`os-explorer-list-item ${selectedFile === file.name ? 'selected' : ''}`}
                  onClick={(e) => { e.stopPropagation(); setSelectedFile(file.name); }}
                  onDoubleClick={(e) => { e.stopPropagation(); handleDoubleClick(file); }}
                  title={file.type === 'file' ? `Size: ${formatSize(file.size)}` : 'Folder'}
                  style={{
                    background: selectedFile === file.name ? '#cce8ff' : 'transparent',
                    border: selectedFile === file.name ? '1px solid #99d1ff' : '1px solid transparent',
                  }}
                >
                  <div style={{ color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <OsIcon 
                      icon={FileIcon} 
                      size={24} 
                      className="os-explorer-tile-icon" 
                    />
                  </div>
                  <Body1 style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</Body1>
                  {file.type === 'file' && (
                    <div style={{ color: '#666', fontSize: '11px', whiteSpace: 'nowrap' }}>
                      {formatSize(file.size)}
                    </div>
                  )}
                </div>
              )})}
              {data?.files.length === 0 && <div style={{ padding: '16px', color: '#666' }}>This folder is empty.</div>}
            </div>
          )}
        </main>
      </div>
      </div>

      <Dialog open={dialogState.type !== 'NONE'} onOpenChange={(_, data) => !data.open && setDialogState({ type: 'NONE' })}>
        <DialogSurface mountNode={containerRef.current} backdrop={{ style: { position: 'absolute' } }} style={{ position: 'absolute' }}>
          <DialogBody>
            <DialogTitle>
              {dialogState.type === 'CREATE_FILE' && 'Create File'}
              {dialogState.type === 'CREATE_DIR' && 'Create Folder'}
              {dialogState.type === 'RENAME' && 'Rename'}
              {dialogState.type === 'DELETE' && 'Confirm Delete'}
              {dialogState.type === 'ALERT' && 'Alert'}
            </DialogTitle>
            <DialogContent>
              {(dialogState.type === 'CREATE_FILE' || dialogState.type === 'CREATE_DIR' || dialogState.type === 'RENAME') && (
                <div style={{ paddingTop: '8px' }}>
                  <Input 
                    value={dialogInput} 
                    onChange={(e, d) => setDialogInput(d.value)} 
                    placeholder={dialogState.type === 'CREATE_FILE' ? 'Enter file name (e.g. document.txt)' : dialogState.type === 'CREATE_DIR' ? 'Enter folder name' : 'Enter new name'}
                    style={{ width: '100%' }}
                    autoFocus
                  />
                </div>
              )}
              {dialogState.type === 'DELETE' && (
                <div style={{ paddingTop: '8px' }}>
                  Are you sure you want to delete "{dialogState.name}"?
                </div>
              )}
              {dialogState.type === 'ALERT' && (
                <div style={{ paddingTop: '8px' }}>
                  {dialogState.message}
                </div>
              )}
            </DialogContent>
            <DialogActions>
              {dialogState.type !== 'ALERT' && (
                <Button appearance="secondary" onClick={() => setDialogState({ type: 'NONE' })}>Cancel</Button>
              )}
              <Button appearance="primary" onClick={dialogState.type === 'ALERT' ? () => setDialogState({ type: 'NONE' }) : handleDialogConfirm}>
                {dialogState.type === 'ALERT' ? 'OK' : 'Confirm'}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </FluentProvider>
  )
}
