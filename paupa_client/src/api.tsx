import { da } from "zod/v4/locales";
import type { LeaseQuery, User, UserInfo } from "./interfaces";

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

export async function authenticate(creds : User) : Promise<void> {
    const submitValue = {
            "payload": {
                "username": creds.username,
                "password": creds.password
            },
            "csrf_token": "None"
    };

    const data = await fetch('http://localhost/server/login', {
            method: 'POST',
            credentials: "include",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(submitValue),
    });

    if (!data.ok) throw new Error(`Authentication failed: ${data.status}`);

    return;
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