import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Stack, Title } from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import UserNavbar from '../../components/UserNavbar';
import Leases from '../../components/Leases';

export const Route = createFileRoute('/lease/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Stack mx={20}>
          <Title >Available Leases</Title>
          <Leases />       
        </Stack>
      </AppShell.Main>
      
      <AppShell.Navbar>
        <UserCard/>
        <UserNavbar activePage="Leases"/>
      </AppShell.Navbar>
    </MainAppShell>
    </>
  );
}
