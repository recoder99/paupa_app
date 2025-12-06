import { Carousel } from "@mantine/carousel";
import { Button, CloseButton, Group, Image, Modal, NativeSelect, NumberInput, Stack, Text, Textarea, TextInput } from "@mantine/core"
import { Dropzone, IMAGE_MIME_TYPE, type FileWithPath } from "@mantine/dropzone";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getPaymentMethod, getUserLease } from "../api";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { isNotEmpty, useForm } from "@mantine/form";
import z from "zod";
import type { PaymentRequest } from '../interfaces'

export interface PaymentModalProps {
    opened : boolean,
    onClose : () => void
}

export default function PaymentModal(props : PaymentModalProps) {
    const [files, setFiles] = useState<FileWithPath[]>([]);

    const paymentMethodQuery = useQuery({
        queryKey: ['paymentMethod'],
        queryFn: getPaymentMethod,
        initialData: []
    });

    const userLeasesQuery = useQuery({
        queryKey: ['userLease'],
        queryFn: getUserLease,
        initialData: []
    });

    const userLeases = userLeasesQuery.data.map(
        (userLease, index) => (
            <option key={index} value={userLease.id}>{userLease.id} {userLease.name}</option>
        )
    )
    
    const paymentMethod = paymentMethodQuery.data.map(
        (method, index) => (
            <option key={index}  value={method.id}> {method.id} {method.name}</option>
        )
    );

    const addFiles = (newFiles : FileWithPath[]) => {
        const updatedFiles = files.concat(newFiles);
        setFiles(updatedFiles);
    }
    
    const removeFile = (fileIndex : number) => {
      const updatedFiles = files.filter((file) => {return file != files[fileIndex]});
      setFiles(updatedFiles);
    }

    const previews = files.map((file, index) => {
      const imageUrl = URL.createObjectURL(file);
      console.log("{}: {}\n",file, index);

      return (
        <Carousel.Slide key={index}>
          <Stack>
            <CloseButton onClick={() => { removeFile(index)}}/>
            <Image key={index} src={imageUrl} onLoad={() => URL.revokeObjectURL(imageUrl)} h={100} fit="contain" />
          </Stack>
        </Carousel.Slide>
      );
    });

    // const paymentRequestSchema = z.object({
    //     lease_id: z.string().nullish(),
    //     payment_method: z.string().nullish(),
    //     payment_amount: z.number(),
    //     ref_no: z.string().min(5, "must be 5 chacters or below")
    // });

    // type PaymentRequestFormType = z.infer<typeof paymentRequestSchema>;
    interface PaymentRequestForm {
        user_lease_id: number,
        payment_method: String,
        amount : number,
        ref_no : String
    }

    const paymentForm = useForm<PaymentRequestForm>({
        initialValues: {
            user_lease_id: 0,
            amount: 0,
            payment_method: '',
            ref_no: '',
        },
        validate: {
            user_lease_id: isNotEmpty(),
            amount: isNotEmpty(),
            payment_method: isNotEmpty(),
            ref_no: isNotEmpty()
        },
    })

    const handleSubmit = (value : PaymentRequestForm) => {
        if (files.length < 1) {
            console.log("no proof of payment uploaded");
            return;
        }
        console.log("valid form!!")

        //upload files to s3
        
    }
    
    return (
        <Modal 
          title='Send Payment Request'
          opened={props.opened}
          onClose={props.onClose}>
            <form onSubmit={paymentForm.onSubmit((value) => handleSubmit(value))}>
                <Stack>
                    <NativeSelect
                    label="Select Lease"
                    key={paymentForm.key('lease_id')}
                    {... paymentForm.getInputProps('lease_id')}>
                    {userLeases}
                    </NativeSelect>
                    
                    <NativeSelect 
                    label="Payment Method"
                    key={paymentForm.key('payment_method')}
                    {... paymentForm.getInputProps('payment_method')}
                    >
                        {paymentMethod}
                    </NativeSelect>

                    <NumberInput
                        label="Payment Amount"
                        key={paymentForm.key('payment_amount')}
                        {... paymentForm.getInputProps('payment_amount')}
                    />
                    
                    <TextInput
                        label="Reference Number/ID"
                        description="Please include dashes as much as possible"
                        key={paymentForm.key('ref_no')}
                        {... paymentForm.getInputProps('ref_no')}
                    />
                    <Stack gap={0}>
                        <Text size='sm'>Proof of payment (Required)</Text>
                        <Text hidden={files.length > 0} c='red' size='xs'>Proof of payment images required</Text>
                    </Stack>
                    <Dropzone
                    onDrop={addFiles}
                    onReject={(files) => console.log('rejected files', files)}
                    maxSize={5 * 1024 ** 2}
                    accept={IMAGE_MIME_TYPE}
                    >
                    <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
                        <div>
                        <Text size="xl" inline>
                            Drag images here or click to select files
                        </Text>
                        <Text size="sm" c="dimmed" inline mt={7}>
                            Attach as many files as you like, each file should not exceed 5mb
                        </Text>
                        </div>
                    </Group>
                    </Dropzone>
                    
                    <Carousel
                    withIndicators
                    height={200}
                    slideSize="33.333333%"
                    slideGap="md"
                    emblaOptions={{ loop: false, align: 'start', slidesToScroll: 4 }}
                    hidden={files.length < 1}
                    >
                    {previews}
                    </Carousel>
                    <Button type='submit' disabled={!paymentForm.isValid || files.length < 1}>Send Payment Request</Button>
                </Stack>
            </form>
        </Modal>
    )
}