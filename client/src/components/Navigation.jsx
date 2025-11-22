import { Stack, NavLink, Badge, Transition } from '@mantine/core';
import {
  IconHome,
  IconUsers,
  IconMessage,
  IconHeart,
  IconUser,
  IconRobot,
  IconCrown,
  IconMapPin
} from '@tabler/icons-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';

function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { socket } = useSocket();
  const [requestCount, setRequestCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);

  useEffect(() => {
    fetchCounts();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('newRequest', () => {
        setRequestCount((prev) => prev + 1);
      });

      socket.on('newMessage', () => {
        if (location.pathname !== '/messages') {
          setMessageCount((prev) => prev + 1);
        }
      });

      return () => {
        socket.off('newRequest');
        socket.off('newMessage');
      };
    }
  }, [socket, location]);

  const fetchCounts = async () => {
    try {
      const [requestsRes, messagesRes] = await Promise.all([
        axios.get('/api/requests/count').catch(() => ({ data: { count: 0 } })),
        axios.get('/api/messages/unread-count').catch(() => ({ data: { count: 0 } })),
      ]);
      setRequestCount(requestsRes.data?.count || 0);
      setMessageCount(messagesRes.data?.count || 0);
    } catch (error) {
      // Silently handle errors - set counts to 0
      setRequestCount(0);
      setMessageCount(0);
    }
  };

  const handleNavigate = (path) => {
    if (path === '/requests') {
      setRequestCount(0);
    } else if (path === '/messages') {
      setMessageCount(0);
    }
    navigate(path);
  };

  const navItems = [
    { icon: IconHome, label: 'Home', path: '/' },
    { icon: IconUsers, label: 'Discover', path: '/discover' },
    { icon: IconMessage, label: 'Messages', path: '/messages', badge: messageCount },
    { icon: IconHeart, label: 'Requests', path: '/requests', badge: requestCount },
    { icon: IconRobot, label: 'AI Chat', path: '/ai-chat' },
    { icon: IconMapPin, label: 'Location', path: '/location' },
    { icon: IconCrown, label: 'Subscription', path: '/subscription' },
    { icon: IconUser, label: 'Profile', path: '/profile' },
  ];

  return (
    <Stack gap="xs" p="md" h="100vh" justify="flex-start">
      {navItems.map((item, index) => (
        <Transition
          key={item.path}
          mounted={true}
          transition="slide-right"
          duration={400}
          delay={index * 100}
        >
          {(styles) => (
            <NavLink
              active={location.pathname === item.path}
              label={item.label}
              leftSection={<item.icon size={22} />}
              rightSection={
                item.badge > 0 ? (
                  <Badge
                    size="sm"
                    variant="filled"
                    style={{
                      background: 'linear-gradient(135deg, #f06595 0%, #e64980 100%)',
                      animation: 'pulse 2s ease-in-out infinite',
                      boxShadow: '0 2px 8px rgba(230, 73, 128, 0.3)',
                    }}
                  >
                    {item.badge}
                  </Badge>
                ) : null
              }
              onClick={() => handleNavigate(item.path)}
              style={{
                borderRadius: 16,
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                fontWeight: location.pathname === item.path ? 700 : 500,
                background: location.pathname === item.path
                  ? 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)'
                  : 'transparent',
                border: location.pathname === item.path
                  ? '2px solid rgba(240, 101, 149, 0.3)'
                  : 'none',
                boxShadow: location.pathname === item.path
                  ? '0 4px 20px rgba(230, 73, 128, 0.15)'
                  : 'none',
                transform: location.pathname === item.path ? 'scale(1.05)' : 'scale(1)',
                ...styles,
              }}
              onMouseEnter={(e) => {
                if (location.pathname !== item.path) {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)';
                  e.currentTarget.style.transform = 'translateX(8px) scale(1.02)';
                  e.currentTarget.style.boxShadow = '0 6px 25px rgba(230, 73, 128, 0.2)';
                }
              }}
              onMouseLeave={(e) => {
                if (location.pathname !== item.path) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.transform = 'translateX(0) scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
            />
          )}
        </Transition>
      ))}
    </Stack>
  );
}

export default Navigation;

