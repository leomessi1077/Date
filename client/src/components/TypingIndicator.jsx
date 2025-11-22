import { Group, Text, Box } from '@mantine/core';

export function TypingIndicator({ show = false }) {
  if (!show) return null;

  return (
    <Group gap="xs" align="center">
      <Box
        style={{
          display: 'flex',
          gap: '4px',
          alignItems: 'center',
        }}
      >
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: '#f06595',
              animation: `typingDot 1.4s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </Box>
      <Text size="sm" c="dimmed">
        AI is typing...
      </Text>
    </Group>
  );
}
