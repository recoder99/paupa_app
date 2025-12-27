import { Carousel } from "@mantine/carousel";
import { Button, CloseButton, Group, Image, Modal, NativeSelect, NumberInput, Stack, Text, Textarea, TextInput } from "@mantine/core"
import { Dropzone, IMAGE_MIME_TYPE, type FileWithPath } from "@mantine/dropzone";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getPaymentMethod, getUserLease, postPayment, requestUploadImage } from "../api";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { isNotEmpty, useForm } from "@mantine/form";
import z from "zod";
import type { ImageMetadata, PaymentRequest, PresignResponse } from '../interfaces'
import { meta } from "zod/v4/core";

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

    const paymentRequestMutation = useMutation({
        mutationFn: postPayment,
        onSuccess: () => {
            props.onClose();
        }
    })

    const userLeases = userLeasesQuery.data.map(
        (userLease, index) => (
            <option key={index} value={userLease.uuid}>{userLease.name}</option>
        )
    )
    
    const paymentMethod = paymentMethodQuery.data.map(
        (method, index) => (
            <option key={index}  value={method.name}>{method.name}</option>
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

    interface PaymentRequestForm {
        user_lease_id: string,
        payment_method: string,
        amount : number,
        ref_no : string
    }

    const paymentForm = useForm<PaymentRequestForm>({
        initialValues: {
            user_lease_id: '',
            amount: 0,
            payment_method: '',
            ref_no: '',
        },
        validate: {
            user_lease_id: (value) => value == '' ? "Select lease" : null,
            amount: isNotEmpty(),
            payment_method: (value) => value == '' ? "Select payment method" : null,
            ref_no: isNotEmpty()
        },
    })

    const handleSubmit = async (value : PaymentRequestForm) => {
        if (files.length < 1) {
            console.log("no proof of payment uploaded");
            return;
        }
        console.log(value);
        console.log("valid form!!")

        let metadata_list : ImageMetadata[] = [];

        //upload files to s3
        for (const img of files) {
            let metadata : ImageMetadata = {
                name: img.name,
                size: img.size,
                img_type: img.type
            }
            
            metadata_list.push(metadata);
        }

        //fetches presign urls from server
        let presign_urls : PresignResponse[] = await requestUploadImage(metadata_list);

        //upload images to presign urls
        for (const presign of presign_urls) {

            let put_req = await fetch(presign.presign_url.toString(), {
                method: 'PUT',
                body: files[presign_urls.indexOf(presign)]
            })

            if (!put_req.ok){
                throw new Error(`cannot upload image: ${put_req.status}`);
            }
        }

        let paths : string[] = []
        presign_urls.map((value) => paths.push(value.path));

        //finally, fetches the whole payment request to the database
        let payment_request : PaymentRequest = {
            payment_id: 0,
            user_lease_id: value.user_lease_id,
            payment_method: value.payment_method,
            amount: value.amount,
            ref_no: value.ref_no,
            proof_of_payment: paths
        }

        paymentRequestMutation.mutate(payment_request);

    }
    
    return (
        <Modal 
          title='Send Payment Request'
          opened={props.opened}
          onClose={props.onClose}>
            <form onSubmit={paymentForm.onSubmit((value) => handleSubmit(value))}>
                <Stack>
                    <NativeSelect
                    label="Lease"
                    key={paymentForm.key('user_lease_id')}
                    {... paymentForm.getInputProps('user_lease_id')}
                    >
                        <option value="">-----</option>
                        {userLeases}
                    </NativeSelect>
                    
                    <NativeSelect 
                    label="Payment Method"
                    key={paymentForm.key('payment_method')}
                    {... paymentForm.getInputProps('payment_method')}
                    >
                        <option value={""}>-----</option>
                        {paymentMethod}
                    </NativeSelect>

                    <NumberInput
                        label="Payment Amount"
                        key={paymentForm.key('amount')}
                        {... paymentForm.getInputProps('amount')}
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
                    <Button 
                        type='submit' 
                        disabled={!paymentForm.isValid() || files.length < 1}>Send Payment Request</Button>
                </Stack>
            </form>
        </Modal>
    )
}