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
    Title
 } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";

import MainAppShell from "../components/MainAppShell";

export const Route = createFileRoute('/auth')({
    component: Auth,
})

function Auth() {
    
    return (
        <>
            <MainAppShell hasNavbar={false}>
                <AppShell.Main>
                    <AppShell.Main>
                        <Center >
                            <Stack>
                                <Title order={1}>Welcome to MyPaupaApp</Title>
                                <Fieldset >
                                    <TextInput
                                        label="Username"
                                        placeholder="jdcruz20"
                                        radius="md"
                                        mt='md'
                                    />
                                    <PasswordInput
                                        label="Password"
                                        placeholder="●●●●●●●"
                                        radius="md"
                                        mt='md'
                                    />
                                    <Group justify='flex-end' mt='md'>
                                        <Button>Log in</Button>
                                    </Group>
                                </Fieldset>
                            </Stack>
                        </Center>
                    </AppShell.Main>
                </AppShell.Main>
            </MainAppShell>
        </>
    )
}

export default Auth;