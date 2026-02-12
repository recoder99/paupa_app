import { LeaseCard } from './LeaseCard';
import { Card, Text, Image, Stack, Flex, Center } from "@mantine/core";
import { getLease, getLeaseList } from "../api";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export default function Leases() {
    const {data} = useQuery({
      queryKey: ['leaseList'],
      initialData: [],
      queryFn: getLeaseList});

    const leaseCardList = data.map((lease, index) => (
      <LeaseCard lease_id={lease} key={index}/>
    ));
    
    return (
      <>
      <Flex justify='flex-start' align='center' wrap='wrap' my={10} rowGap={20} columnGap={10}>
            {leaseCardList}
      </Flex>
      </>
    );
}