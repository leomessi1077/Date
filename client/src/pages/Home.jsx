import { Container, Title, Text, Card, Group, Badge, Button, SimpleGrid, Avatar, Box, Progress, Transition } from '@mantine/core';
import { IconHeart, IconMessage, IconUsers, IconSparkles, IconEye, IconUserCheck, IconHeartHandshake } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    profileViews: 0,
    connections: 0,
    matches: 0,
  });
  const [showStats, setShowStats] = useState(false);

  useEffect(() => {
    // Simulate loading stats with animation
    setTimeout(() => setShowStats(true), 500);
  }, []);

  const features = [
    {
      icon: IconUsers,
      title: 'Discover People',
      description: 'Browse through profiles and find your perfect match',
      action: () => navigate('/discover'),
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      emoji: '💕',
      delay: 0,
    },
    {
      icon: IconHeart,
      title: 'Connection Requests',
      description: 'See who wants to connect with you',
      action: () => navigate('/requests'),
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      emoji: '💖',
      delay: 200,
    },
    {
      icon: IconMessage,
      title: 'Messages',
      description: 'Chat with your connections',
      action: () => navigate('/messages'),
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      emoji: '💌',
      delay: 400,
    },
  ];

  const statCards = [
    {
      icon: IconEye,
      label: 'Profile Views',
      value: stats.profileViews,
      color: '#f06595',
      emoji: '👀',
    },
    {
      icon: IconUserCheck,
      label: 'Connections',
      value: stats.connections,
      color: '#e64980',
      emoji: '💑',
    },
    {
      icon: IconHeartHandshake,
      label: 'Matches',
      value: stats.matches,
      color: '#d6336c',
      emoji: '❤️',
    },
  ];

  return (
    <Box
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #fff0f6 0%, #ffeef4 50%, #ffeef8 100%)',
        padding: '2rem 0',
      }}
    >
      <Container size="lg" py="xl">
        <Transition mounted={showStats} transition="slide-up" duration={800}>
          {(styles) => (
            <Card
              shadow="xl"
              padding="xl"
              radius="xl"
              mb="xl"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #fff5f8 100%)',
                border: '1px solid rgba(230, 73, 128, 0.1)',
                ...styles,
              }}
            >
              <Group gap="md" mb="md">
                <Avatar
                  src={user?.avatar}
                  size={70}
                  radius="xl"
                  style={{
                    border: '4px solid #f06595',
                    boxShadow: '0 8px 25px rgba(230, 73, 128, 0.3)',
                    animation: 'pulse 3s ease-in-out infinite',
                  }}
                />
                <div style={{ flex: 1 }}>
                  <Title
                    order={2}
                    style={{
                      background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Welcome back, {user?.name}! 💕
                  </Title>
                  <Text c="dimmed" size="sm">
                    Ready to find your perfect match today?
                  </Text>
                </div>
              </Group>

              <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg" mt="xl">
                {statCards.map((stat, index) => (
                  <Transition
                    key={stat.label}
                    mounted={showStats}
                    transition="slide-up"
                    duration={600}
                    delay={index * 200}
                  >
                    {(styles) => (
                      <Box
                        style={{
                          textAlign: 'center',
                          padding: '2rem',
                          borderRadius: '20px',
                          background: 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)',
                          border: '2px solid rgba(230, 73, 128, 0.1)',
                          transition: 'all 0.3s ease',
                          cursor: 'pointer',
                          ...styles,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-8px)';
                          e.currentTarget.style.boxShadow = '0 12px 30px rgba(230, 73, 128, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <stat.icon size={32} color={stat.color} style={{ marginBottom: '1rem' }} />
                        <Text
                          size="3.5rem"
                          fw={900}
                          style={{
                            background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}dd 100%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            lineHeight: 1,
                            marginBottom: '0.5rem',
                          }}
                        >
                          {stat.value}
                        </Text>
                        <Text size="sm" c="dimmed" fw={600} mt="xs">
                          {stat.label} {stat.emoji}
                        </Text>
                      </Box>
                    )}
                  </Transition>
                ))}
              </SimpleGrid>
            </Card>
          )}
        </Transition>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
          {features.map((feature, index) => (
            <Transition
              key={feature.title}
              mounted={true}
              transition="slide-up"
              duration={600}
              delay={feature.delay}
            >
              {(styles) => (
                <Card
                  shadow="lg"
                  padding="xl"
                  radius="xl"
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #fff5f8 100%)',
                    border: '1px solid rgba(230, 73, 128, 0.1)',
                    cursor: 'pointer',
                    transition: 'all 0.4s ease',
                    ...styles,
                  }}
                  onClick={feature.action}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-12px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(230, 73, 128, 0.25)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(230, 73, 128, 0.15)';
                  }}
                >
                  <Box style={{ textAlign: 'center' }}>
                    <Box
                      style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: feature.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1.5rem',
                        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                      }}
                    >
                      <feature.icon size={36} color="white" />
                    </Box>

                    <Title order={3} mb="md" style={{ color: '#f06595' }}>
                      {feature.title} {feature.emoji}
                    </Title>

                    <Text size="sm" c="dimmed" mb="xl" style={{ lineHeight: 1.6 }}>
                      {feature.description}
                    </Text>

                    <Button
                      fullWidth
                      radius="xl"
                      size="md"
                      style={{
                        background: feature.gradient,
                        border: 'none',
                        fontWeight: 600,
                        transition: 'all 0.3s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      Get Started ✨
                    </Button>
                  </Box>
                </Card>
              )}
            </Transition>
          ))}
        </SimpleGrid>

        {/* Motivational quote */}
        <Transition mounted={showStats} transition="fade" duration={1000} delay={800}>
          {(styles) => (
            <Card
              shadow="sm"
              padding="xl"
              radius="xl"
              mt="xl"
              style={{
                background: 'linear-gradient(135deg, #f06595 0%, #e64980 50%, #d6336c 100%)',
                color: 'white',
                textAlign: 'center',
                ...styles,
              }}
            >
              <IconSparkles size={48} style={{ marginBottom: '1rem', opacity: 0.8 }} />
              <Text size="xl" fw={600} style={{ marginBottom: '0.5rem' }}>
                "Love is not about finding the perfect person, but about seeing an imperfect person perfectly."
              </Text>
              <Text size="sm" style={{ opacity: 0.9 }}>
                — Sam Keen
              </Text>
            </Card>
          )}
        </Transition>
      </Container>
    </Box>
  );
}

export default Home;
