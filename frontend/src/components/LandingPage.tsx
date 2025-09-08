// src/components/LandingPage.tsx - UPDATED
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const styles = {
  container: {
    padding: '2rem 1rem',
    maxWidth: '1200px',
    margin: '0 auto',
    fontFamily: "'Inter', 'Segoe UI', 'Roboto', sans-serif",
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '3rem',
    alignItems: 'center' as const,
    textAlign: 'center' as const,
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%)',
  },
  header: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    marginBottom: '2rem',
    gap: '1.5rem',
    padding: '3rem 2rem',
    borderRadius: '20px',
    background: 'rgba(255, 255, 255, 0.9)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
    width: '100%',
    maxWidth: '800px',
  },
  logoContainer: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '60px',
    color: 'white',
    marginBottom: '1rem',
    boxShadow: '0 5px 15px rgba(0, 123, 255, 0.3)',
  },
  title: {
    fontSize: '2.8rem',
    fontWeight: '800',
    marginBottom: '0.5rem',
    background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '1.3rem',
    color: '#555',
    fontWeight: '400',
    lineHeight: '1.6',
    maxWidth: '600px',
  },
  buttonContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
    marginTop: '1.5rem',
  },
  button: {
    padding: '1rem 2rem',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 10px rgba(0, 123, 255, 0.25)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    justifyContent: 'center',
  },
  emailButton: {
    padding: '0.8rem 1.5rem',
    borderRadius: '10px',
    border: '1px solid #ddd',
    backgroundColor: 'white',
    color: '#333',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
  },
  githubButton: {
    padding: '0.8rem 1.5rem',
    borderRadius: '10px',
    border: '1px solid #ddd',
    backgroundColor: '#24292e',
    color: 'white',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
  },
  githubLogo: {
    width: '22px',
    height: '22px',
  },
  emailLogo: {
    width: '22px',
    height: '22px',
  },
  features: {
    display: 'grid',
    gap: '2rem',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    width: '100%',
    maxWidth: '1100px',
  },
  card: {
    padding: '2rem 1.5rem',
    border: '1px solid #e1e8ed',
    borderRadius: '16px',
    background: 'rgba(255, 255, 255, 0.95)',
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.05)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    textAlign: 'left' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  cardIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem',
  },
  cardTitle: {
    fontSize: '1.4rem',
    fontWeight: '700',
    color: '#222',
    margin: '0',
  },
  cardText: {
    fontSize: '1rem',
    color: '#555',
    lineHeight: '1.6',
    margin: '0',
  },
  sectionTitle: {
    fontSize: '2.2rem',
    fontWeight: '700',
    color: '#222',
    marginBottom: '1rem',
    textAlign: 'center' as const,
  },
  footer: {
    textAlign: 'center' as const,
    marginTop: '3rem',
    color: '#777',
    fontSize: '0.95rem',
    padding: '2rem',
    borderTop: '1px solid #eaeaea',
    width: '100%',
    maxWidth: '800px',
  }
};

interface LandingPageProps {
  onEnterApp: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { login, loginWithEmail, registerWithEmail } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [authError, setAuthError] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  const handleGitHubLogin = () => {
    login();
  };

