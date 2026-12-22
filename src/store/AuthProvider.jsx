import { AuthContext } from './AuthContext';
import { useEffect, useState } from 'react';
import { GoogleAuthProvider, signOut, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import { auth } from './Firebase';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const googleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider)
    .then(({ user }) => setUser(user))
  };

  const googleSignOut = async () => signOut(auth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setCarregando(false);
    });
    return () => {
      unsubscribe();
    }
  }, [])

  const value = {
    user,
    carregando,
    googleSignIn,
    googleSignOut
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}