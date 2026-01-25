import { Carousel } from "@mantine/carousel";
import { Stack, Image, Button, Flex, Title, Text, Modal, TextInput, Textarea, Center } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import type { LeaseQuery } from "../interfaces";
import { useDisclosure } from "@mantine/hooks";
import { DateTimePicker } from '@mantine/dates'
import ModalLeaseRequest from "./ModalLeaseRequest";
import { getLease } from "../api";
import MapDisplay from "./MapDisplay";
import { LatLng } from "leaflet";

export interface LeasePageProps {
    leaseId : Number
}

export default function LeasePage(props : LeasePageProps)
{
    const {data, isError} = useQuery({
      queryFn: () => getLease(props.leaseId),
      queryKey: ['lease', {id: props.leaseId}]
    })

    const [modalOpened, { open, close }] = useDisclosure();
    
    if (isError) {
        return (
            <Text>Error retrieving leases</Text>
        );
    }

    if (!data) return <Text>No lease found or is invalid</Text>

    const slides = data.img_url.map(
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
              <Title order={2}>{data.lease.name}</Title>
              <Text size='xl'>Php. {data.lease.price}</Text>
            </Stack>
            <Stack justify='center'>
                <Button onClick={open}>Request</Button>
            </Stack>
          </Flex>
          <Stack>
            <Title order={3}>Description</Title>
            <Text>
                {data.lease.description}
            </Text>
          </Stack>
        </Stack>
        <Stack>
            <Title order={2}>Lease location</Title>
            <Center>
              <MapDisplay MapPosition={new LatLng(data.lease.location.lat, data.lease.location.lng)} />
            </Center>
        </Stack>
        <ModalLeaseRequest isOpened={modalOpened} onClose={close} lease_id={data.lease.id}/>
      </>

    );
}