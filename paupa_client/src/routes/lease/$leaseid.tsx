
import { createFileRoute, useParams } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Stack, Title, Image, Text, Container, Box, Group, Button, Flex } from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { Carousel } from '@mantine/carousel';
import LeasePage from '../../components/LeasePage';
import { number } from 'zod';
import UserNavbar from '../../components/UserNavbar';

export const Route = createFileRoute('/lease/$leaseid')({
  component: RouteComponent,
})

function RouteComponent() {
  const {leaseid} = useParams({strict: false});
  
  return (
    <>
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <LeasePage leaseId={Number(leaseid)}/>
      </AppShell.Main>

      <AppShell.Navbar>
        <UserCard/>
        <UserNavbar activePage="Leases" />
      </AppShell.Navbar>
    </MainAppShell>
    </>
  );
  
}
