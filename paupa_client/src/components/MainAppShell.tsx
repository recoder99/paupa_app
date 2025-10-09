import {
    AppShell,
    Group,
    Burger,
} from '@mantine/core'

import {
    useDisclosure
} from '@mantine/hooks'

import ThemeButton from './ThemeButton';
import { useState } from 'react';


interface MainAppShellProps {
    children : React.ReactNode
    hasNavbar?: boolean
}

export default function MainAppShell({children, hasNavbar=true} : MainAppShellProps) {

    const [opened, { toggle }] = useDisclosure();
    const [navbarEnabled, setNavbarEnabled] = useState<boolean>(hasNavbar);

    return (
        <AppShell
        header={{ height: 60 }}
        navbar={{ width: 300, breakpoint: 'sm', collapsed: { mobile: !opened || !navbarEnabled, desktop: !navbarEnabled} }}
        padding="md"
        >
            <AppShell.Header >
                <Group h="100%" px="md" justify="space-between">
                    <Burger hidden={!navbarEnabled} opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
                    <div>MyPaupaApp</div>
                    <Group>
                        <ThemeButton />
                    </Group>
                </Group>
            </AppShell.Header>
            {children}
        </AppShell>
    )
}