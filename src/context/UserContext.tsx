'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser, getIdToken } from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';

export type User = {
  id: string;
  email: string;
  username: string;
  image?: string;
  provider?: string;
  firebaseUid?: string;
};

const UserContext = createContext<{ user: User | null, loading: boolean }>({ user: null, loading: true });

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  function upsertUserInDB(idToken: string) {
    return fetch('/api/auth/upsert-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const idToken = await getIdToken(firebaseUser);
        await upsertUserInDB(idToken);
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          username: firebaseUser.displayName || firebaseUser.email!,
          image: firebaseUser.photoURL || undefined,
          provider: firebaseUser.providerData[0]?.providerId,
          firebaseUid: firebaseUser.uid,
        });
      } 
      else setUser(null);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{ user, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
