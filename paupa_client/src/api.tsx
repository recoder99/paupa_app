import type { LeaseQuery, UserInfo } from "./interfaces";

export async function extractUserInfo() : Promise<UserInfo>{
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getuserinfo`, {
        method: 'GET',
        credentials: "include"
    });

    if (!data.ok)
    {
        throw new Error(`cannot obtain user info: ${data.status}`)
    }

    return await data.json();
}

export async function getLease() : Promise<LeaseQuery[]> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getleaselist`, {
        method: 'GET',
        credentials: 'include'
      });
      if (!data.ok) {
        throw new Error(`cannot obtain list of leases: ${data.status}`)
      }

      const json_data = data.json();
      return json_data;
}

export async function logoutSession() : Promise<void> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/logout`,{
        method: 'POST',
        credentials: 'include'
    });

    if (!data.ok) {
        throw new Error(`cannot logout session: ${data.status}`);
    }

    return;
}