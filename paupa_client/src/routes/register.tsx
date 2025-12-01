import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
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
  isNotEmpty,
  matchesField,
  useForm,
} from '@mantine/form'
import { useMutation } from '@tanstack/react-query'

export const Route = createFileRoute('/register')({
  component: RouteComponent,
})

export interface RegisterValues {
      username:       string,
      password:       string,
      password2:      string,
      firstName:      string,
      lastName:       string,
      phoneNumber:    string,
}

function checkExistingUsername(username : string)
{
  if (username === 'test') return true; //For testing purposes
}

function RouteComponent() {


  const form = useForm<RegisterValues>({
    validateInputOnChange: true,
    initialValues: {
      username: '',
      password: '',
      password2: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
    },

    //Form Validation
    validate: {
      username: (value : string) => (value.length < 4 || /\s/.test(value) ? 'must be greater than 5 characters and have no whitespaces' 
      : (checkExistingUsername(value)) ? 'Username already exist' : null),
      password: hasLength({min:8}, 'must have 8 characters'),
      password2: matchesField('password', 'password does not match'),
      firstName: isNotEmpty('This field is required'),
      lastName: isNotEmpty('This field is required'),
      phoneNumber: (value : string) => (!(/\+([0-9])*/.test(value)) || value.length < 4? 'must be a phone number' : null),
    }
  })

  const submitForm = async (value : RegisterValues) => {
    console.log(value);

    const submitValue = {
        "payload": {
            "user_info": {
            "username": value.username,
            "password": value.password
            },

            "personal_info" :{
                "first_name": value.firstName,
                "last_name": value.lastName,
                "phone_number": value.phoneNumber
            }
        },

        "csrf_token": "None"
    }

    let req = await fetch('http://localhost/server/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(submitValue),
    });

    if (!req.ok) {
      throw new Error(`Error registering user: ${req.status}`);
    }

    return;
  }

  const navigate = useNavigate();

  const registerMutation = useMutation({
    mutationFn: submitForm,
    onSuccess: () => {
      navigate({
        to: '/auth',
        replace: true
      })
    }
  })

  return (
    <>
    <MainAppShell hasNavbar={false}>
        <AppShell.Main>
          <form onSubmit={form.onSubmit((value) => registerMutation.mutate(value))}>
            <Stack>
              <Title>Create Account</Title>
              <Fieldset
              legend='Account Information'
              >
                <TextInput
                label='Username'
                placeholder='jdelacruz56'
                key={form.key('username')}
                {...form.getInputProps('username')}
                />
                <PasswordInput
                label='Password'
                placeholder='Must be whatever'
                key={form.key('password')}
                {...form.getInputProps('password')}
                />
                <PasswordInput
                label='Re-type Password'
                placeholder='Must be the same as above'
                key={form.key('password2')}
                {...form.getInputProps('password2')}
                />
              </Fieldset>

              <Fieldset
              legend='Personal Information'
              >
                <TextInput
                label='First Name'
                placeholder='Juan'
                key={form.key('firstName')}
                {...form.getInputProps('firstName')}
                />
                <TextInput
                label='Last Name'
                placeholder='Dela Cruz'
                key={form.key('lastName')}
                {...form.getInputProps('lastName')}
                />
                <TextInput
                label='Phone Number'
                placeholder='+131233848392'
                key={form.key('phoneNumber')}
                {...form.getInputProps('phoneNumber')}
                />
              </Fieldset>
              <Checkbox
              label='I agree to the Terms and Conditions'
              />
              <Button type='submit'>Sign up</Button>
            </Stack>
          </form>
        </AppShell.Main>
    </MainAppShell>
    </>
  )
}
