import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Title } from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { useQuery } from '@tanstack/react-query';
import type { LeaseQuery } from '../../interfaces';

export const Route = createFileRoute('/admin/')({
  component: RouteComponent,
})

function RouteComponent() {
  
  return (
    <>
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Title>Admin</Title>        
      </AppShell.Main>

      <AppShell.Navbar>
        <UserCard/>
        <AdminNavbar activePage="Home" />
      </AppShell.Navbar>
    </MainAppShell>
    </>
  );
}