  const handleEmailLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setAuthError(undefined);
    try {
      await loginWithEmail(email, password);
      onEnterApp();
    } catch (error: any) {
      setAuthError(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailRegister = async (email: string, password: string, username: string, name?: string) => {
    setIsLoading(true);
    setAuthError(undefined);
    try {
      await registerWithEmail(email, password, username, name);
      onEnterApp();
    } catch (error: any) {
      setAuthError(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnterAsGuest = () => {
    onEnterApp();
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.logoContainer}>
          <span>🤖</span>
        </div>
        <h1 style={styles.title}>Intelligent Developer Assistant</h1>
        <p style={styles.subtitle}>
          Analyze, refactor, generate documentation, and more with AI-powered tools
        </p>

        {!showLogin && !showRegister ? (
          <div style={styles.buttonContainer}>
            <button 
              style={styles.button} 
              onClick={handleEnterAsGuest}
            >
              <span>🚀</span> Continue as Guest →
            </button>

            <button 
              style={styles.githubButton}
              onClick={handleGitHubLogin}
            >
              <img 
                style={styles.githubLogo} 
                src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" 
                alt="GitHub Logo" 
              />
              Sign in with GitHub
            </button>

            <div style={{display: 'flex', gap: '1rem', marginTop: '1rem'}}>
              <button
                onClick={() => setShowLogin(true)}
                style={styles.emailButton}
              >
                <img 
                  style={styles.emailLogo} 
                  src="https://cdn-icons-png.flaticon.com/512/561/561127.png" 
                  alt="Email Logo" 
                />
                Sign In
              </button>
              <button
                onClick={() => setShowRegister(true)}
                style={styles.emailButton}
              >
                <img 
                  style={styles.emailLogo} 
                  src="https://cdn-icons-png.flaticon.com/512/1000/1000613.png" 
                  alt="Sign Up Logo" 
                />
                Sign Up
              </button>
            </div>
          </div>
        ) : showLogin ? (
          <LoginForm
            onLogin={handleEmailLogin}
            onSwitchToRegister={() => {
              setShowLogin(false);
              setShowRegister(true);
              setAuthError(undefined);
            }}
            isLoading={isLoading}
            error={authError}
          />
        ) : (
          <RegisterForm
            onRegister={handleEmailRegister}
            onSwitchToLogin={() => {
              setShowRegister(false);
              setShowLogin(true);
              setAuthError(undefined);
            }}
            isLoading={isLoading}
            error={authError}
          />
        )}

        <a 
          style={{...styles.githubButton, marginTop: '2rem', backgroundColor: 'white', color: '#333'}} 
          href="https://github.com/itsmeiliass/intelligent-dev-assistant" 
          target="_blank" 
          rel="noopener noreferrer"
        >
          <img 
            style={styles.githubLogo} 
            src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" 
            alt="GitHub Logo" 
          />
          View on GitHub
        </a>
      </header>

      <section style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={styles.sectionTitle}>🚀 Powerful Features</h2>
        <div style={styles.features}>
          <div 
            style={styles.card}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={styles.cardIcon}>📊</div>
            <h3 style={styles.cardTitle}>Code Quality Analysis</h3>
            <p style={styles.cardText}>
              Run advanced metrics (complexity, maintainability, readability, duplication) 
              to evaluate your code's health and identify areas for improvement.
            </p>
          </div>

          <div 
            style={styles.card}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={styles.cardIcon}>🧩</div>
            <h3 style={styles.cardTitle}>Pattern Detection</h3>
            <p style={styles.cardText}>
              Automatically identify design patterns and anti-patterns in your codebase to ensure best practices.
            </p>
          </div>

          <div 
            style={styles.card}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={styles.cardIcon}>🤖</div>
            <h3 style={styles.cardTitle}>AI-Powered Refactoring</h3>
            <p style={styles.cardText}>
              Use AI to refactor code into more readable and efficient versions, or get natural-language explanations.
            </p>
          </div>

          <div 
            style={styles.card}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={styles.cardIcon}>📝</div>
            <h3 style={styles.cardTitle}>Documentation & Tests</h3>
            <p style={styles.cardText}>
              Generate docstrings and unit tests for your functions with built-in quality evaluation.
            </p>
          </div>

          <div 
            style={styles.card}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={styles.cardIcon}>📂</div>
            <h3 style={styles.cardTitle}>GitHub Integration</h3>
            <p style={styles.cardText}>
              Connect directly to GitHub repositories, load files, and analyze them on the fly.
            </p>
          </div>

          <div 
            style={styles.card}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
          >
            <div style={styles.cardIcon}>⚡</div>
            <h3 style={styles.cardTitle}>Performance Optimization</h3>
            <p style={styles.cardText}>
              Get suggestions for performance improvements and identify potential bottlenecks in your code.
            </p>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <p>© {new Date().getFullYear()} Intelligent Developer Assistant. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;