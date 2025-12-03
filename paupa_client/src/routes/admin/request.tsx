import { RequestItem } from './../../components/RequestItem';
import { Accordion, AccordionControl, Text, AppShell, Button, Stack, Title, Avatar, Tabs } from '@mantine/core';
import { createFileRoute } from '@tanstack/react-router'
import AddLeaseModal from '../../components/AddLeaseModal';
import AdminNavbar from '../../components/AdminNavbar';
import Leases from '../../components/Leases';
import MainAppShell from '../../components/MainAppShell';
import UserCard from '../../components/UserCard';
import { Icon12Hours, IconCheck, IconCross, IconExclamationCircle, IconPencilCheck, IconPencilDiscount, IconQuestionMark, IconX } from '@tabler/icons-react';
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
  
  if (!leaseRequestData.data) return (
    <Text>No leases currently pending</Text>
  )

  const userMap = new Map<UserLeaseRequest, UserInfoLimited>();

  let pending_request = leaseRequestData.data.filter( (leasereq) => {
    if (leasereq.status_id == 1) return leasereq;
  }).map(
    (leaseReq, index) => (
      <RequestItem lease_req={leaseReq} key={index}/>
    )
  );

  let accepted_request = leaseRequestData.data.filter( (leasereq) => {
    if (leasereq.status_id == 2) return leasereq;
  }).map(
    (leaseReq, index) => (
      <RequestItem lease_req={leaseReq} key={index}/>
    )
  );

  let rejected_request = leaseRequestData.data.filter( (leasereq) => {
    if (leasereq.status_id == 2) return leasereq;
  }).map(
    (leaseReq, index) => (
      <RequestItem lease_req={leaseReq} key={index}/>
    )
  );


  return (
      <MainAppShell hasNavbar={true}>
        <AppShell.Main>
          <Tabs defaultValue='Pending'>
            <Tabs.List>
              <Tabs.Tab value='Pending' leftSection={<IconExclamationCircle size={14}/>}> 
                Pending
              </Tabs.Tab>
              <Tabs.Tab value='Accepted' leftSection={<IconCheck size={14}/>}> 
                Accepted
              </Tabs.Tab>
              <Tabs.Tab value='Rejected' leftSection={<IconX size={14}/>}> 
                Rejected
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value='Pending'>
              <Stack>
                <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples" mt='lg'>
                  {pending_request}
                </Accordion>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value='Accepted'>
              <Stack>
                <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples" mt='lg'>
                  {accepted_request}
                </Accordion>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value='Rejected'>
              <Stack>
                <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples" mt='lg'>
                  {rejected_request}
                </Accordion>
              </Stack>
            </Tabs.Panel>
          </Tabs>
        </AppShell.Main>
  
        <AppShell.Navbar>
          <UserCard/>
          <AdminNavbar activePage="Request" />
        </AppShell.Navbar>
      </MainAppShell>
    );
}
