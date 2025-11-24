import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Button, Group, Modal, NumberInput, TextInput, Text, Stack, Textarea, Image, CloseButton} from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { useDisclosure } from '@mantine/hooks';
import {
  Dropzone,
  IMAGE_MIME_TYPE,
  type FileWithPath,
} from '@mantine/dropzone'

import {
  Carousel
} from '@mantine/carousel';
import { IconPhoto } from '@tabler/icons-react';
import { useState } from 'react';
import { hasLength, useForm } from '@mantine/form';
import type { ImageMetadata } from '../../interfaces';
import { useMutation } from '@tanstack/react-query';

export const Route = createFileRoute('/admin/leases')({
  component: RouteComponent,
})

export interface PostLease {
  name: String,
  price : number,
  description: String,
  images: ImageMetadata[]
}

function RouteComponent() {
  const [opened, { open, close }] = useDisclosure();

  const [files, setFiles] = useState<FileWithPath[]>([]);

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

  const leaseForm = useForm<PostLease>({
    validateInputOnChange: true,
    initialValues: {
      name: '',
      price: 0,
      description: '',
      images: []
    },

    validate: {
      name: hasLength({min: 5}, 'Minimum of 5 characters'),
      price: (value : number) => (value < 1 ? 'Must have price' : null),
      description: hasLength({min: 1}, 'Lease should have a description on it')
    }
  })

  const submitLease = async (value : PostLease) => {
    const url = "http://localhost/server/createlease";

    //compiles images for sending metadata
    files.map((file) => {
      value.images.push({
        name: file.name,
        img_type: file.type,
        size: file.size
      });
    });

    //sends new lease to server and request for presign url
    const data : String[] = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(value)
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

    //empties file
    setFiles([]);
    close();
  }

  return (
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Button fullWidth onClick={open}>Add Lease</Button>
        <Modal title="Create Lease" opened={opened} onClose={close} size="lg">
          <form onSubmit={leaseForm.onSubmit(submitLease)}>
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
                placeholder=''
                key={leaseForm.key('description')}
                {... leaseForm.getInputProps('description')}
              />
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
              >
                
                {previews}
              </Carousel>
              <Button type="submit">Add Lease</Button>
            </Stack>          
           </form>
        </Modal>
      </AppShell.Main>

      <AppShell.Navbar>
        <UserCard/>
        <AdminNavbar activePage="Leases" />
      </AppShell.Navbar>
    </MainAppShell>
  );
}
