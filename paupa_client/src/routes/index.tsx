import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import type { UserInfo } from '../interfaces';
import MainAppShell from '../components/MainAppShell';
import { AppShell, Button, Card, Flex, Group, Stack, Title } from '@mantine/core';
import UserCard from '../components/UserCard';
import UserNavbar from '../components/UserNavbar';
import BalanceCard from '../components/BalanceCard';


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
          <Stack gap='lg' mx={30}>
            {/* <Title>Welcome</Title> */}
            <BalanceCard />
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