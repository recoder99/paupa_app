import {
  AppShell,
  Button,
  PasswordInput,
  TextInput,
  Fieldset,
  Group,
  Stack,
  Center,
  Text,
  Title,
} from "@mantine/core";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {type User} from "../interfaces"
import MainAppShell from "../components/MainAppShell";
import { useState } from "react";
import {
    isNotEmpty,
    useForm
} from "@mantine/form"
import { useMutation, useQuery } from "@tanstack/react-query";
import { authenticate, extractUserInfo } from "../api";

export const Route = createFileRoute("/auth")({
  component: Auth,
});

function Auth() {

    const [isFail, setIsFail] = useState<boolean>(false);

    // const handleLogin = async (value : User) => {
    //     const submitValue = {
    //         "payload": {
    //             "username": value.username,
    //             "password": value.password
    //         },
    //         "csrf_token": "None"
    //     };

    //     await fetch('http://localhost/server/login', {
    //         method: 'POST',
    //         credentials: "include",
    //         headers: {
    //             'Content-Type': 'application/json'
    //         },
    //         body: JSON.stringify(submitValue),
    //     }).then(
    //         (response) => {
    //             if (!response.ok) {
    //                 setIsFail(true);
    //                 return;
    //             }

    //             console.log("user authenticated!!");
    //         }
    //     );
    // }

    const navigate = useNavigate();

    const loginMutation = useMutation({
      mutationFn: authenticate,
      onError: (e) => {
        console.log(e.cause);
        setIsFail(true);
      },
      onSuccess: async () => {
        const userInfo = await extractUserInfo();

        if (userInfo.role == "Administrator") {
          navigate({to: '/admin', replace: true});
        }
      }
    })

    const loginForm = useForm<User>({
        initialValues: {
            username: '',
            password: ''
        },

        validate: {
            username: isNotEmpty('This field is required'),
            password: isNotEmpty('This field is required')
        }
    })


    return (
    <>
      <MainAppShell hasNavbar={false}>
        <AppShell.Main>
            <Center>
              <form onSubmit={loginForm.onSubmit((value) => loginMutation.mutate(value))}>
                <Stack>
                  <Title order={1}>Welcome to MyPaupaApp</Title>
                  <Fieldset>
                    <TextInput
                      label="Username"
                      placeholder="jdcruz20"
                      key={loginForm.key("username")}
                      radius="md"
                      mt="md"
                      {...loginForm.getInputProps('username')}
                    />
                    <PasswordInput
                      label="Password"
                      placeholder="●●●●●●●"
                      radius="md"
                      key={loginForm.key('password')}
                      mt="md"
                      {...loginForm.getInputProps('password')}
                    />
                    <Group mt="md">
                        <Text hidden={!isFail} c="red">Username or password is incorrect</Text>
                    </Group>
                    <Group justify="flex-end" mt="md">
                      <Button type='submit'>Log in</Button>
                    </Group>
                  </Fieldset>
                </Stack>
              </form>
            </Center>
        </AppShell.Main>
      </MainAppShell>
    </>
  );
}
