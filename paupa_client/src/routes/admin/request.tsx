import { RequestItem } from './../../components/RequestItem';
import { Accordion, AccordionControl, Text, AppShell, Button, Stack, Title, Avatar } from '@mantine/core';
import { createFileRoute } from '@tanstack/react-router'
import AddLeaseModal from '../../components/AddLeaseModal';
import AdminNavbar from '../../components/AdminNavbar';
import Leases from '../../components/Leases';
import MainAppShell from '../../components/MainAppShell';
import UserCard from '../../components/UserCard';
import { Icon12Hours } from '@tabler/icons-react';
import { LeaseCard } from '../../components/LeaseCard';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getLease, getUserInfoLimited, getUserLeaseRequest } from '../../api';
import { uuid } from 'zod';
import type { UserInfoLimited, UserLeaseRequest } from '../../interfaces';

export const Route = createFileRoute('/admin/request')({
  component: RouteComponent,
})


function RouteComponent() {
  let leaseRequestData = useQuery({
    queryKey: ['userLeaseRequest'],
    queryFn: getUserLeaseRequest
  });
  
  if (!leaseRequestData.data) return <Text>No leases</Text>

  const userMap = new Map<UserLeaseRequest, UserInfoLimited>();

  let pending_request = leaseRequestData.data.map(
    (leaseReq, index) => (
      <RequestItem lease_req={leaseReq} key={index}/>
    )
  )
  return (
      <MainAppShell hasNavbar={true}>
        <AppShell.Main>
          <Title>Client Request</Title>
          <Stack mt='xl'>
            <Title order={2}>Pending Request</Title>
             <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples">
               {pending_request}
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
