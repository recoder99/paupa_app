import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell'
import { AppShell, Button, Stack, Tabs } from '@mantine/core'
import AddLeaseModal from '../../components/AddLeaseModal'
import Leases from '../../components/Leases'
import UserCard from '../../components/UserCard'
import AdminNavbar from '../../components/AdminNavbar'
import { IconCheck, IconExclamationCircle, IconX } from '@tabler/icons-react'

export const Route = createFileRoute('/admin/payments')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
      <MainAppShell hasNavbar={true}>
        <AppShell.Main>
          <Tabs defaultValue='Pending'>
            <Tabs.List>
              <Tabs.Tab value='Pending' leftSection={<IconExclamationCircle size={14}/>}> 
                Pending
              </Tabs.Tab>
              <Tabs.Tab value='Accepted' leftSection={<IconCheck size={14}/>}> 
                Accepted
              </Tabs.Tab>
              <Tabs.Tab value='Rejected' leftSection={<IconX size={14}/>}> 
                Rejected
              </Tabs.Tab>
            </Tabs.List>
          </Tabs>

        </AppShell.Main>
  
        <AppShell.Navbar>
          <UserCard/>
          <AdminNavbar activePage="Leases" />
        </AppShell.Navbar>
      </MainAppShell>
  )
}
