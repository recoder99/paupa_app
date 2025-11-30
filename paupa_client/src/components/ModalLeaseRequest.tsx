import { Button, Modal, Stack, Textarea } from "@mantine/core";
import { DatePicker, DatePickerInput, DatesProvider, DateTimePicker } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import z, { number, ZodDate } from "zod";
import type { LeaseRequest } from "../interfaces";
import { useMutation } from "@tanstack/react-query";

export interface ModalLeaseRequestProps {
    isOpened : boolean,
    onClose : () => void,
    lease_id : number
}

export default function ModalLeaseRequest(props : ModalLeaseRequestProps)
{
    const leaseRequestSchema = z.object({
        message: z.string(),
        date: z.iso.date()
    });

    type LeaseRequestFormType = z.infer<typeof leaseRequestSchema>;

    const leaseRequestForm = useForm<LeaseRequestFormType>({
        initialValues: {
            message: '',
            date: ''
        },
        validate: zod4Resolver(leaseRequestSchema)
    })

    async function fetchLeaseRequest(leaseRequest : LeaseRequestFormType) {
        const url = `${import.meta.env.VITE_API_URL}/requestlease`;
        const data : LeaseRequest = {
            leases_id : props.lease_id,
            request_message : leaseRequest.message,
            lease_start : leaseRequest.date,
        }
        console.log(leaseRequest.date);
        let req = await fetch(url, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!req.ok) {
            throw new Error("Error fetching lease request");
        }

        return;
    }

    const leaseRequestMutation = useMutation({
        mutationFn: fetchLeaseRequest,
        onSuccess: () => {
            props.onClose();
        }
    });

    return (
        <Modal 
          opened={props.isOpened} 
          onClose={props.onClose}
          title="Request Lease">
          <form onSubmit={leaseRequestForm.onSubmit(
            (value) => leaseRequestMutation.mutate(value))}>
            <Stack>
              <Textarea
                label="Request message"
                placeholder="Enter request message to be sent"
                key={leaseRequestForm.key('message')}
                {... leaseRequestForm.getInputProps('message')}
              />
              <DatePickerInput
                label="Lease start"
                placeholder="Pick date"
                type='default'
                key={leaseRequestForm.key('date')}
                {... leaseRequestForm.getInputProps('date')}
              />
              <Button type='submit'>Submit Lease Request</Button>
            </Stack>
          </form>
        </Modal>
    )
}