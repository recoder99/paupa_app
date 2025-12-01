import { Accordion, AccordionControl, AppShell, Button, Stack, Title } from '@mantine/core';
import { createFileRoute } from '@tanstack/react-router'
import AddLeaseModal from '../../components/AddLeaseModal';
import AdminNavbar from '../../components/AdminNavbar';
import Leases from '../../components/Leases';
import MainAppShell from '../../components/MainAppShell';
import UserCard from '../../components/UserCard';
import { Icon12Hours } from '@tabler/icons-react';

export const Route = createFileRoute('/admin/request')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
      <MainAppShell hasNavbar={true}>
        <AppShell.Main>
          <Title>Client Request</Title>
          <Stack mt='xl'>
            <Title order={2}>Pending Request</Title>
             <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples">
              <Accordion.Item key={0} value='test'>
                <Accordion.Control icon={<Icon12Hours />}>Rice Shower</Accordion.Control>
                <Accordion.Panel>
                  <Title order={5}>Lease being requested</Title>
                </Accordion.Panel>
              </Accordion.Item> 
             </Accordion>
          </Stack>
        </AppShell.Main>
  
        <AppShell.Navbar>
          <UserCard/>
          <AdminNavbar activePage="Request" />
        </AppShell.Navbar>
      </MainAppShell>
    );
}
