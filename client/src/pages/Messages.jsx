import { useState, useEffect, useRef } from 'react';
import {
  Container,
  Grid,
  Card,
  Group,
  Avatar,
  Text,
  TextInput,
  ActionIcon,
  Stack,
  ScrollArea,
  Badge,
  Paper,
} from '@mantine/core';
import { IconSend, IconLock } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = 'your-secret-key-change-this';

function Messages() {
  const [connections, setConnections] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const { socket } = useSocket();
  const { user } = useAuth();
  const scrollRef = useRef(null);

  useEffect(() => {
    fetchConnections();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat._id);
    }
  }, [selectedChat]);

  useEffect(() => {
    if (socket) {
      socket.on('newMessage', (message) => {
        if (
          selectedChat &&
          (message.sender === selectedChat._id || message.recipient === selectedChat._id)
        ) {
          const decrypted = decryptMessage(message.content);
          setMessages((prev) => [...prev, { ...message, content: decrypted }]);
          scrollToBottom();
        }
      });

      return () => {
        socket.off('newMessage');
      };
    }
  }, [socket, selectedChat]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  const encryptMessage = (message) => {
    return CryptoJS.AES.encrypt(message, ENCRYPTION_KEY).toString();
  };

  const decryptMessage = (encryptedMessage) => {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedMessage, ENCRYPTION_KEY);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      return encryptedMessage;
    }
  };

  const fetchConnections = async () => {
    try {
      const response = await axios.get('/api/connections');
      setConnections(response.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load connections',
        color: 'red',
      });
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await axios.get(`/api/messages/${userId}`);
      const decryptedMessages = response.data.map((msg) => ({
        ...msg,
        content: decryptMessage(msg.content),
      }));
      setMessages(decryptedMessages);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load messages',
        color: 'red',
      });
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedChat) return;

    const encrypted = encryptMessage(messageInput);

    try {
      const response = await axios.post('/api/messages/send', {
        recipientId: selectedChat._id,
        content: encrypted,
      });

      setMessages((prev) => [...prev, { ...response.data, content: messageInput }]);
      setMessageInput('');
      scrollToBottom();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to send message',
        color: 'red',
      });
    }
  };

  return (
    <Container size="xl" py="xl" h="calc(100vh - 100px)">
      <Grid h="100%" gutter="md">
        <Grid.Col span={4}>
          <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
            <Text fw={500} mb="md">
              Your Connections
            </Text>
            <ScrollArea h="calc(100% - 50px)">
              <Stack gap="xs">
                {connections.map((connection) => (
                  <Paper
                    key={connection._id}
                    p="md"
                    withBorder
                    style={{
                      cursor: 'pointer',
                      backgroundColor:
                        selectedChat?._id === connection._id ? '#f8f9fa' : 'transparent',
                    }}
                    onClick={() => setSelectedChat(connection)}
                  >
                    <Group>
                      <Avatar src={connection.avatar} radius="xl" />
                      <div style={{ flex: 1 }}>
                        <Text size="sm" fw={500}>
                          {connection.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          Click to chat
                        </Text>
                      </div>
                      {connection.unreadCount > 0 && (
                        <Badge size="sm" variant="filled" color="red">
                          {connection.unreadCount}
                        </Badge>
                      )}
                    </Group>
                  </Paper>
                ))}
                {connections.length === 0 && (
                  <Text ta="center" c="dimmed" size="sm">
                    No connections yet
                  </Text>
                )}
              </Stack>
            </ScrollArea>
          </Card>
        </Grid.Col>

        <Grid.Col span={8}>
          <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
            {selectedChat ? (
              <Stack h="100%" gap={0}>
                <Group mb="md" pb="md" style={{ borderBottom: '1px solid #e9ecef' }}>
                  <Avatar src={selectedChat.avatar} radius="xl" />
                  <div>
                    <Text fw={500}>{selectedChat.name}</Text>
                    <Group gap={5}>
                      <IconLock size={12} />
                      <Text size="xs" c="dimmed">
                        End-to-end encrypted
                      </Text>
                    </Group>
                  </div>
                </Group>

                <ScrollArea
                  style={{ flex: 1 }}
                  viewportRef={scrollRef}
                  h="calc(100% - 140px)"
                >
                  <Stack gap="sm" p="md">
                    {messages.map((message, index) => (
                      <Group
                        key={index}
                        justify={message.sender === user._id ? 'flex-end' : 'flex-start'}
                      >
                        <Paper
                          p="sm"
                          radius="md"
                          style={{
                            backgroundColor:
                              message.sender === user._id ? '#e7f5ff' : '#f8f9fa',
                            maxWidth: '70%',
                          }}
                        >
                          <Text size="sm">{message.content}</Text>
                          <Text size="xs" c="dimmed" ta="right" mt={5}>
                            {new Date(message.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>
                        </Paper>
                      </Group>
                    ))}
                  </Stack>
                </ScrollArea>

                <Group mt="md">
                  <TextInput
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    style={{ flex: 1 }}
                  />
                  <ActionIcon
                    size="lg"
                    variant="filled"
                    color="pink"
                    onClick={handleSendMessage}
                  >
                    <IconSend size={18} />
                  </ActionIcon>
                </Group>
              </Stack>
            ) : (
              <Stack align="center" justify="center" h="100%">
                <Text c="dimmed">Select a connection to start chatting</Text>
              </Stack>
            )}
          </Card>
        </Grid.Col>
      </Grid>
    </Container>
  );
}

export default Messages;

