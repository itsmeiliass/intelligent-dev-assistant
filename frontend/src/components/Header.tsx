// src/components/Header.tsx - UPDATED WITH HISTORY BUTTON
import React, { useState } from 'react';
import ThemeToggle from './ThemeToggle';

interface HeaderProps {
  showHomeButton?: boolean;
  onHomeClick?: () => void;
  user?: {
    avatar_url?: string;
    username: string;
    name?: string;
    email?: string;
    github_id?: string;
  } | null;
  onLogin?: () => void;
  onLogout?: () => void;
  onShowHistory?: () => void;  // ADD THIS PROP
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#f5f7fa',
    borderBottom: '1px solid #e2e8f0',
    borderRadius: '0 0 10px 10px',
    marginBottom: '2rem',
    flexWrap: 'wrap' as const,
  },
  titleContainer: {
    textAlign: 'center' as const,
    flex: 1,
  },
  heading: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#3182ce',
    margin: 0,
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    margin: '0.3rem 0 0 0',
  },
  buttonsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  homeButton: {
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#3182ce',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
  },
  historyButton: {
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: 'white',
    color: '#3182ce',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  loginButton: {
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#38a169',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
  },
  logoutButton: {
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#e53e3e',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    width: '100%',
  },
  userMenu: {
    position: 'relative' as const,
  },
  userButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: 'white',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#3182ce',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '14px',
  },
  dropdown: {
    position: 'absolute' as const,
    top: '100%',
    right: 0,
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '1rem',
    marginTop: '0.5rem',
    minWidth: '220px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
  },
  userInfo: {
    paddingBottom: '1rem',
    borderBottom: '1px solid #e2e8f0',
    marginBottom: '1rem',
  },
  userName: {
    fontWeight: 'bold',
    margin: '0 0 0.25rem 0',
  },
  userEmail: {
    color: '#666',
    margin: 0,
    fontSize: '0.9rem',
  },
};

const Header: React.FC<HeaderProps> = ({ 
  showHomeButton, 
  onHomeClick, 
  user, 
  onLogin, 
  onLogout,
  onShowHistory  // ADD THIS PROP
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header style={styles.header}>
      <div style={styles.titleContainer}>
        <h1 style={styles.heading}>🧠 Intelligent Development Assistant</h1>
        <p style={styles.subtitle}>AI-powered code analysis and documentation</p>
      </div>
      
      <div style={styles.buttonsContainer}>
        {/* ADD THEME TOGGLE */}
        <ThemeToggle />
        
        {/* ADD HISTORY BUTTON FOR LOGGED-IN USERS */}
        {user && (
          <button
            style={styles.historyButton}
            onClick={onShowHistory}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#ebf8ff';
              e.currentTarget.style.borderColor = '#3182ce';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'white';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
            title="View analysis history"
          >
            📚 History
          </button>
        )}

        {showHomeButton && onHomeClick && (
          <button
            style={styles.homeButton}
            onClick={onHomeClick}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#2b6cb0')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#3182ce')}
          >
            Home
          </button>
        )}
        
        {user ? (
          <div style={styles.userMenu}>
            <button
              style={styles.userButton}
              onClick={() => setShowDropdown(!showDropdown)}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f7fafc')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'white')}
            >
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.username}
                  style={styles.userAvatar}
                  onError={(e) => {
                    e.currentTarget.src = '';
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div style={styles.userAvatar}>
                  {getInitials(user.name || user.username)}
                </div>
              )}
              <span>{user.name || user.username}</span>
            </button>
            
            {showDropdown && (
              <div style={styles.dropdown}>
                <div style={styles.userInfo}>
                  <div style={styles.userName}>{user.name || user.username}</div>
                  <div style={styles.userEmail}>{user.email}</div>
                  {user.github_id && (
                    <div style={{fontSize: '0.8rem', color: '#666', marginTop: '0.25rem'}}>
                      GitHub: {user.username}
                    </div>
                  )}
                </div>
                <button
                  style={styles.logoutButton}
                  onClick={onLogout}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#c53030')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#e53e3e')}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            style={styles.loginButton}
            onClick={onLogin}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#2f855a')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#38a169')}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;