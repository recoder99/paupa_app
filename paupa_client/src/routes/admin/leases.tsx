import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../../components/MainAppShell';
import { AppShell, Button, Group, Modal, NumberInput, TextInput, Text, Stack, Textarea } from '@mantine/core';
import UserCard from '../../components/UserCard';
import AdminNavbar from '../../components/AdminNavbar';
import { useDisclosure } from '@mantine/hooks';
import {
  Dropzone,
  IMAGE_MIME_TYPE
} from '@mantine/dropzone'
import { IconPhoto } from '@tabler/icons-react';

export const Route = createFileRoute('/admin/leases')({
  component: RouteComponent,
})

function RouteComponent() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <MainAppShell hasNavbar={true}>
      <AppShell.Main>
        <Button fullWidth onClick={open}>Add Lease</Button>
        <Modal title="Create Lease" opened={opened} onClose={close} size="lg">
          <form>
            <Stack gap="md">
              <TextInput
                label="Name"
              />
              <NumberInput 
                label="Price"
              />
              <Textarea
                label="Description"
              />
              <Dropzone
                onDrop={(files) => console.log('accepted files', files)}
                onReject={(files) => console.log('rejected files', files)}
                maxSize={5 * 1024 ** 2}
                accept={IMAGE_MIME_TYPE}
              >
                <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
                  <Dropzone.Idle>
                    <IconPhoto size={52} color="var(--mantine-color-dimmed)" stroke={1.5} />
                  </Dropzone.Idle>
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
