import {
    Avatar,
    Group,
    Stack,
    Text,
    useComputedColorScheme
} from "@mantine/core"

import { useQuery } from '@tanstack/react-query'
import type { UserInfo } from "../interfaces";

async function extractUserInfo() : Promise<UserInfo>{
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

export default function UserCard() {

    const computedColorScheme = useComputedColorScheme();
    
    const userInfo = useQuery({ queryKey: ['userInfo'], queryFn: extractUserInfo});

    if (userInfo.isError) {
        console.log("can't obtain user info");
        return (
            <>
            <Group justify="s" p="md" bg="gray" m="lg" bdrs="md">
                <Avatar radius="xl" size="lg" color="white" />
                <Stack gap="xs">
                    <Text>N/A</Text>
                    <Text size="xs">N/A</Text>
                </Stack>
            </Group>
            </>
        );
    }
    
    return (
        <>
        <Group justify="s" p="md" bg="gray" m="lg" bdrs="md">
            <Avatar radius="xl" size="lg" color="white" />
            <Stack gap="xs">
                <Text>{userInfo.data?.personal_info.first_name} {userInfo.data?.personal_info.last_name}</Text>
                <Text size="xs">{userInfo.data?.role}</Text>
            </Stack>
        </Group>
        </>
    );
}