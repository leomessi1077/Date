import { useState, useRef, useEffect } from 'react';
import {
  Container,
  Card,
  Title,
  Text,
  TextInput,
  ActionIcon,
  Stack,
  Group,
  Paper,
  ScrollArea,
  Avatar,
  Badge,
  Transition,
  Tooltip,
  Accordion,
  Progress,
} from '@mantine/core';
import { IconSend, IconRobot, IconUser, IconSparkles, IconHeart, IconMessage } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../contexts/AuthContext';
import { TypingIndicator } from '../components/TypingIndicator';
import axios from 'axios';

function AIChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi ${user?.name || 'there'}! I'm your AI dating assistant. I can help you with dating advice, conversation starters, profile tips, and more. How can I help you today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [chatProgress, setChatProgress] = useState(0);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setShowTyping(true);
    setChatProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setChatProgress((prev) => Math.min(prev + 10, 90));
    }, 200);

    try {
      const response = await axios.post('/api/ai/chat', {
        message: input,
        conversationHistory: messages,
      });

      setChatProgress(100);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: response.data.message },
        ]);
        setShowTyping(false);
        setChatProgress(0);
      }, 500);
    } catch (error) {
      clearInterval(progressInterval);
      setShowTyping(false);
      setChatProgress(0);
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to get AI response',
        color: 'red',
      });
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Give me a good conversation starter',
    'How can I improve my dating profile?',
    'What should I talk about on a first date?',
    'Help me break the ice',
  ];

  const handleQuickPrompt = (prompt) => {
    setInput(prompt);
  };

  return (
    <Container size="md" py="xl" h="calc(100vh - 100px)">
      <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
        <Stack h="100%" gap={0}>
          <Group mb="md" pb="md" style={{ borderBottom: '1px solid #e9ecef' }}>
            <Avatar color="pink" radius="xl">
              <IconRobot size={24} />
            </Avatar>
            <div>
              <Title order={3}>AI Dating Assistant</Title>
              <Text size="sm" c="dimmed">
                Your personal dating coach
              </Text>
            </div>
            <Badge ml="auto" variant="light" color="green">
              Online
            </Badge>
          </Group>

          <ScrollArea
            style={{ flex: 1 }}
            viewportRef={scrollRef}
            h="calc(100% - 200px)"
          >
            <Stack gap="md" p="md">
              {messages.map((message, index) => (
                <Group
                  key={index}
                  justify={message.role === 'user' ? 'flex-end' : 'flex-start'}
                  align="flex-start"
                >
                  {message.role === 'assistant' && (
                    <Avatar color="pink" radius="xl" size="sm">
                      <IconRobot size={16} />
                    </Avatar>
                  )}
                  <Paper
                    p="md"
                    radius="md"
                    style={{
                      backgroundColor:
                        message.role === 'user' ? '#e7f5ff' : '#f8f9fa',
                      maxWidth: '75%',
                    }}
                  >
                    <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                      {message.content}
                    </Text>
                  </Paper>
                  {message.role === 'user' && (
                    <Avatar src={user?.avatar} radius="xl" size="sm">
                      <IconUser size={16} />
                    </Avatar>
                  )}
                </Group>
              ))}
              {loading && (
                <Group justify="flex-start" align="flex-start">
                  <Avatar color="pink" radius="xl" size="sm">
                    <IconRobot size={16} />
                  </Avatar>
                  <Stack gap="xs" style={{ maxWidth: '75%' }}>
                    <Paper p="md" radius="md" style={{ backgroundColor: '#f8f9fa' }}>
                      <TypingIndicator show={showTyping} />
                    </Paper>
                    <Transition mounted={chatProgress > 0} transition="slide-down" duration={300}>
                      {(styles) => (
                        <Progress
                          value={chatProgress}
                          color="pink"
                          size="sm"
                          radius="xl"
                          style={styles}
                        />
                      )}
                    </Transition>
                  </Stack>
                </Group>
              )}
            </Stack>
          </ScrollArea>

          <Stack gap="sm" mt="md">
            <Accordion variant="separated" radius="md">
              <Accordion.Item value="quick-prompts">
                <Accordion.Control icon={<IconSparkles size={16} />}>
                  <Text size="sm" fw={500}>Quick Prompts</Text>
                </Accordion.Control>
                <Accordion.Panel>
                  <Group gap="xs">
                    {quickPrompts.map((prompt) => (
                      <Tooltip key={prompt} label={`Click to use: "${prompt}"`} position="top">
                        <Badge
                          variant="light"
                          color="pink"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleQuickPrompt(prompt)}
                          leftSection={<IconMessage size={12} />}
                        >
                          {prompt}
                        </Badge>
                      </Tooltip>
                    ))}
                  </Group>
                </Accordion.Panel>
              </Accordion.Item>
            </Accordion>

            <Group>
              <TextInput
                placeholder="Ask me anything about dating..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
                disabled={loading}
                style={{ flex: 1 }}
                rightSection={
                  input.trim() && (
                    <Tooltip label="Send message" position="top">
                      <ActionIcon
                        size="sm"
                        variant="subtle"
                        color="pink"
                        onClick={handleSendMessage}
                        disabled={loading}
                      >
                        <IconSend size={16} />
                      </ActionIcon>
                    </Tooltip>
                  )
                }
              />
              <ActionIcon
                size="lg"
                variant="filled"
                color="pink"
                onClick={handleSendMessage}
                disabled={loading || !input.trim()}
                style={{
                  background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                  border: 'none',
                }}
              >
                <IconHeart size={18} />
              </ActionIcon>
            </Group>
          </Stack>
        </Stack>
      </Card>
    </Container>
  );
}

export default AIChat;
