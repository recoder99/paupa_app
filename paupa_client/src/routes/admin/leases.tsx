import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Button, Container, Flex, Stack, Text, Image, Card} from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { useDisclosure } from '@mantine/hooks';
import AddLeaseModal from '../../components/AddLeaseModal';
import type { LeaseQuery } from '../../interfaces';
import { useState } from 'react';
import Leases from '../../components/Leases';

export const Route = createFileRoute('/admin/leases')({
  component: RouteComponent,
})

function RouteComponent() {
  const [modalOpened, { open, close }] = useDisclosure();
  const [leaseList, setLeaseList] = useState<LeaseQuery[]>();

  return (
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Button fullWidth onClick={open}>Add Lease</Button>
        <Stack>
          <AddLeaseModal isOpened={modalOpened} ModalCloseFn={close} refetch={() => {}}/>
          <Leases />
        </Stack>
      </AppShell.Main>

      <AppShell.Navbar>
        <UserCard/>
        <AdminNavbar activePage="Leases" />
      </AppShell.Navbar>
    </MainAppShell>
  );
}
