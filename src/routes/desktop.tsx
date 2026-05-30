import { createFileRoute } from '@tanstack/react-router'
import { OsDesktop } from '#/components/os/Desktop'

export const Route = createFileRoute('/desktop')({
  component: DesktopRoute,
  head: () => ({
    meta: [{ title: 'Agentic OS Desktop' }],
  }),
})

function DesktopRoute() {
  return <OsDesktop />
}
