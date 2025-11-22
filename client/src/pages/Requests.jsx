import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Tabs,
  Card,
  Group,
  Avatar,
  Text,
  Button,
  Stack,
  Badge,
} from '@mantine/core';
import { IconCheck, IconX, IconHeart, IconClock } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import axios from 'axios';

function Requests() {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const [receivedRes, sentRes] = await Promise.all([
        axios.get('/api/requests/received'),
        axios.get('/api/requests/sent'),
      ]);
      setReceived(receivedRes.data);
      setSent(sentRes.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load requests',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      await axios.post(`/api/requests/${requestId}/accept`);
      notifications.show({
        title: 'Success',
        message: 'Request accepted! You can now chat.',
        color: 'green',
      });
      fetchRequests();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to accept request',
        color: 'red',
      });
    }
  };

  const handleReject = async (requestId) => {
    try {
      await axios.post(`/api/requests/${requestId}/reject`);
      notifications.show({
        title: 'Request Rejected',
        message: 'Request has been rejected',
        color: 'blue',
      });
      fetchRequests();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to reject request',
        color: 'red',
      });
    }
  };

  const handleCancel = async (requestId) => {
    try {
      await axios.delete(`/api/requests/${requestId}`);
      notifications.show({
        title: 'Request Cancelled',
        message: 'Request has been cancelled',
        color: 'blue',
      });
      fetchRequests();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to cancel request',
        color: 'red',
      });
    }
  };

  return (
    <Container size="md" py="xl">
      <Title order={2} mb="xl">
        Connection Requests
      </Title>

      <Tabs defaultValue="received">
        <Tabs.List>
          <Tabs.Tab value="received" leftSection={<IconHeart size={16} />}>
            Received ({received.length})
          </Tabs.Tab>
          <Tabs.Tab value="sent" leftSection={<IconClock size={16} />}>
            Sent ({sent.length})
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="received" pt="xl">
          {received.length === 0 ? (
            <Card padding="xl" radius="md" withBorder>
              <Text ta="center" c="dimmed">
                No pending requests
              </Text>
            </Card>
          ) : (
            <Stack>
              {received.map((request) => (
                <Card key={request._id} shadow="sm" padding="lg" radius="md" withBorder>
                  <Group justify="space-between">
                    <Group>
                      <Avatar src={request.sender.avatar} size="lg" radius="xl" />
                      <div>
                        <Text fw={500}>{request.sender.name}</Text>
                        <Text size="sm" c="dimmed">
                          {request.sender.bio?.substring(0, 50)}...
                        </Text>
                        <Group gap={5} mt={5}>
                          {request.sender.interests?.slice(0, 2).map((interest) => (
                            <Badge key={interest} size="sm" variant="light">
                              {interest}
                            </Badge>
                          ))}
                        </Group>
                      </div>
                    </Group>
                    <Group>
                      <Button
                        variant="outline"
                        color="red"
                        leftSection={<IconX size={16} />}
                        onClick={() => handleReject(request._id)}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="filled"
                        color="green"
                        leftSection={<IconCheck size={16} />}
                        onClick={() => handleAccept(request._id)}
                      >
                        Accept
                      </Button>
                    </Group>
                  </Group>
                </Card>
              ))}
            </Stack>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="sent" pt="xl">
          {sent.length === 0 ? (
            <Card padding="xl" radius="md" withBorder>
              <Text ta="center" c="dimmed">
                No sent requests
              </Text>
            </Card>
          ) : (
            <Stack>
              {sent.map((request) => (
                <Card key={request._id} shadow="sm" padding="lg" radius="md" withBorder>
                  <Group justify="space-between">
                    <Group>
                      <Avatar src={request.recipient.avatar} size="lg" radius="xl" />
                      <div>
                        <Text fw={500}>{request.recipient.name}</Text>
                        <Text size="sm" c="dimmed">
                          {request.status === 'pending' ? 'Pending' : 'Accepted'}
                        </Text>
                      </div>
                    </Group>
                    {request.status === 'pending' && (
                      <Button
                        variant="outline"
                        color="red"
                        onClick={() => handleCancel(request._id)}
                      >
                        Cancel Request
                      </Button>
                    )}
                  </Group>
                </Card>
              ))}
            </Stack>
          )}
        </Tabs.Panel>
      </Tabs>
    </Container>
  );
}

export default Requests;

