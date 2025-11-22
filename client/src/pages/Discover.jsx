import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Card,
  Image,
  Text,
  Button,
  Group,
  Badge,
  Stack,
  Select,
  SimpleGrid,
  ActionIcon,
  Avatar,
  Modal,
  Box,
  Loader,
  Center,
} from '@mantine/core';
import { IconHeart, IconX, IconMapPin, IconInfoCircle, IconSparkles } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

function Discover() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matchScore, setMatchScore] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  useEffect(() => {
    if (!selectedUser) {
      setMatchScore(null);
    }
  }, [selectedUser]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/users/discover', {
        params: { filter },
      });
      setUsers(response.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load users',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateMatch = async (matchUser) => {
    try {
      setAnalyzing(true);
      const response = await axios.post('/api/ai/match-score', {
        userProfile: currentUser,
        matchProfile: matchUser,
      });
      setMatchScore(response.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to calculate match score',
        color: 'red',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendRequest = async (userId) => {
    try {
      await axios.post('/api/requests/send', { recipientId: userId });
      notifications.show({
        title: 'Success',
        message: 'Connection request sent!',
        color: 'green',
      });
      setUsers(users.filter((u) => u._id !== userId));
      setSelectedUser(null);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to send request',
        color: 'red',
      });
    }
  };

  const handleSkip = (userId) => {
    setUsers(users.filter((u) => u._id !== userId));
  };

  if (loading) {
    return (
      <Center h="60vh">
        <Stack align="center" gap="md">
          <Loader size="xl" color="pink" />
          <Text c="dimmed">Finding your perfect match... 💕</Text>
        </Stack>
      </Center>
    );
  }

  return (
    <Box style={{ minHeight: '100vh', padding: '2rem 0' }}>
      <Container size="xl" py="xl">
        <Card
          shadow="lg"
          padding="xl"
          radius="xl"
          mb="xl"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fff5f8 100%)',
            border: '1px solid rgba(230, 73, 128, 0.1)',
          }}
        >
          <Group justify="space-between" align="center">
            <Group gap="xs">
              <IconSparkles size={28} color="#f06595" />
              <Title
                order={1}
                style={{
                  background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Discover People 💕
              </Title>
            </Group>
            <Select
              placeholder="Filter by preference"
              value={filter}
              onChange={setFilter}
              data={[
                { value: 'all', label: 'All' },
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
              w={200}
              radius="xl"
            />
          </Group>
        </Card>

        {users.length === 0 && !loading ? (
          <Card
            padding="xl"
            radius="xl"
            shadow="lg"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #fff5f8 100%)',
              border: '1px solid rgba(230, 73, 128, 0.1)',
            }}
          >
            <Center>
              <Stack align="center" gap="md">
                <IconHeart size={64} color="#f06595" style={{ opacity: 0.5 }} />
                <Text ta="center" c="dimmed" size="lg" fw={500}>
                  No more users to show 💔
                </Text>
                <Text ta="center" c="dimmed" size="sm">
                  Check back later for new matches!
                </Text>
              </Stack>
            </Center>
          </Card>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl">
            {users.map((user) => (
              <Card
                key={user._id}
                shadow="lg"
                padding="lg"
                radius="xl"
                withBorder
                style={{
                  background: 'white',
                  border: '1px solid rgba(230, 73, 128, 0.1)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(230, 73, 128, 0.25)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '';
                }}
              >
                <Card.Section>
                  <Box
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Image
                      src={
                        user.avatar
                          ? `${import.meta.env.VITE_API_URL || ''}/uploads/avatars/${user.avatar}`
                          : 'https://via.placeholder.com/300'
                      }
                      height={280}
                      alt={user.name}
                      style={{
                        objectFit: 'cover',
                        background: 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)',
                      }}
                    />
                    <Box
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: 'rgba(255, 255, 255, 0.9)',
                        borderRadius: '50%',
                        padding: '8px',
                        backdropFilter: 'blur(10px)',
                      }}
                    >
                      <IconHeart size={20} color="#f06595" />
                    </Box>
                    {user.sharedInterestsCount > 0 && (
                      <Badge
                        color="pink"
                        variant="filled"
                        style={{
                          position: 'absolute',
                          bottom: '12px',
                          left: '12px',
                          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                        }}
                      >
                        {user.sharedInterestsCount} Shared Interests
                      </Badge>
                    )}
                  </Box>
                </Card.Section>

                <Group justify="space-between" mt="md" mb="xs">
                  <div>
                    <Text
                      fw={700}
                      size="xl"
                      style={{
                        background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      {user.name}
                      {user.age && `, ${user.age}`}
                    </Text>
                    {user.location && (
                      <Group gap={5} mt={4}>
                        <IconMapPin size={16} color="#f06595" />
                        <Text size="sm" c="dimmed" fw={500}>
                          {user.location}
                        </Text>
                      </Group>
                    )}
                  </div>
                </Group>

                <Text size="sm" c="dimmed" lineClamp={3} mb="md" lh={1.6}>
                  {user.bio || 'No bio available'}
                </Text>

                {user.interests && user.interests.length > 0 && (
                  <Group gap={5} mb="md" wrap="wrap">
                    {user.interests.slice(0, 3).map((interest) => (
                      <Badge
                        key={interest}
                        size="sm"
                        style={{
                          background: 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)',
                          color: '#f06595',
                          border: '1px solid rgba(230, 73, 128, 0.2)',
                        }}
                      >
                        {interest}
                      </Badge>
                    ))}
                    {user.interests.length > 3 && (
                      <Badge
                        size="sm"
                        style={{
                          background: 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)',
                          color: '#f06595',
                          border: '1px solid rgba(230, 73, 128, 0.2)',
                        }}
                      >
                        +{user.interests.length - 3}
                      </Badge>
                    )}
                  </Group>
                )}

                <Group grow mt="md">
                  <Button
                    variant="outline"
                    radius="xl"
                    size="md"
                    leftSection={<IconX size={18} />}
                    onClick={() => handleSkip(user._id)}
                    style={{
                      borderColor: '#e0e0e0',
                      color: '#666',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#f06595';
                      e.currentTarget.style.color = '#f06595';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#e0e0e0';
                      e.currentTarget.style.color = '#666';
                    }}
                  >
                    Skip
                  </Button>
                  <Button
                    radius="xl"
                    size="md"
                    leftSection={<IconHeart size={18} />}
                    onClick={() => handleSendRequest(user._id)}
                    style={{
                      background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                      border: 'none',
                      fontWeight: 600,
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(230, 73, 128, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    Connect 💖
                  </Button>
                </Group>

                <Button
                  variant="subtle"
                  fullWidth
                  mt="xs"
                  radius="xl"
                  size="sm"
                  leftSection={<IconInfoCircle size={16} />}
                  onClick={() => setSelectedUser(user)}
                  style={{
                    color: '#f06595',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#fff0f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  View Full Profile
                </Button>
              </Card>
            ))}
          </SimpleGrid>
        )}

        <Modal
          opened={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title={
            <Group gap="xs">
              <IconHeart size={20} color="#f06595" />
              <Text
                fw={700}
                style={{
                  background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Profile Details 💕
              </Text>
            </Group>
          }
          size="md"
          radius="xl"
          styles={{
            content: {
              background: 'linear-gradient(135deg, #ffffff 0%, #fff5f8 100%)',
            },
          }}
        >
          {selectedUser && (
            <Stack>
              <Group>
                <Avatar src={selectedUser.avatar} size="xl" radius="xl" />
                <div>
                  <Text size="xl" fw={700}>
                    {selectedUser.name}
                  </Text>
                  <Text c="dimmed">{selectedUser.age || '??'} years old</Text>
                  {selectedUser.location && (
                    <Group gap={5}>
                      <IconMapPin size={16} />
                      <Text size="sm">{selectedUser.location}</Text>
                    </Group>
                  )}
                </div>
              </Group>

              <div>
                <Text fw={500} mb="xs">
                  About
                </Text>
                <Text size="sm" c="dimmed">
                  {selectedUser.bio || 'No bio available'}
                </Text>
              </div>

              {selectedUser.interests && selectedUser.interests.length > 0 && (
                <div>
                  <Text fw={500} mb="xs">
                    Interests
                  </Text>
                  <Group gap={5}>
                    {selectedUser.interests.map((interest) => (
                      <Badge key={interest} variant="light">
                        {interest}
                      </Badge>
                    ))}
                  </Group>
                </div>
              )}

              {/* AI Match Score Section */}
              <Card withBorder radius="md" p="md" style={{ borderColor: '#f06595' }}>
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <IconSparkles size={20} color="#f06595" />
                      <Text fw={600}>AI Compatibility</Text>
                    </Group>
                    {!matchScore && (
                      <Button
                        size="xs"
                        variant="light"
                        color="pink"
                        onClick={() => calculateMatch(selectedUser)}
                        loading={analyzing}
                      >
                        Analyze
                      </Button>
                    )}
                  </Group>

                  {matchScore && (
                    <Box>
                      <Group align="flex-end" mb="xs">
                        <Text size="3rem" fw={800} lh={1} c="pink">
                          {matchScore.score}%
                        </Text>
                        <Text size="sm" c="dimmed" mb={5}>match</Text>
                      </Group>
                      <Text size="sm">{matchScore.reason}</Text>
                    </Box>
                  )}
                </Stack>
              </Card>

              <Group grow mt="xl">
                <Button
                  variant="outline"
                  onClick={() => setSelectedUser(null)}
                  radius="xl"
                  color="pink"
                >
                  Close
                </Button>
                <Button
                  radius="xl"
                  leftSection={<IconHeart size={18} />}
                  onClick={() => handleSendRequest(selectedUser._id)}
                  style={{
                    background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  Send Request 💖
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>
      </Container>
    </Box>
  );
}

export default Discover;

