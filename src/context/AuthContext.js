import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();

// Temporary frontend admin allowlist.
// Use lowercase emails only.
const ADMIN_EMAILS = ['admin@dushancaterers.lk'];

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  async function signup(email, password, name, phone) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });

    const customerId = 'DC' + Date.now().toString().slice(-6);

    await setDoc(doc(db, 'users', result.user.uid), {
      uid: result.user.uid,
      name,
      email,
      phone,
      role: 'customer',
      customerId,
      createdAt: new Date().toISOString()
    });

    return result;
  }

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  function logout() {
    return signOut(auth);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        try {
          const email = (user.email || '').trim().toLowerCase();

          // Temporary admin override to match Auth.js
          if (ADMIN_EMAILS.includes(email)) {
            setUserRole('admin');
          } else {
            const userDoc = await getDoc(doc(db, 'users', user.uid));

            if (userDoc.exists()) {
              setUserRole(userDoc.data().role || 'customer');
            } else {
              setUserRole('customer');
            }
          }
        } catch (error) {
          console.error('Failed to load user role:', error);
          setUserRole('customer');
        }
      } else {
        setUserRole(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = { currentUser, userRole, signup, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}