import { useState } from 'react';
import {
  Container,
  Paper,
  Title,
  Text,
  Button,
  Stack,
  Textarea,
  TextInput,
  Group,
  Avatar,
  FileButton,
  ActionIcon,
  Select,
  MultiSelect,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconCamera, IconUpload } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

function ProfileSetup() {
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user, updateUser } = useAuth();

  const form = useForm({
    initialValues: {
      bio: '',
      lookingFor: '',
      interests: [],
      location: '',
    },
    validate: {
      bio: (value) => (value.length >= 10 ? null : 'Bio must be at least 10 characters'),
      lookingFor: (value) => (value ? null : 'Please select what you are looking for'),
    },
  });

  const handleAvatarChange = (file) => {
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (values) => {
    if (!avatarFile) {
      notifications.show({
        title: 'Error',
        message: 'Please upload a profile picture',
        color: 'red',
      });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', avatarFile);
      formData.append('bio', values.bio);
      formData.append('lookingFor', values.lookingFor);
      formData.append('interests', JSON.stringify(values.interests));
      formData.append('location', values.location);

      const response = await axios.post('/api/profile/setup', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      updateUser(response.data);
      notifications.show({
        title: 'Success',
        message: 'Profile setup completed!',
        color: 'green',
      });
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to setup profile',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const interestOptions = [
    'Travel', 'Music', 'Movies', 'Sports', 'Reading', 'Cooking',
    'Photography', 'Art', 'Gaming', 'Fitness', 'Dancing', 'Yoga',
    'Technology', 'Fashion', 'Food', 'Nature', 'Pets', 'Adventure'
  ];

  return (
    <Container size={600} my={40}>
      <Paper withBorder shadow="md" p={40} radius="md">
        <Title order={2} ta="center" mb="md">
          Complete Your Profile
        </Title>
        <Text c="dimmed" ta="center" mb="xl">
          Let's make your profile stand out! Add a photo and tell us about yourself.
        </Text>

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <Group justify="center" mb="md">
              <div style={{ position: 'relative' }}>
                <Avatar
                  src={avatarPreview}
                  size={120}
                  radius={60}
                  alt="Profile Picture"
                />
                <FileButton onChange={handleAvatarChange} accept="image/png,image/jpeg">
                  {(props) => (
                    <ActionIcon
                      {...props}
                      size="lg"
                      radius="xl"
                      variant="filled"
                      color="pink"
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                      }}
                    >
                      <IconCamera size={20} />
                    </ActionIcon>
                  )}
                </FileButton>
              </div>
            </Group>

            <Textarea
              required
              label="Bio"
              placeholder="Tell others about yourself..."
              minRows={4}
              {...form.getInputProps('bio')}
            />

            <Select
              required
              label="Looking For"
              placeholder="What are you looking for?"
              data={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'both', label: 'Both' },
                { value: 'other', label: 'Other' },
              ]}
              {...form.getInputProps('lookingFor')}
            />

            <MultiSelect
              label="Interests"
              placeholder="Select your interests"
              data={interestOptions}
              searchable
              {...form.getInputProps('interests')}
            />

            <TextInput
              label="Location"
              placeholder="City, Country"
              {...form.getInputProps('location')}
            />

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={loading}
              leftSection={<IconUpload size={20} />}
            >
              Complete Profile
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}

export default ProfileSetup;

