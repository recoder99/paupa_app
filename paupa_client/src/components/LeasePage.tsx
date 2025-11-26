import { Carousel } from "@mantine/carousel";
import { Stack, Image, Button, Flex, Title, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import type { LeaseQuery } from "../interfaces";

export interface LeasePageProps {
    leaseId : number
}

export default function LeasePage(props : LeasePageProps)
{
    const {data, isError} = useQuery({
    queryKey: ['leaseList', {id: props.leaseId}], 
    queryFn: async () : Promise<LeaseQuery[]> => {
      const data = await fetch('http://localhost/server/getleaselist', {
        method: 'GET',
        credentials: 'include'
      });
      if (!data.ok) {
        throw new Error(`cannot obtain list of leases: ${data.status}`)
      }

      const json_data = data.json();
      return json_data;
    }});
    
    if (isError) {
        return (
            <Text>Error retrieving leases</Text>
        );
    }

    if (!data) return <Text>No lease found</Text>
    
    return (
      <Stack my={20} gap='xl'>
        <Carousel
          withIndicators
          height={250}
          slideGap='md'
        >
          <Carousel.Slide key={0}>
              <Image src="https://picsum.photos/seed/picsum/200/300?random=1" h={250} fit='contain' />
          </Carousel.Slide>
          <Carousel.Slide key={1}>
              <Image src="https://picsum.photos/seed/picsum/200/300?random=2" h={250} fit='contain' />
          </Carousel.Slide>
        </Carousel>
        <Flex justify='space-between' >
          <Stack gap={0}>
            <Title order={2}>{data[props.leaseId].lease.name}</Title>
            <Text size='xl'>Php. {data[props.leaseId].lease.price}</Text>
          </Stack>
          <Stack justify='center'>
              <Button>Request</Button>
          </Stack>
        </Flex>
        <Stack>
          <Title order={3}>Description</Title>
          <Text>
              {data[props.leaseId].lease.description}
          </Text>
        </Stack>
      </Stack>
    );
}