import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { useAuth } from '../contexts/AuthContext';

function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      // Store token and redirect
      localStorage.setItem('token', token);
      setAuth(token);
      navigate('/');
    } else {
      // Error handling
      navigate('/login?error=oauth_failed');
    }
  }, [searchParams, navigate, setAuth]);

  return (
    <Center h="100vh">
      <Loader size="lg" />
    </Center>
  );
}

export default AuthCallback;

