import {
    Button,
    PasswordInput,
    TextInput
 } from "@mantine/core";

function Auth() {
    return (
        <>
        <h1>Welcome to MyPaupaApp</h1>
        <TextInput
            label="Username"
            placeholder="jdcruz20"
            radius="md"
        />
        <PasswordInput
            label="Password"
            radius="md"
        />
        <Button>Log in</Button>
        </>
    )
}

export default Auth;