import UserCard from '../../components/UserCard.tsx';
import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, NavLink, Stack, Text} from '@mantine/core';


import {IconContract, IconHome, IconHome2, IconUser} from "@tabler/icons-react";

export const Route = createFileRoute('/admin/dashboard')({
  component: RouteComponent,
})

function RouteComponent() {

  
  return (
    <>
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        
      </AppShell.Main>

      <AppShell.Navbar>
        <UserCard/>
        <Stack gap="xs" px="md">
          <NavLink
            href="#required-for-focus"
            label="Home"
            leftSection={<IconHome2 size={16} stroke={1.5} />}
            active
          />
          <NavLink
            label="Leases"
            leftSection={< IconContract size={16} stroke={1.5}/>}
          />
          <NavLink
            label="Clients"
            leftSection={< IconUser size={16} stroke={1.5}/>}
          />
        </Stack>
      </AppShell.Navbar>
    </MainAppShell>
    </>
  );
}
  