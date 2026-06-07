import { useState, useEffect } from 'react';

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = () => {
      const storedUserId = localStorage.getItem('astralUserId');
      if (storedUserId) {
        setUserId(storedUserId);
        setIsAuthenticated(true);
      } else {
        setUserId(null);
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    };

    checkAuth();
    
    // Listen for storage changes across tabs if needed
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const login = (newUserId: string) => {
    localStorage.setItem('astralUserId', newUserId);
    setUserId(newUserId);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('astralUserId');
    setUserId(null);
    setIsAuthenticated(false);
  };

  return {
    isAuthenticated,
    userId,
    isLoading,
    login,
    logout
  };
}
