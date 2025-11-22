import { Card, Progress, Text, Group, Badge, Stack } from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';

export function ProgressCard({ title, progress, items = [], color = 'pink' }) {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Stack gap="md">
        <Group justify="space-between">
          <Text fw={600} size="lg">
            {title}
          </Text>
          <Badge color={color} variant="light">
            {progress}%
          </Badge>
        </Group>

        <Progress
          value={progress}
          color={color}
          size="lg"
          radius="xl"
          animated
          style={{
            background: 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)',
          }}
        />

        {items.length > 0 && (
          <Stack gap="xs">
            {items.map((item, index) => (
              <Group key={index} gap="xs">
                {item.completed ? (
                  <IconCheck size={16} color="#40c057" />
                ) : (
                  <IconX size={16} color="#fa5252" />
                )}
                <Text size="sm" c={item.completed ? 'dimmed' : 'default'}>
                  {item.label}
                </Text>
              </Group>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}
