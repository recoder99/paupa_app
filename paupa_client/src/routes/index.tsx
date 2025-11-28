import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import type { UserInfo } from '../interfaces';
import MainAppShell from '../components/MainAppShell';
import { AppShell, Button, Card, Flex, Group, Stack, Title } from '@mantine/core';
import UserCard from '../components/UserCard';
import UserNavbar from '../components/UserNavbar';


async function isAuthenticated() : Promise<boolean> {
    let data = await fetch(`${import.meta.env.VITE_API_URL}/getuserinfo`, {
        method: 'GET',
        credentials: "include"
    });

    if (!data.ok) return await false;
    return await true;
}

export const Route = createFileRoute('/')({
  beforeLoad: async ({location}) => {
    const auth = await isAuthenticated();
    console.log("test line 21")
    console.log(auth);
    if (!auth) {
      console.log("test line 23");
      throw redirect({
        to: '/auth',
        search: {
          redirect: location.href
        }
      })
    }
  },
  component: About,
})

function About() {
    return (
      <>
      <MainAppShell hasNavbar={true}>
        <AppShell.Main>
          <Stack gap='lg'>
            {/* <Title>Welcome</Title> */}
            <Card withBorder>
              <Flex wrap='wrap' direction='row' justify='space-between'>
                <Stack>
                  <Title order={4}>Your balance:</Title>
                  <Title order={2}>Php. 43, 242</Title>
                </Stack>
                <Group>
                  <Button>Pay now</Button>
                </Group>
              </Flex>
            </Card>
            <Stack>
              <Title order={4}>Recent Transactions</Title>

            </Stack>
          </Stack>
        </AppShell.Main>
  
        <AppShell.Navbar>
          <UserCard/>
          <UserNavbar activePage="Home" />
        </AppShell.Navbar>
      </MainAppShell>
      </>
    );
}