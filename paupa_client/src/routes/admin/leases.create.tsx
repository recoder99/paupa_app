import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/leases/create')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/admin/leases/create"!</div>
}
