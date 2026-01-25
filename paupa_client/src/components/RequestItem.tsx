import { Accordion, Avatar, Button, Group, Stack, Text } from "@mantine/core";
import React from "react";
import { LeaseCard } from "./LeaseCard";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserInfoLimited, getUserLeaseRequest, postResponseLeaseRequest } from "../api";
import type { LeaseRequest, RespondLeaseRequest, UserLeaseRequest } from "../interfaces";

export interface RequestItemProps {
    lease_req : UserLeaseRequest
}
export function RequestItem(props : RequestItemProps) {

    const queryClient = useQueryClient();

    const userQuery = useQuery({
        queryKey: ['userInfoLimited', {id: props.lease_req.user_uuid}],
        queryFn: () => getUserInfoLimited(props.lease_req.user_uuid),
    });

    const leaseRespond = useMutation({
        mutationFn: postResponseLeaseRequest,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['userLeaseRequest']});
        }
    })

    if (!userQuery.data) return <Text>Cannot obtain user info</Text>

    const handleResponse = (accept : boolean) => {
        let response : RespondLeaseRequest = {
            user_lease_request_id: props.lease_req.id,
            is_accept: accept
        }

        leaseRespond.mutate(response);
    }
  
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
                    <Button onClick={() => handleResponse(true)}>Accept</Button>
                    <Button onClick={() => handleResponse(false)}>Reject</Button>
                </Group>
                </Stack>
            </Accordion.Panel>
            
        </Accordion.Item>
    );
}
  