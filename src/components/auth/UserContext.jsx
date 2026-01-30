import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      return user;
    } catch (error) {
      console.error("Failed to load user data:", error);
      setCurrentUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    try {
      await User.logout();
      setCurrentUser(null);
      window.location.reload();
    } catch (error) {
      console.error("Logout error:", error);
    }
  }, []);

  const value = {
    currentUser,
    isLoading,
    logout,
    refetchUser: fetchUser,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
