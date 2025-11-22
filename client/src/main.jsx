import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider, createTheme } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';

// Enhanced romantic theme configuration
const theme = createTheme({
  primaryColor: 'pink',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
  headings: {
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
    fontWeight: '700',
    sizes: {
      h1: { fontSize: '2.5rem', lineHeight: '1.2' },
      h2: { fontSize: '2rem', lineHeight: '1.3' },
      h3: { fontSize: '1.5rem', lineHeight: '1.4' },
    },
  },
  colors: {
    pink: [
      '#fff0f6',
      '#ffdeeb',
      '#fcc2d7',
      '#faa2c1',
      '#f783ac',
      '#f06595',
      '#e64980',
      '#d6336c',
      '#c2255c',
      '#a61e4d',
    ],
    rose: [
      '#fff1f2',
      '#ffe4e6',
      '#fecdd3',
      '#fda4af',
      '#fb7185',
      '#f43f5e',
      '#e11d48',
      '#be123c',
      '#9f1239',
      '#881337',
    ],
    lavender: [
      '#f8f9ff',
      '#e8e9ff',
      '#d1d3ff',
      '#b8baff',
      '#9ea0ff',
      '#8486ff',
      '#6b6dff',
      '#5254ff',
      '#393bff',
      '#2022ff',
    ],
  },
  defaultRadius: 'xl',
  shadows: {
    xs: '0 1px 3px rgba(230, 73, 128, 0.12)',
    sm: '0 2px 8px rgba(230, 73, 128, 0.15)',
    md: '0 4px 20px rgba(230, 73, 128, 0.2)',
    lg: '0 8px 30px rgba(230, 73, 128, 0.25)',
    xl: '0 12px 40px rgba(230, 73, 128, 0.3)',
  },
  components: {
    Button: {
      defaultProps: {
        radius: 'xl',
      },
      styles: {
        root: {
          fontWeight: 600,
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 25px rgba(230, 73, 128, 0.3)',
          },
        },
      },
    },
    Card: {
      defaultProps: {
        radius: 'xl',
        shadow: 'md',
      },
      styles: {
        root: {
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(230, 73, 128, 0.25)',
          },
        },
      },
    },
    TextInput: {
      defaultProps: {
        radius: 'xl',
      },
      styles: {
        input: {
          border: '2px solid rgba(230, 73, 128, 0.1)',
          transition: 'all 0.3s ease',
          '&:focus': {
            borderColor: '#f06595',
            boxShadow: '0 0 0 3px rgba(240, 101, 149, 0.1)',
          },
        },
      },
    },
    PasswordInput: {
      defaultProps: {
        radius: 'xl',
      },
      styles: {
        input: {
          border: '2px solid rgba(230, 73, 128, 0.1)',
          transition: 'all 0.3s ease',
          '&:focus': {
            borderColor: '#f06595',
            boxShadow: '0 0 0 3px rgba(240, 101, 149, 0.1)',
          },
        },
      },
    },
  },
});

// Global romantic styles
const globalStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(5deg); }
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  
  @keyframes heartBeat {
    0%, 100% { transform: scale(1); }
    25% { transform: scale(1.1); }
    50% { transform: scale(1); }
  }
  
  .romantic-gradient {
    background: linear-gradient(135deg, #f06595 0%, #e64980 50%, #d6336c 100%);
  }
  
  .romantic-gradient-soft {
    background: linear-gradient(135deg, #fff0f6 0%, #ffdeeb 50%, #fcc2d7 100%);
  }
  
  .floating-heart {
    animation: float 3s ease-in-out infinite;
  }
  
  .pulse-romantic {
    animation: pulse 2s ease-in-out infinite;
  }
  
  .heart-beat {
    animation: heartBeat 1.5s ease-in-out infinite;
  }
`;

// Inject global styles
const styleSheet = document.createElement('style');
styleSheet.type = 'text/css';
styleSheet.innerText = globalStyles;
document.head.appendChild(styleSheet);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MantineProvider theme={theme}>
      <Notifications position="top-right" />
      <BrowserRouter>
        <AuthProvider>
          <SocketProvider>
            <App />
          </SocketProvider>
        </AuthProvider>
      </BrowserRouter>
    </MantineProvider>
  </React.StrictMode>
);

