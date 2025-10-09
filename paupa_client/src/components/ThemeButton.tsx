import {
    ActionIcon,
    useMantineColorScheme,
    useComputedColorScheme
} from '@mantine/core'

import {
    IconSun,
    IconMoon
} from '@tabler/icons-react'

export default function ThemeButton () {

    const {toggleColorScheme} = useMantineColorScheme();
    const computedColorScheme = useComputedColorScheme();

    if (computedColorScheme === "light")
    {
        return (
            <ActionIcon 
                onClick={toggleColorScheme}
                variant='outline'
                size='input-md'
                color='dark'
            >
                <IconMoon />
            </ActionIcon>
        );
    }
    else if (computedColorScheme === "dark")
    {
        return (
            <ActionIcon 
                onClick={toggleColorScheme}
                variant='outline'
                size='input-md'
                color='gray'
            >
                <IconSun />
            </ActionIcon>
        );
    }
    
}