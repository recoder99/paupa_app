import { Accordion, Avatar, Button, Image, Group, Stack, Text } from "@mantine/core";
import React from "react";
import { LeaseCard } from "./LeaseCard";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserInfoLimited, getUserLeaseRequest, postResponseLeaseRequest, respondPaymentRequest } from "../api";
import type { LeaseRequest, PaymentRequest, PaymentRequestItem, RespondLeaseRequest, RespondPaymentRequest, UserLeaseRequest } from "../interfaces";
import { Carousel, CarouselSlide } from "@mantine/carousel";

export interface RequestItemProps {
    pay_req : PaymentRequestItem
}

export function PaymentRequestItem(props : RequestItemProps) {

    const queryClient = useQueryClient();

    const userQuery = useQuery({
        queryKey: ['userInfoLimited', {id: props.pay_req.user_uuid}],
        queryFn: () => getUserInfoLimited(props.pay_req.user_uuid),
    });

    const respondPaymentRequestMutation = useMutation({
        mutationFn: respondPaymentRequest,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['paymentRequest']});
        }
    })

    if (!userQuery.data) return <Text>Cannot obtain user info</Text>

    const proofList = props.pay_req.payment_request.proof_of_payment.map(
        (imgUrl, index) => (
            <CarouselSlide key={index}>
                <Image key={index} src={imgUrl} onLoad={() => URL.revokeObjectURL(imgUrl)} h={250} fit="contain"/>
            </CarouselSlide>
        )
    )

    const handleResponse = (accept : boolean) => {
        const response : RespondPaymentRequest = {
            payment_id: props.pay_req.payment_request.payment_id,
            is_accept: accept
        }

        respondPaymentRequestMutation.mutate(response);
        
    }
  
    return (
        <Accordion.Item value='test' py={10}>
            <Accordion.Control icon={<Avatar size='lg' />}>
                {userQuery.data.first_name} {userQuery.data.last_name}
            </Accordion.Control>
            <Accordion.Panel>
                <Stack gap='md'>
                    <Text>Payment Method: {props.pay_req.payment_request.payment_method}</Text>
                    <Text>Amount: Php. {props.pay_req.payment_request.amount}</Text>
                    <Text>Proof of payment</Text>
                    <Carousel>
                        {proofList}
                    </Carousel>
                    <Group>
                        <Button onClick={() => handleResponse(true)}>Accept</Button>
                        <Button onClick={() => handleResponse(false)}>Reject</Button>
                    </Group>
                </Stack>
            </Accordion.Panel>
            
        </Accordion.Item>
    );
}
  