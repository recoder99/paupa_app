import UserCard from '../../components/UserCard.tsx';
import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell.tsx';
import { AppShell, Title, Text} from '@mantine/core';

import AdminNavbar from '../../components/AdminNavbar.tsx';

export const Route = createFileRoute('/admin/dashboard')({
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
  