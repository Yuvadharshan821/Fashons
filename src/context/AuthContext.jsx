import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/firebase.config';
import { createOrUpdateUserDoc, getUserProfile } from '../firebase/services';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  // Sync user profile document whenever auth state changes
  useEffect(() => {
    // Safety fallback timeout: guarantee loading becomes false within 1s
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 1000);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          let profile = await getUserProfile(user.uid);
          if (!profile) {
            profile = await createOrUpdateUserDoc(user);
          }
          setUserProfile(profile);
        } catch (err) {
          console.warn("User profile sync fallback:", err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
      clearTimeout(timeout);
    }, (err) => {
      console.warn("Auth state change error:", err);
      setLoading(false);
      clearTimeout(timeout);
    });

    return () => {
      unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  // Email & Password Register
  const registerWithEmail = async (name, email, password, phone = '') => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const user = res.user;
      const profile = await createOrUpdateUserDoc(user, { name, phone, email });
      setUserProfile(profile);
      toast.success("Account created successfully!");
      return user;
    } catch (err) {
      toast.error(err.message || "Registration failed");
      throw err;
    }
  };

  // Email & Password Login
  const loginWithEmail = async (email, password) => {
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      toast.success("Logged in successfully!");
      return res.user;
    } catch (err) {
      toast.error(err.message || "Invalid credentials");
      throw err;
    }
  };

  // Google Sign-In
  const loginWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const user = res.user;
      const profile = await createOrUpdateUserDoc(user);
      setUserProfile(profile);
      toast.success(`Welcome ${user.displayName || 'Shopper'}!`);
      return user;
    } catch (err) {
      toast.error("Google sign-in failed");
      throw err;
    }
  };

  // Phone Login Recaptcha Verifier
  const setupRecaptcha = (containerId) => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
        callback: () => {}
      });
    }
    return window.recaptchaVerifier;
  };

  const sendPhoneOTP = async (phoneNumber, containerId) => {
    try {
      const verifier = setupRecaptcha(containerId);
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      toast.success("OTP sent to your phone number!");
      return confirmationResult;
    } catch (err) {
      toast.error(err.message || "Failed to send OTP");
      throw err;
    }
  };

  // Forgot Password
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset link sent to your email!");
    } catch (err) {
      toast.error(err.message || "Failed to send reset link");
      throw err;
    }
  };

  // Email Verification
  const verifyEmail = async () => {
    if (auth.currentUser) {
      try {
        await sendEmailVerification(auth.currentUser);
        toast.success("Verification email sent!");
      } catch (err) {
        toast.error("Failed to send verification email");
      }
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUserProfile(null);
      toast.info("Logged out");
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  // Update Profile Data
  const updateUserProfileData = async (updates) => {
    if (currentUser) {
      const updated = await createOrUpdateUserDoc(currentUser, updates);
      setUserProfile(updated);
    }
  };

  // Quick Demo Admin Toggle Mode for testing Admin functionality
  const toggleDemoAdminRole = async () => {
    if (userProfile) {
      const newRole = userProfile.role === 'admin' ? 'user' : 'admin';
      const updated = { ...userProfile, role: newRole };
      setUserProfile(updated);
      if (currentUser) {
        await createOrUpdateUserDoc(currentUser, { role: newRole });
      }
      toast.success(`Role switched to: ${newRole.toUpperCase()}`);
    } else {
      // Mock admin user for instant testing without auth setup
      const mockAdmin = {
        uid: 'demo-admin-uid',
        name: 'Demo Admin',
        email: 'admin@myntra.com',
        role: 'admin',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        wishlist: [],
        cart: [],
        orders: [],
        addresses: []
      };
      setUserProfile(mockAdmin);
      toast.success("Switched to Demo Admin Mode!");
    }
  };

  const isAdmin = userProfile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isAdmin,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        sendPhoneOTP,
        resetPassword,
        verifyEmail,
        logout,
        updateUserProfileData,
        toggleDemoAdminRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
