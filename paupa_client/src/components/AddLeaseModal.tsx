import { Carousel } from "@mantine/carousel";
import { Modal, Stack, TextInput, Image, Text, NumberInput, Textarea, Group, Button, CloseButton } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE, type FileWithPath } from "@mantine/dropzone";
import { useForm, hasLength } from "@mantine/form";
import { useState, type Ref } from "react";
import type { ImageMetadata, Lease, MapLocation} from "../interfaces";
import {email, z} from 'zod/v4'
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { LatLng, type LatLngExpression, type Map } from "leaflet";
import MapPointer from "./MapPointer";

export interface AddLeaseModalProps {
    isOpened : boolean,
    ModalCloseFn : () => void,
    refetch : () => void,
}

export interface PostLease {
  lease: Lease,
  images: ImageMetadata[]
}

export default function AddLeaseModal(props : AddLeaseModalProps) {
    const [files, setFiles] = useState<FileWithPath[]>([]);
    const [markerPosition, setMarkerPosition] = useState<LatLng>(new LatLng(0, 0));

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

      const addLeaseSchema = z.object({
        name: z.string().min(5, {error: 'Name should be 5 characters and above'}),
        description: z.string().min(1, {error: 'Lease should have description on it'}),
        price: z.number({error: 'should be a number'})
      });

      type PostLeaseFormType = z.infer<typeof addLeaseSchema>;
    
      const leaseForm = useForm<PostLeaseFormType>({
        validateInputOnChange: true,
        initialValues: {
          name: '',
          description: '',
          price: 0,
        },
    
        validate: zod4Resolver(addLeaseSchema),
      });
    
      const submitLease = async (value : PostLeaseFormType) => {
        const url = `${import.meta.env.VITE_API_URL}/createlease`;
        let newImages : ImageMetadata[] = []
        
        console.log("test line 74");
        //compiles images for sending metadata
        files.map((file) => {
            newImages.push({
            name: file.name,
            img_type: file.type,
            size: file.size
          });
        });

        const newMapLoc : MapLocation = {
          lng: markerPosition?.lng,
          lat: markerPosition?.lat
        }
        
        const resultRes : PostLease = {
          lease: {
            id: 0,
            name: value.name,
            description: value.description,
            location: newMapLoc,
            price: value.price
          },
          images: newImages
        }
    
        //sends new lease to server and request for presign url
        const data : String[] = await fetch(url, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(resultRes)
        }).then (
          (resp) => {
            if (!resp.ok) throw new Error("Error sending request to server");
            return resp.json();
          }
        )
    
        //uploads image to presigned urls in order
        for (const [index, url] of data.entries()) {
          await fetch(url.toString(), {
            method: 'PUT',
            headers: {
              'Content-Type': files[index].type
            },
            body: files[index]
          })
        }
    }

    const queryClient = useQueryClient();

    const formMutation = useMutation({
      mutationFn: submitLease,
      onSuccess: async () => {
        
        setFiles([]);
        props.ModalCloseFn();
        await queryClient.invalidateQueries({queryKey: ['leaseList']});
      }
    });

    return (
      <>
        <Modal title="Create Lease" opened={props.isOpened} onClose={props.ModalCloseFn} size="xl">
          <form onSubmit={leaseForm.onSubmit((values) => {formMutation.mutate(values)})}>
            <Stack gap="md">
              <TextInput
                label="Name"
                placeholder=''
                key={leaseForm.key('name')}
                {... leaseForm.getInputProps('name')}
              />
              <NumberInput 
                label="Price"
                placeholder=''
                key={leaseForm.key('price')}
                {... leaseForm.getInputProps('price')}
              />
              <Textarea
                label="Description"
                minRows={5}
                maxRows={8}
                autosize
                placeholder=''
                key={leaseForm.key('description')}
                {... leaseForm.getInputProps('description')}
              />
              <Text>Location</Text>
              <MapPointer OnMoveMap={setMarkerPosition}/>
              <Text>Lease Pictures</Text>
              <Dropzone
                onDrop={addFiles}
                onReject={(files) => console.log('rejected files', files)}
                maxSize={5 * 1024 ** 2}
                accept={IMAGE_MIME_TYPE}
              >
                <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
                  {/* <Dropzone.Idle>
                    <IconPhoto size={52} color="var(--mantine-color-dimmed)" stroke={1.5} />
                  </Dropzone.Idle> */}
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

              {/* Preview Area */}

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
              <Button type="submit">Add Lease</Button>
            </Stack>          
           </form>
        </Modal>
      </>
    );
}