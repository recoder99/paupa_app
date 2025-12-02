import { Accordion, Avatar, Button, Group, Stack, Text } from "@mantine/core";
import React from "react";
import { LeaseCard } from "./LeaseCard";
import { useQuery } from "@tanstack/react-query";
import { getUserInfoLimited, getUserLeaseRequest } from "../api";
import type { LeaseRequest, UserLeaseRequest } from "../interfaces";

export interface RequestItemProps {
    lease_req : UserLeaseRequest
}
export function RequestItem(props : RequestItemProps) {

    const userQuery = useQuery({
        queryKey: ['userInfoLimited', {id: props.lease_req.user_uuid}],
        queryFn: () => getUserInfoLimited(props.lease_req.user_uuid)
    });

    if (!userQuery.data) return <Text>Cannot obtain user info</Text>
  
    return (
        <Accordion.Item value='test' py={10}>
            <Accordion.Control icon={<Avatar size='lg' />}>
                {userQuery.data.first_name} {userQuery.data.last_name}
            </Accordion.Control>
            <Accordion.Panel>
                <Stack>
                <Text>Requested Lease:</Text>
                <LeaseCard lease_id={props.lease_req.leases_id} />
                <Text>Request Message:</Text>
                <Text>{props.lease_req.request_message}</Text>
                <Group>
                    <Button>Accept</Button>
                    <Button>Reject</Button>
                </Group>
                </Stack>
            </Accordion.Panel>
            
        </Accordion.Item>
    );
}
  