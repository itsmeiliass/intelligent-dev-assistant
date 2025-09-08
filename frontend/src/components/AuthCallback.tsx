// src/components/AuthCallback.tsx 
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AuthCallback = () => {
  const [message, setMessage] = useState('Authenticating...');
  const { login } = useAuth();

  useEffect(() => {
    const handleAuthentication = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        const user = urlParams.get('user');

        if (token && user) {
          localStorage.setItem('auth_token', token);
          localStorage.setItem('auth_user', user);
          setMessage('Authentication successful! Redirecting...');
          
          // Wait a bit before redirecting for better UX
          setTimeout(() => {
            window.location.href = '/';
          }, 1000);
        } else {
          setMessage('Authentication failed. Redirecting to login...');
          setTimeout(() => {
            login();
          }, 1500);
        }
      } catch (error) {
        setMessage('Authentication error. Please try again.');
        console.error('Auth error:', error);
      }
    };

    handleAuthentication();
  }, [login]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontSize: '1.2rem',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <div>{message}</div>
      {message.includes('failed') && (
        <button 
          onClick={login}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#3182ce',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Try Again
        </button>
      )}
    </div>
  );
};

export default AuthCallback;