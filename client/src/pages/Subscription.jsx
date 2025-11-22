import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Stack,
  Card,
  Button,
  Badge,
  Group,
  List,
  Center,
  Loader,
  Modal,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconCrown, IconStar, IconTrophy, IconShieldCheck } from '@tabler/icons-react';
import { loadRazorpay } from '../utils/razorpay';
import axios from 'axios';

function Subscription() {
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [modalOpened, setModalOpened] = useState(false);

  useEffect(() => {
    fetchPlans();
    fetchSubscription();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get('/api/payments/plans');
      setPlans(response.data.plans);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    }
  };

  const fetchSubscription = async () => {
    try {
      const response = await axios.get('/api/payments/my-subscription');
      setCurrentSubscription(response.data.subscription);
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    }
  };

  const handlePurchase = async (planName) => {
    setSelectedPlan(planName);
    setModalOpened(true);

    try {
      setLoading(true);

      // Create order
      const orderResponse = await axios.post('/api/payments/create-order', {
        plan: planName,
      });

      const { orderId, amount, currency, key, demoMode } = orderResponse.data;

      // DEMO MODE: Show simple confirmation dialog
      if (demoMode) {
        const confirmed = window.confirm(
          `🎉 DEMO MODE\n\n` +
          `Subscribe to ${planName.toUpperCase()} plan?\n` +
          `Amount: ₹${amount / 100}\n\n` +
          `This is a test payment - no real money will be charged.\n` +
          `Click OK to activate subscription.`
        );

        if (confirmed) {
          try {
            // Auto-verify demo payment
            await axios.post('/api/payments/verify-payment', {
              razorpay_order_id: orderId,
              razorpay_payment_id: `demo_pay_${Date.now()}`,
              razorpay_signature: 'DEMO_SIGNATURE',
              plan: planName,
            });

            notifications.show({
              title: 'Success! (Demo Mode)',
              message: 'Subscription activated successfully!',
              color: 'green',
            });

            fetchSubscription();
          } catch (error) {
            notifications.show({
              title: 'Error',
              message: 'Payment verification failed',
              color: 'red',
            });
          }
        }

        setModalOpened(false);
        setLoading(false);
        return;
      }

      // REAL MODE: Use Razorpay checkout
      await loadRazorpay();

      const options = {
        key: key,
        amount: amount,
        currency: currency,
        name: 'LoveConnect',
        description: `Subscribe to ${planName} plan`,
        order_id: orderId,
        handler: async function (response) {
          try {
            await axios.post('/api/payments/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan: planName,
            });

            notifications.show({
              title: 'Success!',
              message: 'Subscription activated successfully!',
              color: 'green',
            });

            setModalOpened(false);
            fetchSubscription();
          } catch (error) {
            notifications.show({
              title: 'Error',
              message: 'Payment verification failed',
              color: 'red',
            });
          }
        },
        prefill: {
          name: 'User',
          email: 'user@example.com',
          contact: '+919999999999',
        },
        theme: {
          color: '#e91e63',
        },
        modal: {
          ondismiss: function () {
            setModalOpened(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        notifications.show({
          title: 'Payment Failed',
          message: response.error.description,
          color: 'red',
        });
        setModalOpened(false);
      });

      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to initiate payment',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    try {
      await axios.post('/api/payments/cancel-subscription');
      notifications.show({
        title: 'Success',
        message: 'Subscription cancelled successfully',
        color: 'green',
      });
      fetchSubscription();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to cancel subscription',
        color: 'red',
      });
    }
  };

  const getPlanIcon = (planName) => {
    switch (planName) {
      case 'basic':
        return <IconCheck size={24} />;
      case 'premium':
        return <IconStar size={24} />;
      case 'gold':
        return <IconTrophy size={24} />;
      default:
        return null;
    }
  };

  const getPlanColor = (planName) => {
    switch (planName) {
      case 'basic':
        return 'blue';
      case 'premium':
        return 'pink';
      case 'gold':
        return 'yellow';
      default:
        return 'gray';
    }
  };

  if (!plans) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Title order={2}>Subscription Plans</Title>

        {currentSubscription && currentSubscription.isActive && (
          <Card withBorder p="md" bg="pink.1">
            <Group justify="space-between">
              <div>
                <Text fw={600} size="lg">
                  Current Plan: {currentSubscription.plan.charAt(0).toUpperCase() + currentSubscription.plan.slice(1)}
                </Text>
                <Text size="sm" c="dimmed">
                  Expires: {new Date(currentSubscription.endDate).toLocaleDateString()}
                </Text>
              </div>
              {currentSubscription.autoRenew && (
                <Button
                  variant="outline"
                  color="red"
                  onClick={handleCancelSubscription}
                >
                  Cancel Subscription
                </Button>
              )}
            </Group>
          </Card>
        )}

        <Group grow align="stretch">
          {Object.entries(plans).map(([planName, planDetails]) => (
            <Card
              key={planName}
              shadow="sm"
              padding="lg"
              radius="md"
              withBorder
              style={{
                border: currentSubscription?.plan === planName ? '2px solid #e91e63' : undefined,
              }}
            >
              <Stack gap="md">
                <Group justify="center">
                  <Badge
                    color={getPlanColor(planName)}
                    size="xl"
                    variant="filled"
                    leftSection={getPlanIcon(planName)}
                  >
                    {planDetails.name}
                  </Badge>
                </Group>

                <Center>
                  <Title order={2}>
                    ₹{planDetails.price}
                    <Text span size="sm" c="dimmed">
                      /month
                    </Text>
                  </Title>
                </Center>

                <List
                  spacing="xs"
                  size="sm"
                  center
                  icon={<IconCheck size={16} />}
                >
                  {planDetails.features.map((feature, idx) => (
                    <List.Item key={idx}>{feature}</List.Item>
                  ))}
                </List>

                <Button
                  fullWidth
                  mt="auto"
                  color={planName === 'premium' ? 'pink' : getPlanColor(planName)}
                  variant={currentSubscription?.plan === planName ? 'outline' : 'filled'}
                  disabled={
                    loading ||
                    (currentSubscription?.plan === planName && currentSubscription?.isActive)
                  }
                  onClick={() => handlePurchase(planName)}
                  leftSection={<IconCrown size={20} />}
                >
                  {currentSubscription?.plan === planName && currentSubscription?.isActive
                    ? 'Current Plan'
                    : 'Subscribe Now'}
                </Button>
              </Stack>
            </Card>
          ))}
        </Group>

        <Card withBorder p="md" bg="gray.0">
          <Group gap="xs">
            <IconShieldCheck size={24} color="#e91e63" />
            <Text size="sm">
              All payments are secured by Razorpay. Your payment information is encrypted and safe.
            </Text>
          </Group>
        </Card>
      </Stack>
    </Container>
  );
}

export default Subscription;

