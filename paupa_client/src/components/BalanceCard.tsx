import { Card, Flex, Stack, Title, Text, Group, Button, NumberFormatter, Modal } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { getBalance } from "../api";
import { da } from "zod/v4/locales";
import { useDisclosure } from "@mantine/hooks";
import PaymentModal from "./PaymentModal";

function Balance() {
  const {data, isFetching, isError}= useQuery({
    queryKey: ['balanceList'],
    queryFn: getBalance
  });

  if (isFetching) {
    return <Title order={1}>Fetching Data..</Title>
  }

  if (isError) return <Title order={1}>Error Fetching Data..</Title>

  if (!data) return <Title order={1}>No data was fetched</Title>

  let totalBal : number = 0;

  for (const leaseBal of data) {
    totalBal = +totalBal + +leaseBal.amount
  }

  return (
    <Title order={1}>
      Php. <NumberFormatter value={totalBal} thousandSeparator decimalScale={2}/>
    </Title>
  )
}

export default function BalanceCard() {

  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
    <Card withBorder>
      <Flex wrap='wrap' direction='row' justify='space-between'>
        <Stack mr='lg'>
          <Title order={4}>Your balance:</Title>
          <Balance />
        </Stack>
        <Group my='md'>
          <Button onClick={open}>Pay now</Button>
        </Group>
      </Flex>
    </Card>
    <PaymentModal opened={opened} onClose={close} />
    </>
    );
}


  