import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/leases')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/admin/leases"!</div>
}
