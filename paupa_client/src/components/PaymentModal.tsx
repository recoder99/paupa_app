import { Carousel } from "@mantine/carousel";
import { Button, CloseButton, Group, Image, Modal, NativeSelect, NumberInput, Stack, Text, Textarea, TextInput } from "@mantine/core"
import { Dropzone, IMAGE_MIME_TYPE, type FileWithPath } from "@mantine/dropzone";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getPaymentMethod } from "../api";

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
    
    const paymentMethod = paymentMethodQuery.data.map(
        (method, index) => (
            <option value={method.id}>{method.name}</option>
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
    
    return (
        <Modal 
          title='Send Payment Request'
          opened={props.opened}
          onClose={props.onClose}>
            <form>
                <Stack>
                    <NativeSelect
                        label="Select Lease"
                        data={['Test1', 'Test2', 'Test3']} 
                    />
                    <NativeSelect label="Payment Method">
                        {paymentMethod}
                    </NativeSelect>
                    <NumberInput
                        label="Payment Amount"
                    />
                    <TextInput
                        label="Reference Number/ID"
                        description="e.g gcash payment reference no., back transfer id, etc.."
                    />
                    <Text>Proof of payment</Text>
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
                    <Button type='submit'>Send Payment Request</Button>
                </Stack>
            </form>
        </Modal>
    )
}