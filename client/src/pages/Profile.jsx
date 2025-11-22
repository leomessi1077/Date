import { useState } from 'react';
import {
  Container,
  Card,
  Title,
  Text,
  Button,
  Stack,
  Group,
  Avatar,
  Badge,
  Textarea,
  TextInput,
  MultiSelect,
  FileButton,
  ActionIcon,
  Select,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconCamera, IconLogout, IconEdit } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const form = useForm({
    initialValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      lookingFor: user?.lookingFor || '',
      interests: user?.interests || [],
      location: user?.location || '',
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

  const handleUpdateProfile = async (values) => {
    try {
      const formData = new FormData();
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      formData.append('name', values.name);
      formData.append('bio', values.bio);
      formData.append('lookingFor', values.lookingFor);
      formData.append('interests', JSON.stringify(values.interests));
      formData.append('location', values.location);

      const response = await axios.put('/api/profile/update', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      updateUser(response.data);
      setEditing(false);
      setAvatarFile(null);
      setAvatarPreview(null);
      notifications.show({
        title: 'Success',
        message: 'Profile updated successfully!',
        color: 'green',
      });
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to update profile',
        color: 'red',
      });
    }
  };

  const interestOptions = [
    'Travel', 'Music', 'Movies', 'Sports', 'Reading', 'Cooking',
    'Photography', 'Art', 'Gaming', 'Fitness', 'Dancing', 'Yoga',
    'Technology', 'Fashion', 'Food', 'Nature', 'Pets', 'Adventure'
  ];

  return (
    <Container size="md" py="xl">
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="xl">
          <Title order={2}>My Profile</Title>
          <Group>
            {!editing ? (
              <Button
                leftSection={<IconEdit size={16} />}
                onClick={() => setEditing(true)}
              >
                Edit Profile
              </Button>
            ) : (
              <Group>
                <Button variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={() => form.onSubmit(handleUpdateProfile)()}>
                  Save Changes
                </Button>
              </Group>
            )}
            <Button
              variant="outline"
              color="red"
              leftSection={<IconLogout size={16} />}
              onClick={logout}
            >
              Logout
            </Button>
          </Group>
        </Group>

        <Stack>
          <Group justify="center">
            <div style={{ position: 'relative' }}>
              <Avatar
                src={avatarPreview || user?.avatar}
                size={120}
                radius={60}
                alt="Profile Picture"
              />
              {editing && (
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
              )}
            </div>
          </Group>

          {editing ? (
            <Stack>
              <TextInput
                label="Name"
                placeholder="Your name"
                {...form.getInputProps('name')}
              />

              <Textarea
                label="Bio"
                placeholder="Tell others about yourself..."
                minRows={4}
                {...form.getInputProps('bio')}
              />

              <Select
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
            </Stack>
          ) : (
            <Stack>
              <div>
                <Text fw={500} size="lg" mb="xs">
                  {user?.name}
                </Text>
                <Text c="dimmed" size="sm">
                  {user?.email || user?.phone}
                </Text>
              </div>

              {user?.bio && (
                <div>
                  <Text fw={500} mb="xs">
                    About
                  </Text>
                  <Text size="sm" c="dimmed">
                    {user.bio}
                  </Text>
                </div>
              )}

              {user?.location && (
                <div>
                  <Text fw={500} mb="xs">
                    Location
                  </Text>
                  <Text size="sm" c="dimmed">
                    {user.location}
                  </Text>
                </div>
              )}

              {user?.lookingFor && (
                <div>
                  <Text fw={500} mb="xs">
                    Looking For
                  </Text>
                  <Text size="sm" c="dimmed" tt="capitalize">
                    {user.lookingFor}
                  </Text>
                </div>
              )}

              {user?.interests && user.interests.length > 0 && (
                <div>
                  <Text fw={500} mb="xs">
                    Interests
                  </Text>
                  <Group gap={5}>
                    {user.interests.map((interest) => (
                      <Badge key={interest} variant="light">
                        {interest}
                      </Badge>
                    ))}
                  </Group>
                </div>
              )}
            </Stack>
          )}
        </Stack>
      </Card>
    </Container>
  );
}

export default Profile;

