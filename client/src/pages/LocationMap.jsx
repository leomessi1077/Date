import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import {
  Container,
  Title,
  Text,
  Stack,
  Card,
  Button,
  Group,
  Badge,
  Loader,
  Center,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconMapPin, IconRefresh } from '@tabler/icons-react';
import axios from 'axios';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const mapContainerStyle = {
  width: '100%',
  height: '500px',
  borderRadius: '8px',
};

const defaultCenter = {
  lat: 28.7041,
  lng: 77.1025,
};

function LocationMap() {
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      notifications.show({
        title: 'Error',
        message: 'Geolocation is not supported by your browser',
        color: 'red',
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await updateLocation(latitude, longitude);
        await fetchNearbyUsers(latitude, longitude);
      },
      (error) => {
        // Handle different geolocation errors gracefully
        if (error.code === 1) {
          // User denied the request for Geolocation
          console.log('Location access denied by user');
          // Don't show error notification for user denial
        } else if (error.code === 2) {
          // Location unavailable
          notifications.show({
            title: 'Location Unavailable',
            message: 'Unable to retrieve your location',
            color: 'orange',
          });
        } else {
          // Timeout or other error
          notifications.show({
            title: 'Error',
            message: 'Failed to get your location',
            color: 'red',
          });
        }
        setLoading(false);
      }
    );
  };

  const updateLocation = async (latitude, longitude) => {
    try {
      setUpdating(true);
      const response = await axios.post('/api/location/update', {
        latitude,
        longitude,
      });
      setUserLocation(response.data.location);
      notifications.show({
        title: 'Success',
        message: 'Location updated successfully!',
        color: 'green',
      });
    } catch (error) {
      console.error('Update location error:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to update location',
        color: 'red',
      });
    } finally {
      setUpdating(false);
      setLoading(false);
    }
  };

  const fetchNearbyUsers = async (latitude, longitude) => {
    try {
      const response = await axios.get('/api/location/nearby', {
        params: {
          latitude,
          longitude,
          radius: 10000, // 10km
        },
      });
      setNearbyUsers(response.data.nearbyUsers || []);
    } catch (error) {
      console.error('Fetch nearby users error:', error);
    }
  };

  const onLoad = useCallback((map) => {
    // Map loaded
  }, []);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <Container size="md" py="xl">
        <Card withBorder p="xl">
          <Center>
            <Stack align="center" gap="md">
              <IconMapPin size={48} color="#e91e63" />
              <Title order={3}>Google Maps API Key Required</Title>
              <Text ta="center" c="dimmed">
                Please configure VITE_GOOGLE_MAPS_API_KEY in your environment variables
              </Text>
            </Stack>
          </Center>
        </Card>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={2}>Nearby Users</Title>
          <Button
            leftSection={<IconRefresh size={16} />}
            onClick={getUserLocation}
            loading={loading || updating}
          >
            Refresh Location
          </Button>
        </Group>

        {loading ? (
          <Center h="500px">
            <Loader size="lg" />
          </Center>
        ) : userLocation ? (
          <>
            <Card withBorder p="md">
              <Group gap="xs">
                <IconMapPin size={20} color="#e91e63" />
                <div>
                  <Text fw={600}>Your Location</Text>
                  <Text size="sm" c="dimmed">
                    {userLocation.address || 'Address not available'}
                  </Text>
                </div>
              </Group>
            </Card>

            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={userLocation.coordinates}
                zoom={12}
                onLoad={onLoad}
              >
                {/* User's location marker */}
                <Marker
                  position={userLocation.coordinates}
                  icon={{
                    path: window.google?.maps?.SymbolPath?.CIRCLE,
                    scale: 10,
                    fillColor: '#e91e63',
                    fillOpacity: 1,
                    strokeColor: '#fff',
                    strokeWeight: 3,
                  }}
                  title="Your Location"
                />

                {/* Nearby users markers */}
                {nearbyUsers.map((user) => (
                  <Marker
                    key={user._id}
                    position={{
                      lat: user.coordinates.latitude,
                      lng: user.coordinates.longitude,
                    }}
                    onClick={() => setSelectedUser(user)}
                    title={user.name}
                  />
                ))}

                {/* Info window for selected user */}
                {selectedUser && (
                  <InfoWindow
                    position={{
                      lat: selectedUser.coordinates.latitude,
                      lng: selectedUser.coordinates.longitude,
                    }}
                    onCloseClick={() => setSelectedUser(null)}
                  >
                    <div>
                      <Text fw={600}>{selectedUser.name}</Text>
                      <Badge size="sm" mt={4}>
                        {Math.round(selectedUser.distance)}m away
                      </Badge>
                      {selectedUser.avatar && (
                        <img
                          src={`${import.meta.env.VITE_API_URL || ''}/uploads/avatars/${selectedUser.avatar}`}
                          alt={selectedUser.name}
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            marginTop: '8px',
                          }}
                        />
                      )}
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </LoadScript>

            <Card withBorder p="md">
              <Text fw={600} mb="md">
                Nearby Users ({nearbyUsers.length})
              </Text>
              {nearbyUsers.length > 0 ? (
                <Stack gap="xs">
                  {nearbyUsers.map((user) => (
                    <Group key={user._id} justify="space-between" p="xs">
                      <Group>
                        {user.avatar && (
                          <img
                            src={`${import.meta.env.VITE_API_URL || ''}/uploads/avatars/${user.avatar}`}
                            alt={user.name}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                            }}
                          />
                        )}
                        <div>
                          <Text fw={500}>{user.name}</Text>
                          {user.address && (
                            <Text size="xs" c="dimmed">
                              {user.address}
                            </Text>
                          )}
                        </div>
                      </Group>
                      <Badge color="pink">
                        {Math.round(user.distance)}m
                      </Badge>
                    </Group>
                  ))}
                </Stack>
              ) : (
                <Text c="dimmed" ta="center" py="md">
                  No users found nearby
                </Text>
              )}
            </Card>
          </>
        ) : (
          <Card withBorder p="xl">
            <Center>
              <Stack align="center" gap="md">
                <IconMapPin size={48} color="#e91e63" />
                <Title order={3}>Enable Location Access</Title>
                <Text ta="center" c="dimmed">
                  Please allow location access to see nearby users
                </Text>
                <Button onClick={getUserLocation}>
                  Enable Location
                </Button>
              </Stack>
            </Center>
          </Card>
        )}
      </Stack>
    </Container>
  );
}

export default LocationMap;

