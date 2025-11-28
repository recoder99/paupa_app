import { Card, Text, Image, Stack, Flex } from "@mantine/core";
import { getLease } from "../api";
import { useQuery } from "@tanstack/react-query";

export default function Leases() {
    const {data, isError} = useQuery({
    queryKey: ['leaseList'], 
    queryFn: getLease});

    if (isError) {
      return (
        <>
        <Text>Cannot obtain leases or lease is empty</Text>
        </>
      );
    }
    if (!data) return (<Text>No leases</Text>);
    const leaseCardList = data.map((lease, index) => (
      <Card shadow='sm' padding='lg' radius='md' withBorder key={index} component="a" href={"/lease/"+lease.lease.id} >
          <Card.Section>
            <Image
              src={lease.img_url[0]}
              key={index}
              h={130}
              w={300}
              fit='inherit'
              alt="Error loading image" 
            />
          </Card.Section>
          <Card.Section>
            <Stack m={10} gap={0}>
              <Text fw={700}>{lease.lease.name}</Text>
              <Text>Php. {lease.lease.price}</Text>
            </Stack>
          </Card.Section>
      </Card>
    ));
    return (
      <>
        <Flex justify='space-evenly' wrap='wrap' my={10} rowGap={20}>
            {leaseCardList}
        </Flex>
      </>
    );
}