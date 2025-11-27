import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import type { UserInfo } from '../interfaces';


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

    // throw redirect({
    //   to: '/admin'
    // })
  },
  component: About,
})

function About() {
  return (
    <></>
  );
}