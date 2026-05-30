import type { AppManifest } from './types'

class AppRegistry {
  private apps = new Map<string, AppManifest>()

  register(manifest: AppManifest) {
    if (this.apps.has(manifest.id)) {
      console.warn(`App with id ${manifest.id} is already registered. Overwriting.`)
    }
    this.apps.set(manifest.id, manifest)
  }

  getApp(id: string): AppManifest | undefined {
    return this.apps.get(id)
  }

  getAllApps(): AppManifest[] {
    return Array.from(this.apps.values())
  }
}

export const registry = new AppRegistry()
