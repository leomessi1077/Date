import { Skeleton, Stack, Group, Card, Grid } from '@mantine/core';

export function ProfileSkeleton() {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Group>
        <Skeleton height={60} circle />
        <div style={{ flex: 1 }}>
          <Skeleton height={20} width="60%" mb="xs" />
          <Skeleton height={16} width="40%" />
        </div>
      </Group>
      <Skeleton height={60} mt="md" />
      <Group mt="md">
        <Skeleton height={36} width={100} />
        <Skeleton height={36} width={100} />
      </Group>
    </Card>
  );
}

export function MessageSkeleton() {
  return (
    <Stack gap="md">
      {[...Array(3)].map((_, i) => (
        <Group key={i} justify={i % 2 === 0 ? 'flex-start' : 'flex-end'}>
          <Skeleton height={50} width={i % 2 === 0 ? 200 : 150} radius="md" />
        </Group>
      ))}
    </Stack>
  );
}

export function DiscoverSkeleton() {
  return (
    <Grid>
      {[...Array(6)].map((_, i) => (
        <Grid.Col key={i} span={{ base: 12, sm: 6, md: 4 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Skeleton height={200} radius="md" mb="md" />
            <Skeleton height={20} width="80%" mb="xs" />
            <Skeleton height={16} width="60%" mb="md" />
            <Group>
              <Skeleton height={30} width={80} />
              <Skeleton height={30} width={80} />
            </Group>
          </Card>
        </Grid.Col>
      ))}
    </Grid>
  );
}

export function HomeSkeleton() {
  return (
    <Stack gap="xl">
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group>
          <Skeleton height={60} circle />
          <div style={{ flex: 1 }}>
            <Skeleton height={24} width="50%" mb="xs" />
            <Skeleton height={18} width="30%" />
          </div>
        </Group>
      </Card>
      <Grid>
        {[...Array(3)].map((_, i) => (
          <Grid.Col key={i} span={{ base: 12, sm: 6, md: 4 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Skeleton height={40} width={40} circle mb="md" />
              <Skeleton height={24} width="70%" mb="xs" />
              <Skeleton height={16} width="90%" mb="md" />
              <Skeleton height={36} width="100%" />
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Stack>
  );
}

export function ChatSkeleton() {
  return (
    <Stack gap="md">
      <Group>
        <Skeleton height={40} circle />
        <div style={{ flex: 1 }}>
          <Skeleton height={20} width="40%" mb="xs" />
          <Skeleton height={16} width="30%" />
        </div>
      </Group>
      <Stack gap="sm" style={{ flex: 1 }}>
        {[...Array(5)].map((_, i) => (
          <Group key={i} justify={i % 2 === 0 ? 'flex-start' : 'flex-end'}>
            <Skeleton height={40} width={i % 2 === 0 ? 180 : 120} radius="md" />
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
