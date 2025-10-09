import { createFileRoute } from '@tanstack/react-router'
import MainAppShell from '../components/MainAppShell'

import { 
  AppShell,
  Button,
  Checkbox,
  Fieldset,
  PasswordInput,
  Stack,
  TextInput,
  Title
} from '@mantine/core'

import {
  hasLength,
  useForm
} from '@mantine/form'

export const Route = createFileRoute('/register')({
  component: RouteComponent,
})

function RouteComponent() {

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
      password2: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
    },

    validate: {
      username: (value) => (value.length <= 2),
      password: hasLength({min:8}, 'must have 8 characters'),
    }
  })

  return (
    <>
    <MainAppShell hasNavbar={false}>
        <AppShell.Main>
          <Stack>
            <Title>Create Account</Title>
            <Fieldset
            legend='Account Information'
            >
              <TextInput
              label='Username'
              placeholder='jdelacruz56'
              />
              <PasswordInput
              label='Password'
              placeholder='Must be whatever'
              />
              <PasswordInput
              label='Re-type Password'
              placeholder='Must be the same as above'
              />
            </Fieldset>

            <Fieldset
            legend='Personal Information'
            >
              <TextInput
              label='First Name'
              placeholder='Juan'
              />
              <TextInput
              label='Last Name'
              placeholder='Dela Cruz'
              />
              <TextInput
              label='Phone Number'
              placeholder='+131233848392'
              />
            </Fieldset>
            <Checkbox
            label='I agree to the Terms and Conditions'
            />
            <Button>Sign up</Button>
          </Stack>
        </AppShell.Main>
    </MainAppShell>
    </>
  )
}
