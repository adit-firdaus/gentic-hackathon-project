import type { ComponentType } from 'react'

export interface AppManifest {
  /** Unique identifier for the app */
  id: string
  /** Display name of the app */
  name: string
  /** Icon for the app (can be a react-icon component, image URL, etc.) */
  icon?: any
  /** 
   * Maximum number of instances that can be opened at the same time.
   * e.g., 1 for single-instance app, undefined for unlimited.
   */
  maxInstance?: number
  /** The main entry point component of the app */
  component: ComponentType<{ instanceId: string; data?: any }>
  /** Exposed functions that other apps can trigger */
  functions?: Record<string, (...args: any[]) => any>
}

export interface ProgramInstance {
  id: string
  appId: string
  title: string
  x: number
  y: number
  width?: number
  height?: number
  minimized: boolean
  maximized: boolean
  data?: any
}
