import { useState, useEffect } from 'react';
import keycloak from '@/config/keycloak';

interface UseKeycloakReturn {
  keycloak: typeof keycloak;
  authenticated: boolean;
  loginWithKeycloak: () => void;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

export const useKeycloak = (): UseKeycloakReturn => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initKeycloak = async () => {
      try {
        // Add timeout to prevent infinite loading
        const timeout = setTimeout(() => {
          if (loading) {
            setError('Keycloak connection timeout. Please check if Keycloak is running on localhost:8080');
            setLoading(false);
          }
        }, 5000);

        const authenticated = await keycloak.init({
          onLoad: 'check-sso',
          silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
          pkceMethod: 'S256',
          checkLoginIframe: false,
        });

        clearTimeout(timeout);
        setAuthenticated(authenticated);
        setError(null);
      } catch (error) {
        console.error('Keycloak initialization failed:', error);
        setError('Failed to connect to Keycloak. Please check your configuration.');
      } finally {
        setLoading(false);
      }
    };

    initKeycloak();
  }, [loading]);

  const loginWithKeycloak = () => {
    if (error) {
      // Retry initialization if there was an error
      setLoading(true);
      setError(null);
      const retryInit = async () => {
        try {
          const authenticated = await keycloak.init({
            onLoad: 'login-required',
            pkceMethod: 'S256',
            checkLoginIframe: false,
          });
          setAuthenticated(authenticated);
          setError(null);
        } catch (error) {
          console.error('Keycloak retry failed:', error);
          setError('Still unable to connect to Keycloak');
        } finally {
          setLoading(false);
        }
      };
      retryInit();
      return;
    }

    keycloak.login({
      redirectUri: window.location.origin,
    });
  };

  const logout = () => {
    keycloak.logout({
      redirectUri: window.location.origin,
    });
  };

  return {
    keycloak,
    authenticated,
    loginWithKeycloak,
    logout,
    loading,
    error,
  };
};
