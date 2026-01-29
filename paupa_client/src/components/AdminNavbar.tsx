import { NavLink, Stack } from "@mantine/core";
import { IconAd, IconAlertHexagon, IconContract, IconCreditCardPay, IconHome2, IconLogout, IconScript, IconUser } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { logoutSession } from "../api";
import { useNavigate } from "@tanstack/react-router";

interface AdminNavbarProp {
    activePage : String
}

export default function AdminNavbar(prop : AdminNavbarProp) {
    const navigate = useNavigate();

    const logoutMutation = useMutation({
      mutationFn: logoutSession,
      onSuccess: () => {
        console.log("test logout on success");
        navigate({to: '/auth', replace: true});
      }
    });

    return (
        <Stack gap="xs" px="md">
          <NavLink
            label="Home"
            leftSection={<IconHome2 size={16} stroke={1.5} />}
            active={prop.activePage == "Home"}
            onClick={() => navigate({
              to: '/admin'
            })}
          />
          <NavLink
            label="Leases"
            leftSection={< IconContract size={16} stroke={1.5}/>}
            active={prop.activePage == "Leases"}
            onClick={() => navigate({
              to: '/admin/leases'
            })}
          />
          <NavLink
            label="Request"
            leftSection={<IconAlertHexagon size={16} stroke={1.5} />}
            active={prop.activePage == "Request"}
            onClick={() => navigate({
              to: '/admin/request'
            })}
          />
          <NavLink
            label="Clients"
            leftSection={< IconUser size={16} stroke={1.5}/>}
            active={prop.activePage == "Clients"}
            onClick={() => navigate({
              to: '/admin'
            })}
          />
          <NavLink
            label="Payments"
            leftSection={< IconCreditCardPay size={16} stroke={1.5} />}
            active={prop.activePage == "Payments"}
            onClick={() => navigate({
              to: '/admin/payments'
            })}
          />
          <NavLink
            label="Logout"
            c='red'
            leftSection={<IconLogout size={16} stroke={1.5} color="red"/>}
            onClick={() => logoutMutation.mutate()}
          />
        </Stack>
    )
}