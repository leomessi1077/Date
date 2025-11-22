import { useState } from 'react';
import {
  Container,
  Paper,
  Title,
  Text,
  TextInput,
  Button,
  Stack,
  Divider,
  Center,
  PasswordInput,
  Tabs,
  PinInput,
  Group,
  Select,
  Box,
  Tooltip,
  Transition,
  Progress,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconMail, IconPhone, IconBrandGoogle, IconBrandWindows, IconInfoCircle, IconCheck } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Register() {
  const [activeTab, setActiveTab] = useState('email');
  const [otpSent, setOtpSent] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [registerProgress, setRegisterProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const emailForm = useForm({
    initialValues: {
      name: '',
      email: '',
      password: '',
      gender: '',
      dateOfBirth: '',
    },
    validate: {
      name: (value) => (value.length >= 2 ? null : 'Name must be at least 2 characters'),
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      password: (value) => (value.length >= 6 ? null : 'Password must be at least 6 characters'),
      gender: (value) => (value ? null : 'Please select your gender'),
    },
  });

  const phoneForm = useForm({
    initialValues: {
      name: '',
      phone: '',
      otp: '',
      gender: '',
      dateOfBirth: '',
    },
    validate: {
      name: (value) => (value.length >= 2 ? null : 'Name must be at least 2 characters'),
      phone: (value) => (value.length >= 10 ? null : 'Invalid phone number'),
      gender: (value) => (value ? null : 'Please select your gender'),
    },
  });

  const handleEmailRegister = async (values) => {
    setRegisterProgress(0);
    const progressInterval = setInterval(() => {
      setRegisterProgress((prev) => Math.min(prev + 20, 90));
    }, 300);

    try {
      await register(values);
      setRegisterProgress(100);
      setShowSuccess(true);
      setTimeout(() => {
        notifications.show({
          title: 'Success',
          message: 'Account created successfully!',
          color: 'green',
        });
        navigate('/');
      }, 1000);
    } catch (error) {
      clearInterval(progressInterval);
      setRegisterProgress(0);
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Registration failed',
        color: 'red',
      });
    } finally {
      clearInterval(progressInterval);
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
      await register({
        ...phoneForm.values,
        tempToken,
      });
      notifications.show({
        title: 'Success',
        message: 'Account created successfully!',
        color: 'green',
      });
      navigate('/');
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Registration failed',
        color: 'red',
      });
    }
  };

  const handleGoogleRegister = () => {
    window.location.href = '/api/auth/google';
  };

  const handleMicrosoftRegister = () => {
    window.location.href = '/api/auth/microsoft';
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
            💖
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
              💕 LoveConnect
            </Title>
            <Text size="lg" c="white" fw={500} style={{ opacity: 0.9 }}>
              Start Your Love Story ✨
            </Text>
          </Box>
        </Center>

        <Paper
          shadow="xl"
          p={40}
          radius="xl"
          style={{
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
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
          Create Account 💖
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
            <form onSubmit={emailForm.onSubmit(handleEmailRegister)}>
              <Stack>
                <Tooltip label="Enter your full name" position="top" withArrow>
                  <TextInput
                    required
                    label="Name"
                    placeholder="Your name"
                    leftSection={<IconInfoCircle size={16} />}
                    {...emailForm.getInputProps('name')}
                  />
                </Tooltip>
                <Tooltip label="We'll use this for account recovery" position="top" withArrow>
                  <TextInput
                    required
                    label="Email"
                    placeholder="your@email.com"
                    leftSection={<IconMail size={16} />}
                    {...emailForm.getInputProps('email')}
                  />
                </Tooltip>
                <Tooltip label="At least 6 characters for security" position="top" withArrow>
                  <PasswordInput
                    required
                    label="Password"
                    placeholder="Choose a strong password"
                    {...emailForm.getInputProps('password')}
                  />
                </Tooltip>
                <Tooltip label="This helps us match you better" position="top" withArrow>
                  <Select
                    required
                    label="Gender"
                    placeholder="Select gender"
                    leftSection={<IconInfoCircle size={16} />}
                    data={[
                      { value: 'male', label: 'Male' },
                      { value: 'female', label: 'Female' },
                      { value: 'other', label: 'Other' },
                    ]}
                    {...emailForm.getInputProps('gender')}
                  />
                </Tooltip>
                <Tooltip label="For age verification and better matches" position="top" withArrow>
                  <TextInput
                    type="date"
                    label="Date of Birth"
                    leftSection={<IconInfoCircle size={16} />}
                    {...emailForm.getInputProps('dateOfBirth')}
                  />
                </Tooltip>
                <Transition mounted={registerProgress > 0} transition="slide-down" duration={300}>
                  {(styles) => (
                    <Progress
                      value={registerProgress}
                      color="pink"
                      size="sm"
                      radius="xl"
                      style={styles}
                      mb="md"
                    />
                  )}
                </Transition>
                <Transition mounted={showSuccess} transition="scale" duration={500}>
                  {(styles) => (
                    <Center mb="md" style={styles}>
                      <IconCheck size={48} color="#40c057" />
                    </Center>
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
                  disabled={registerProgress > 0}
                >
                  {registerProgress > 0 ? 'Creating Account...' : 'Sign Up 💕'}
                </Button>
              </Stack>
            </form>
          </Tabs.Panel>

          <Tabs.Panel value="phone" pt="md">
            <Stack>
              <Tooltip label="Enter your full name" position="top" withArrow>
                <TextInput
                  required
                  label="Name"
                  placeholder="Your name"
                  leftSection={<IconInfoCircle size={16} />}
                  {...phoneForm.getInputProps('name')}
                  disabled={otpSent}
                />
              </Tooltip>
              <Tooltip label="We'll send a verification code to this number" position="top" withArrow>
                <TextInput
                  required
                  label="Phone Number"
                  placeholder="+1234567890"
                  leftSection={<IconPhone size={16} />}
                  {...phoneForm.getInputProps('phone')}
                  disabled={otpSent}
                />
              </Tooltip>
              <Tooltip label="This helps us match you better" position="top" withArrow>
                <Select
                  required
                  label="Gender"
                  placeholder="Select gender"
                  leftSection={<IconInfoCircle size={16} />}
                  data={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                  ]}
                  {...phoneForm.getInputProps('gender')}
                  disabled={otpSent}
                />
              </Tooltip>
              <Tooltip label="For age verification and better matches" position="top" withArrow>
                <TextInput
                  type="date"
                  label="Date of Birth"
                  leftSection={<IconInfoCircle size={16} />}
                  {...phoneForm.getInputProps('dateOfBirth')}
                  disabled={otpSent}
                />
              </Tooltip>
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
                      Verify & Sign Up 💖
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
          <Button
            variant="outline"
            leftSection={<IconBrandGoogle size={18} />}
            onClick={handleGoogleRegister}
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
          <Button
            variant="outline"
            leftSection={<IconBrandWindows size={18} />}
            onClick={handleMicrosoftRegister}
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
        </Group>

        <Text ta="center" mt="xl" size="sm" c="dimmed">
          Already have an account?{' '}
          <Text
            component="a"
            href="/login"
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
            Sign in 💕
          </Text>
        </Text>
      </Paper>
    </Container>
  </Box>
  );
}

export default Register;

