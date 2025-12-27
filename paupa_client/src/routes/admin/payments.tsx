import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell'
import { Accordion, AppShell, Button, Stack, Tabs } from '@mantine/core'
import AddLeaseModal from '../../components/AddLeaseModal'
import Leases from '../../components/Leases'
import UserCard from '../../components/UserCard'
import AdminNavbar from '../../components/AdminNavbar'
import { IconCheck, IconExclamationCircle, IconX } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { getPaymentRequest } from '../../api'
import { PaymentRequestItem } from '../../components/PaymentRequestItem'

export const Route = createFileRoute('/admin/payments')({
  component: RouteComponent,
})

function RouteComponent() {

  const paymentRequest = useQuery({
    queryKey: ['paymentRequest'],
    queryFn: getPaymentRequest,
    initialData: []
  })

  const pendingRequest = paymentRequest.data.filter( (preq) => {
    if (preq.status == "Pending") return preq;
  }).map(
    (preq) => (
      <PaymentRequestItem pay_req={preq} />
    )
  );

  const verifiedRequest = paymentRequest.data.filter( (preq) => {
    if (preq.status == "Verified") return preq;
  }).map(
    (preq) => (
      <PaymentRequestItem pay_req={preq} />
    )
  );

  const rejectedRequest = paymentRequest.data.filter( (preq) => {
    if (preq.status == "Rejected") return preq;
  }).map(
    (preq) => (
      <PaymentRequestItem pay_req={preq} />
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
              <Tabs.Tab value='Verified' leftSection={<IconCheck size={14}/>}> 
                Verified
              </Tabs.Tab>
              <Tabs.Tab value='Rejected' leftSection={<IconX size={14}/>}> 
                Rejected
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value='Pending'>
              <Stack>
                <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples" mt='lg'>
                  {pendingRequest}
                </Accordion>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value='Verified'>
              <Stack>
                <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples" mt='lg'>
                  {verifiedRequest}
                </Accordion>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value='Rejected'>
              <Stack>
                <Accordion variant="separated" radius="lg" chevronIconSize={17} defaultValue="Apples" mt='lg'>
                  {rejectedRequest}
                </Accordion>
              </Stack>
            </Tabs.Panel>
          </Tabs>

        </AppShell.Main>
  
        <AppShell.Navbar>
          <UserCard/>
          <AdminNavbar activePage="Leases" />
        </AppShell.Navbar>
      </MainAppShell>
  )
}
