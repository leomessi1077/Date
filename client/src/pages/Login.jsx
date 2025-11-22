import { useState } from 'react';
import {
  Container,
  Paper,
  Title,
  Text,
  TextInput,
  Button,
  Group,
  Stack,
  Divider,
  Center,
  PasswordInput,
  Tabs,
  PinInput,
  Box,
  Progress,
  Tooltip,
  Transition,
  Alert,
  Loader,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconMail, IconPhone, IconBrandGoogle, IconBrandWindows, IconInfoCircle, IconCheck, IconHeart, IconAlertCircle } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const [activeTab, setActiveTab] = useState('email');
  const [otpSent, setOtpSent] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [loginProgress, setLoginProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const emailForm = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      password: (value) => (value.length >= 6 ? null : 'Password must be at least 6 characters'),
    },
  });

  const phoneForm = useForm({
    initialValues: {
      phone: '',
      otp: '',
    },
    validate: {
      phone: (value) => (value.length >= 10 ? null : 'Invalid phone number'),
    },
  });

  const handleEmailLogin = async (values) => {
    try {
      await login(values);
      notifications.show({
        title: 'Success',
        message: 'Logged in successfully!',
        color: 'green',
      });
      navigate('/');
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Login failed',
        color: 'red',
      });
    }
  };

  const handleSendOTP = async () => {
    try {
      const response = await axios.post('/api/auth/send-otp', {
        phone: phoneForm.values.phone,
      });
      setTempToken(response.data.tempToken);
      setOtpSent(true);
      notifications.show({
        title: 'OTP Sent',
        message: 'Please check your phone for the OTP',
        color: 'blue',
      });
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to send OTP',
        color: 'red',
      });
    }
  };

  const handleVerifyOTP = async () => {
    try {
      await login({
        phone: phoneForm.values.phone,
        otp: phoneForm.values.otp,
        tempToken,
      });
      notifications.show({
        title: 'Success',
        message: 'Logged in successfully!',
        color: 'green',
      });
      navigate('/');
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Invalid OTP',
        color: 'red',
      });
    }
  };

  const handleGoogleLogin = () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    window.location.href = `${baseURL}/api/auth/google`;
  };

  const handleMicrosoftLogin = () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    window.location.href = `${baseURL}/api/auth/microsoft`;
  };

  return (
    <Box
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f06595 0%, #e64980 50%, #d6336c 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Animated hearts background */}
      <Box
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          opacity: 0.1,
        }}
      >
        {[...Array(5)].map((_, i) => (
          <Box
            key={i}
            style={{
              position: 'absolute',
              fontSize: '2rem',
              left: `${20 + i * 20}%`,
              top: `${10 + i * 15}%`,
              animation: `float ${3 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          >
            ❤️
          </Box>
        ))}
      </Box>

      <Container size={420} style={{ position: 'relative', zIndex: 1 }}>
        <Center mb="xl">
          <Box style={{ textAlign: 'center' }}>
            <Title
              order={1}
              style={{
                fontSize: '3rem',
                color: 'white',
                marginBottom: '0.5rem',
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
                animation: 'pulse 2s ease-in-out infinite',
              }}
            >
              ❤️ LoveConnect
            </Title>
            <Text size="lg" c="white" fw={500} style={{ opacity: 0.9 }}>
              Find Your Perfect Match ✨
            </Text>
          </Box>
        </Center>

        <Paper
          shadow="xl"
          p={40}
          radius="xl"
          style={{
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <Title
            order={2}
            ta="center"
            mb="xl"
            style={{
              background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '2rem',
            }}
          >
            Welcome Back 💕
          </Title>

          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tabs.List grow>
              <Tabs.Tab value="email" leftSection={<IconMail size={16} />}>
                Email
              </Tabs.Tab>
              <Tabs.Tab value="phone" leftSection={<IconPhone size={16} />}>
                Phone
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="email" pt="md">
              <form onSubmit={emailForm.onSubmit(handleEmailLogin)}>
                <Stack>
                  <TextInput
                    required
                    label="Email"
                    placeholder="your@email.com"
                    {...emailForm.getInputProps('email')}
                    rightSection={
                      emailForm.values.email && emailForm.isValid('email') ? (
                        <IconCheck size={16} color="#40c057" />
                      ) : null
                    }
                  />
                  <PasswordInput
                    required
                    label="Password"
                    placeholder="Your password"
                    {...emailForm.getInputProps('password')}
                    rightSection={
                      <Tooltip label="Password must be at least 6 characters">
                        <IconInfoCircle size={16} style={{ color: '#868e96' }} />
                      </Tooltip>
                    }
                  />

                  <Transition mounted={loginProgress > 0} transition="slide-down" duration={300}>
                    {(styles) => (
                      <Progress
                        value={loginProgress}
                        color="pink"
                        size="sm"
                        radius="xl"
                        style={styles}
                      />
                    )}
                  </Transition>

                  <Button
                    type="submit"
                    fullWidth
                    size="md"
                    radius="xl"
                    style={{
                      background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                      border: 'none',
                      fontWeight: 600,
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(230, 73, 128, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    Sign In ❤️
                  </Button>
                </Stack>
              </form>
            </Tabs.Panel>

            <Tabs.Panel value="phone" pt="md">
              <Stack>
                <TextInput
                  required
                  label="Phone Number"
                  placeholder="+1234567890"
                  {...phoneForm.getInputProps('phone')}
                  disabled={otpSent}
                />
                {!otpSent ? (
                  <Button
                    onClick={handleSendOTP}
                    fullWidth
                    size="md"
                    radius="xl"
                    style={{
                      background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                      border: 'none',
                      fontWeight: 600,
                    }}
                  >
                    Send OTP 📱
                  </Button>
                ) : (
                  <>
                    <Text size="sm" ta="center" c="dimmed" mb="md">
                      Enter the 6-digit code sent to your phone 💌
                    </Text>
                    <Center mb="md">
                      <PinInput
                        length={6}
                        type="number"
                        onChange={(value) => phoneForm.setFieldValue('otp', value)}
                        size="lg"
                        style={{
                          gap: '0.5rem',
                        }}
                      />
                    </Center>
                    <Group grow>
                      <Button
                        variant="outline"
                        onClick={() => setOtpSent(false)}
                        radius="xl"
                        color="pink"
                      >
                        Change Number
                      </Button>
                      <Button
                        onClick={handleVerifyOTP}
                        radius="xl"
                        style={{
                          background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                          border: 'none',
                          fontWeight: 600,
                        }}
                      >
                        Verify ✓
                      </Button>
                    </Group>
                  </>
                )}
              </Stack>
            </Tabs.Panel>
          </Tabs>

          <Divider
            label={
              <Text size="sm" c="dimmed" fw={500}>
                Or continue with
              </Text>
            }
            labelPosition="center"
            my="xl"
            color="pink.2"
          />

          <Group grow>
            <Tooltip label="Sign in with Google" position="top">
              <Button
                variant="outline"
                leftSection={<IconBrandGoogle size={18} />}
                onClick={handleGoogleLogin}
                radius="xl"
                size="md"
                style={{
                  borderColor: '#f06595',
                  color: '#f06595',
                  fontWeight: 600,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fff0f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                Google
              </Button>
            </Tooltip>
            <Tooltip label="Sign in with Microsoft" position="top">
              <Button
                variant="outline"
                leftSection={<IconBrandWindows size={18} />}
                onClick={handleMicrosoftLogin}
                radius="xl"
                size="md"
                style={{
                  borderColor: '#f06595',
                  color: '#f06595',
                  fontWeight: 600,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fff0f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                Microsoft
              </Button>
            </Tooltip>
          </Group>

          <Text ta="center" mt="xl" size="sm" c="dimmed">
            Don't have an account?{' '}
            <Text
              component="a"
              href="/register"
              style={{
                color: '#f06595',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.textDecoration = 'underline';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.textDecoration = 'none';
              }}
            >
              Sign up 💖
            </Text>
          </Text>
        </Paper>
      </Container>
    </Box>
  );
}

export default Login;

