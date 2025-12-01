import { Carousel } from "@mantine/carousel";
import { Stack, Image, Button, Flex, Title, Text, Modal, TextInput, Textarea } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import type { LeaseQuery } from "../interfaces";
import { useDisclosure } from "@mantine/hooks";
import { DateTimePicker } from '@mantine/dates'
import ModalLeaseRequest from "./ModalLeaseRequest";

export interface LeasePageProps {
    leaseId : Number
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

    const [modalOpened, { open, close }] = useDisclosure();
    
    if (isError) {
        return (
            <Text>Error retrieving leases</Text>
        );
    }

    if (!data) return <Text>No lease found</Text>

    const leaseInstance = data.find((lease) => lease.lease.id = props.leaseId)

    if (!leaseInstance) return <Text>Invalid Lease</Text>

    const slides = leaseInstance.img_url.map(
        (image, index) => (
            <Carousel.Slide key={index}>
              <Image src={image} h={250} fit='contain' />
            </Carousel.Slide>
        )
    )
    
    return (
      <>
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
              <Title order={2}>{leaseInstance.lease.name}</Title>
              <Text size='xl'>Php. {leaseInstance.lease.price}</Text>
            </Stack>
            <Stack justify='center'>
                <Button onClick={open}>Request</Button>
            </Stack>
          </Flex>
          <Stack>
            <Title order={3}>Description</Title>
            <Text>
                {leaseInstance.lease.description}
            </Text>
          </Stack>
        </Stack>
        <ModalLeaseRequest isOpened={modalOpened} onClose={close} lease_id={leaseInstance.lease.id}/>
      </>

    );
}