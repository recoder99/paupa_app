import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Button, Container, Flex, Stack, Text, Image, Card} from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { useDisclosure } from '@mantine/hooks';
import AddLeaseModal from '../../components/AddLeaseModal';
import { useQuery } from '@tanstack/react-query';
import type { LeaseQuery } from '../../interfaces';
import { useState } from 'react';
import { da } from 'zod/v4/locales';

export const Route = createFileRoute('/admin/leases')({
  component: RouteComponent,
})

function Leases() {
    const {data, isError} = useQuery({
    queryKey: ['leaseList'], 
    queryFn: async () : Promise<LeaseQuery[]> => {
      const data = await fetch(`${import.meta.env.VITE_API_URL}/getleaselist`, {
        method: 'GET',
        credentials: 'include'
      });
      if (!data.ok) {
        throw new Error(`cannot obtain list of leases: ${data.status}`)
      }

      const json_data = data.json();
      return json_data;
    }});

    if (isError) {
      return (
        <>
        <Text>Cannot obtain leases or lease is empty</Text>
        </>
      );
    }
    if (!data) return (<Text>No leases</Text>);
    const leaseCardList = data.map((lease, index) => (
      <Card shadow='sm' padding='lg' radius='md' withBorder key={index}>
          <Card.Section>
            <Image
              src={lease.img_url[0]}
              key={index}
              h={130}
              w={300}
              fit='inherit'
              alt="Error loading image" 
            />
          </Card.Section>
          <Card.Section>
            <Stack m={10} gap={0}>
              <Text fw={700}>{lease.lease.name}</Text>
              <Text>Php. {lease.lease.price}</Text>
            </Stack>
          </Card.Section>
      </Card>
    ));
    return (
      <>
        {leaseCardList}
      </>
    );
}

function RouteComponent() {
  const [modalOpened, { open, close }] = useDisclosure();
  const [leaseList, setLeaseList] = useState<LeaseQuery[]>();

  return (
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Button fullWidth onClick={open}>Add Lease</Button>
        <Stack>
          <AddLeaseModal isOpened={modalOpened} ModalCloseFn={close} refetch={() => {}}/>
          <Flex justify='space-evenly' wrap='wrap' my={10} rowGap={20}>
            <Leases />
          </Flex>
        </Stack>
      </AppShell.Main>

      <AppShell.Navbar>
        <UserCard/>
        <AdminNavbar activePage="Leases" />
      </AppShell.Navbar>
    </MainAppShell>
  );
}
