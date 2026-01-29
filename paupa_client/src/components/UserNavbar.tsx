import { NavLink, Stack } from "@mantine/core";
import { IconContract, IconHome2, IconLogout, IconUser } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { logoutSession } from "../api";
import { useNavigate } from "@tanstack/react-router";

interface AdminNavbarProp {
    activePage : String
}

export default function UserNavbar(prop : AdminNavbarProp) {
    const navigate = useNavigate();

    const logoutMutation = useMutation({
      mutationFn: logoutSession,
      onSuccess: () => {
        navigate({to: '/auth', replace: true});
      }
    });

    return (
        <Stack gap="xs" px="md">
          <NavLink
            label="Home"
            leftSection={<IconHome2 size={16} stroke={1.5} />}
            active={prop.activePage == "Home"}
            onClick={() => {navigate({to: '/'})}}
          />
          <NavLink
            label="Leases"
            leftSection={< IconContract size={16} stroke={1.5}/>}
            active={prop.activePage == "Leases"}
            onClick={() => {navigate({to: '/lease'})}}
          />
          <NavLink
            label="Logout"
            color="red"
            leftSection={<IconLogout size={16} stroke={1.5} color="red"/>}
            onClick={() => logoutMutation.mutate()}
          />
        </Stack>
    )
}