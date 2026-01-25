import { LeaseCard } from './LeaseCard';
import { Card, Text, Image, Stack, Flex } from "@mantine/core";
import { getLease, getLeaseList } from "../api";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export default function Leases() {
    const {data, isError} = useQuery({
      queryKey: ['leaseList'],
      gcTime: 10,
      queryFn: getLeaseList});
    if (isError) {
      return (
        <>
        <Text>Cannot obtain leases or lease is empty</Text>
        </>
      );
    }
    if (!data) return (<Text>No leases</Text>);

    const leaseCardList = data.map((lease, index) => (
      <LeaseCard lease_id={lease} key={index}/>
    ));
    return (
      <>
        <Flex justify='space-evenly' wrap='wrap' my={10} rowGap={20}>
            {leaseCardList}
        </Flex>
      </>
    );
}