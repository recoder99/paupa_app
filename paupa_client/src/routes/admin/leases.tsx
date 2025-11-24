import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Button, Container, Flex, Stack, Text} from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { useDisclosure } from '@mantine/hooks';
import AddLeaseModal from '../../components/AddLeaseModal';

export const Route = createFileRoute('/admin/leases')({
  component: RouteComponent,
})

function RouteComponent() {
  const [modalOpened, { open, close }] = useDisclosure();

  const fetchLeases = async () => {
    // const data = await fetch('http://localhost/server/get')
  }

  

  return (
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Button fullWidth onClick={open}>Add Lease</Button>
        <Stack>
          <AddLeaseModal isOpened={modalOpened} ModalCloseFn={close} />
          <Flex>
            <Container bg="cyan" m="lg">
              <Stack gap={0}>
                <Text>lorem ipsum</Text>
                <Text>Price</Text>
              </Stack>
            </Container>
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
