import { useQueryClient } from "@tanstack/react-query";
import type { ImageMetadata, LeaseBalance, LeaseQuery, LeaseRequest, PaymentMethod, PaymentRequest, PaymentRequestItem, PresignResponse, RespondLeaseRequest, RespondPaymentRequest, User, UserInfo, UserInfoLimited, UserLease, UserLeaseRequest } from "./interfaces";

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

export async function getLease(id : Number) : Promise<LeaseQuery> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getlease?id=${id}`, {
        method: 'GET',
        credentials: 'include'
      });
      if (!data.ok) {
        throw new Error(`cannot obtain lease: ${data.status}`)
      }

      const json_data = data.json();
      return json_data;
}

export async function getLeaseList() : Promise<number[]> {
    // queryClient.invalidateQueries({queryKey: ['leaseList']});
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getleaselist`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) {
        throw new Error(`cannot obtain list of leases: ${data.status}`)
    }

    return await data.json();
}

export async function authenticate(creds : User) : Promise<void> {
    const submitValue = {
            "payload": {
                "username": creds.username,
                "password": creds.password
            },
            "csrf_token": "None"
    };

    const data = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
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

export async function getUserLeaseRequest() : Promise<UserLeaseRequest[]> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getleasereq`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) {
        throw new Error(`cannot obtain lease request list: ${data.status}`);
    }

    return await data.json();
}

export async function getUserInfoLimited(uuid : String) : Promise<UserInfoLimited> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getuserinfo/${uuid}`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) throw new Error(`cannot obtain user info: ${data.status}`);

    return await data.json();
}

export async function postResponseLeaseRequest(resp : RespondLeaseRequest) {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/respondleaserequest`, {
            method: 'POST',
            credentials: "include",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(resp),
    });

    if (!data.ok) throw new Error(`cannot post response for lease request: ${data.status}`);

    return;
}

export async function getBalance() : Promise<LeaseBalance[]> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getbalance`,{
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) throw new Error(`cannot obtain user balance: ${data.status}`);
    
    return await data.json();
}

export async function getPaymentMethod() : Promise<PaymentMethod[]> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getpaymentmethod`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) throw new Error(`cannot obtain payment methods: ${data.status}`);
    return await data.json();
}

export async function getUserLease() : Promise<UserLease[]> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getuserlease`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) {
        throw new Error(`cannot obtain user_leases: ${data.status}`);
    }

    return await data.json();
}

export async function requestUploadImage(metadata : ImageMetadata[]) : Promise<PresignResponse[]> {
    const data = await fetch(`${import.meta.env.VITE_API_URL}/requestimgupload`, {
         method: 'POST',
         credentials: 'include',
         headers: {
            'Content-Type': 'application/json'
         },
         body: JSON.stringify(metadata)
    });

    if (!data.ok) throw new Error(`cannot obtain upload url: ${data.status}`);

    return await data.json();
}

export async function postPayment(form : PaymentRequest) {

    console.log(form);
    const data = await fetch(`${import.meta.env.VITE_API_URL}/requestpayment`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
    });

    if (!data.ok) throw new Error("Cannot post payment request to database");

    return;
}

export async function getPaymentRequest() : Promise<PaymentRequestItem[]>
{
    const data = await fetch(`${import.meta.env.VITE_API_URL}/getpaymentrequest`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!data.ok) {
        throw new Error(`cannot obtain user_leases: ${data.status}`);
    }

    return await data.json();
}

export async function respondPaymentRequest(response : RespondPaymentRequest)
{
    const data = await fetch(`${import.meta.env.VITE_API_URL}/respondpayment`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(response),
    });

    if (!data.ok) {
        throw new Error(`cannot send payment response to server: ${data.status}`);
    }

    return;
}