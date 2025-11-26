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
    queryKey: ['leaseList'], 
    queryFn: async () : Promise<LeaseQuery[]> => {
      const data = await fetch(`${import.meta.env.VITE_API_URL}/getleaselist`, {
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

    const slides = data[props.leaseId].img_url.map(
        (image, index) => (
            <Carousel.Slide key={index}>
              <Image src={image} h={250} fit='contain' />
            </Carousel.Slide>
        )
    )
    
    return (
      <Stack my={20} gap='xl'>
        <Carousel
          withIndicators
          height={250}
          slideGap='md'
        >
          {slides}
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