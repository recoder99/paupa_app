import {
    Avatar,
    Group,
    Stack,
    Text,
    useComputedColorScheme
} from "@mantine/core"

export default function UserCard() {

    const computedColorScheme = useComputedColorScheme();

    return (
        <>
        <Group justify="s" p="md" bg="gray" m="lg" bdrs="md">
            <Avatar radius="xl" size="lg" color="white" />
            <Stack gap="xs">
                <Text>Tokai Teio</Text>
                <Text size="xs">Role</Text>
            </Stack>
        </Group>
        </>
    );
}