import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import type { ProgramInstance } from './types'
import { registry } from './registry'

// State untuk wallpaper desktop
export const wallpaperAtom = atomWithStorage<string>('os-wallpaper', 'default')

// State untuk instance program yang sedang berjalan
export const instancesAtom = atomWithStorage<ProgramInstance[]>('os-instances', [])

// State untuk program yang sedang aktif/fokus
export const activeInstanceIdAtom = atomWithStorage<string | null>('os-active-instance', null)

// Counter untuk generate instance ID unik dan posisi awal window
const instanceCounterAtom = atomWithStorage<number>('os-instance-counter', 0)

// API Action untuk OS
export const spawnProgramAtom = atom(
  null,
  (get, set, payload: { appId: string; title?: string; data?: any }) => {
    const { appId, title, data } = payload
    const manifest = registry.getApp(appId)
    if (!manifest) {
      console.error(`App with id ${appId} not found in registry`)
      return
    }

    const instances = get(instancesAtom)
    
    // Cek maxInstance
    if (manifest.maxInstance !== undefined) {
      const currentInstances = instances.filter((i) => i.appId === appId)
      if (currentInstances.length >= manifest.maxInstance) {
        // Jika sudah mencapai max, fokuskan ke instance pertama yang ditemukan
        const existing = currentInstances[0]
        if (existing) {
          set(activeInstanceIdAtom, existing.id)
          set(instancesAtom, instances.map(i => i.id === existing.id ? { ...i, minimized: false, data: data ?? i.data } : i))
        }
        return
      }
    }

    // Generate ID baru
    const counter = get(instanceCounterAtom) + 1
    set(instanceCounterAtom, counter)
    const instanceId = `${appId}-${counter}`

    // Buat instance baru
    const newInstance: ProgramInstance = {
      id: instanceId,
      appId,
      title: title ?? manifest.name,
      x: 80 + (counter % 5) * 28,
      y: 48 + (counter % 5) * 28,
      minimized: false,
      maximized: false,
      data,
    }

    set(instancesAtom, [...instances, newInstance])
    set(activeInstanceIdAtom, instanceId)
  }
)

export const closeProgramAtom = atom(
  null,
  (get, set, instanceId: string) => {
    const instances = get(instancesAtom)
    set(instancesAtom, instances.filter((i) => i.id !== instanceId))
    
    const activeId = get(activeInstanceIdAtom)
    if (activeId === instanceId) {
      set(activeInstanceIdAtom, null)
    }
  }
)

export const focusProgramAtom = atom(
  null,
  (get, set, instanceId: string) => {
    if (get(activeInstanceIdAtom) !== instanceId) {
      set(activeInstanceIdAtom, instanceId)
    }
    const instances = get(instancesAtom)
    const instance = instances.find(i => i.id === instanceId)
    if (instance && instance.minimized) {
      set(instancesAtom, instances.map((i) => (i.id === instanceId ? { ...i, minimized: false } : i)))
    }
  }
)

export const toggleMinimizeProgramAtom = atom(
  null,
  (get, set, instanceId: string) => {
    const instances = get(instancesAtom)
    const activeId = get(activeInstanceIdAtom)
    
    set(instancesAtom, instances.map((i) => {
      if (i.id === instanceId) {
        const willBeMinimized = !i.minimized
        if (willBeMinimized && activeId === instanceId) {
          set(activeInstanceIdAtom, null)
        }
        return { ...i, minimized: willBeMinimized }
      }
      return i
    }))
  }
)

export const toggleMaximizeProgramAtom = atom(
  null,
  (get, set, instanceId: string) => {
    const instances = get(instancesAtom)
    set(instancesAtom, instances.map((i) => (i.id === instanceId ? { ...i, maximized: !i.maximized } : i)))
    set(activeInstanceIdAtom, instanceId)
  }
)

export const updateProgramPositionAtom = atom(
  null,
  (get, set, payload: { id: string; x: number; y: number }) => {
    const instances = get(instancesAtom)
    set(instancesAtom, instances.map((i) => (i.id === payload.id ? { ...i, x: payload.x, y: payload.y } : i)))
  }
)

export const updateProgramSizeAtom = atom(
  null,
  (get, set, payload: { id: string; width: number; height: number }) => {
    const instances = get(instancesAtom)
    set(instancesAtom, instances.map((i) => (i.id === payload.id ? { ...i, width: payload.width, height: payload.height } : i)))
  }
)

export const ensureMobileMaximizedAtom = atom(null, (get, set, id?: string) => {
  set(instancesAtom, prev => prev.map(win => 
    id && win.id !== id ? win : { ...win, maximized: true, minimized: false }
  ))
})
