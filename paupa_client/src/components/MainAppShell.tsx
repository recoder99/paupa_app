import {
    AppShell,
    Group,
    Burger,
    Text,
    Button,
    useMantineColorScheme,
    useComputedColorScheme
} from '@mantine/core'

import {
    useDisclosure
} from '@mantine/hooks'

import ThemeButton from './ThemeButton';

export default function MainAppShell() {

    const [opened, { toggle }] = useDisclosure();

    const {toggleColorScheme} = useMantineColorScheme();

    return (
        <AppShell
        header={{ height: 60 }}
        navbar={{ width: 300, breakpoint: 'sm', collapsed: { mobile: !opened } }}
        padding="md"
        >
        <AppShell.Header >
            <Group h="100%" px="md" justify="space-between">
                <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
                <div>MyPaupaApp</div>
                <Group>
                    <ThemeButton />
                </Group>
            </Group>
        </AppShell.Header>
        <AppShell.Navbar p="md">
            Navbar is collapsed on mobile at sm breakpoint. At that point it is no longer offset by
            padding in the main element and it takes the full width of the screen when opened.
        </AppShell.Navbar>
        <AppShell.Main>
            <Text>This is the main section, your app content here.</Text>
            <Text>Layout used in most cases – Navbar and Header with fixed position</Text>
        </AppShell.Main>
        </AppShell>
    )
}