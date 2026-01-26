import { Card, Stack, Text, Image } from "@mantine/core";
import React from "react";
import type { Lease } from "../interfaces";
import { useQuery } from "@tanstack/react-query";
import { getLease } from "../api";
import { useNavigate } from "@tanstack/react-router";

export default interface LeaseCardProps {
    lease_id : number
}
export function LeaseCard(props : LeaseCardProps) {

  const navigate = useNavigate();
  let {data, isError} = useQuery({
    queryKey: ['lease', {id: props.lease_id + 1}],
    queryFn: () => getLease(props.lease_id)
  });

  if (isError) return <Text>Cannot obtain lease</Text>
  if (!data) return <Text>Invalid Lease</Text>

  return (
    <Card shadow='sm' padding='lg' radius='md' withBorder component="a" onClick={() => {navigate({to: `/lease/${data.lease.id}`})}}>
        <Card.Section>
          <Image src={data.img_url[0]} h={130} w={300} fit='inherit' alt="Error loading image" />
        </Card.Section>
        <Card.Section>
          <Stack m={10} gap={0}>
            <Text fw={700}>{data.lease.name}</Text>
            <Text>Php. {data.lease.price}</Text>
          </Stack>
        </Card.Section>
    </Card>
  );
}
  