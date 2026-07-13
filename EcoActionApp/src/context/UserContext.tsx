import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = { name: string; email: string };

type UserContextType = {
  user: User | null;
  saveUser: (u: User) => Promise<void>;
};

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('ecoaction_user').then((data: string | null) => {
      if (data) setUser(JSON.parse(data));
      setLoaded(true);
    });
  }, []);

  const saveUser = async (u: User) => {
    setUser(u);
    await AsyncStorage.setItem('ecoaction_user', JSON.stringify(u));
  };

  if (!loaded) return null;

  return (
    <UserContext.Provider value={{ user, saveUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}