import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfileSetup from './pages/ProfileSetup';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Messages from './pages/Messages';
import Requests from './pages/Requests';
import Profile from './pages/Profile';
import AIChat from './pages/AIChat';
import Subscription from './pages/Subscription';
import LocationMap from './pages/LocationMap';
import AuthCallback from './pages/AuthCallback';
import { AppShell, Box } from '@mantine/core';
import Navigation from './components/Navigation';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
      <Route path="/auth-callback" element={<AuthCallback />} />
      
      <Route
        path="/*"
        element={
          user ? (
            user.profileCompleted ? (
              <AppShell
                navbar={{ width: 80, breakpoint: 'sm' }}
                padding="md"
                style={{
                  background: 'linear-gradient(135deg, #fff0f6 0%, #ffeef4 50%, #ffeef8 100%)',
                  minHeight: '100vh',
                }}
              >
                <AppShell.Navbar
                  style={{
                    background: 'linear-gradient(180deg, #ffffff 0%, #fff5f8 100%)',
                    borderRight: '1px solid rgba(230, 73, 128, 0.1)',
                  }}
                >
                  <Navigation />
                </AppShell.Navbar>
                <AppShell.Main
                  style={{
                    background: 'transparent',
                  }}
                >
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/discover" element={<Discover />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/requests" element={<Requests />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/ai-chat" element={<AIChat />} />
                    <Route path="/subscription" element={<Subscription />} />
                    <Route path="/location" element={<LocationMap />} />
                  </Routes>
                </AppShell.Main>
              </AppShell>
            ) : (
              <ProfileSetup />
            )
          ) : (
            <Navigate to="/login" />
          )
        }
      />
    </Routes>
  );
}

export default App;

