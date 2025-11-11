import { NavLink, Stack } from "@mantine/core";
import { IconContract, IconHome2, IconUser } from "@tabler/icons-react";

interface AdminNavbarProp {
    activePage : String
}

export default function AdminNavbar(prop : AdminNavbarProp) {
    return (
        <Stack gap="xs" px="md">
          <NavLink
            label="Home"
            leftSection={<IconHome2 size={16} stroke={1.5} />}
            active={prop.activePage == "Home"}
            href="/admin/dashboard"
          />
          <NavLink
            label="Leases"
            leftSection={< IconContract size={16} stroke={1.5}/>}
            active={prop.activePage == "Leases"}
            href="/admin/leases"
          />
          <NavLink
            label="Clients"
            leftSection={< IconUser size={16} stroke={1.5}/>}
            active={prop.activePage == "Clients"}
          />
        </Stack>
    )
}