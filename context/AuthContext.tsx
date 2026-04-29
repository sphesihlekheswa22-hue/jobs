"use client";

import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { auth } from "@/lib/firebase";
import { createUserProfile, getUserProfile } from "@/lib/services";
import type { UserProfile, UserRole } from "@/types";

type SignupPayload = {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  location: string;
  phone: string;
  profileImage?: string;
};

type AuthContextValue = {
  user: FirebaseUser | null;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signup: (payload: SignupPayload) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    profile: Omit<SignupPayload, "email" | "password">,
  ) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const userProfile = await getUserProfile(user.uid);
      setProfile(userProfile);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    const nextProfile = await getUserProfile(firebaseUser.uid);
    setProfile(nextProfile);
  }, [firebaseUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: firebaseUser,
      firebaseUser,
      profile,
      loading,
      signup: async ({
        email,
        password,
        name,
        role,
        location,
        phone,
        profileImage,
      }) => {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const nextProfile = await createUserProfile(credential.user.uid, {
          email,
          name,
          role,
          location,
          phone,
          profileImage,
          verified: false,
        });
        setFirebaseUser(credential.user);
        setProfile(nextProfile);
      },
      signUp: async (email, password, profileInput) => {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const nextProfile = await createUserProfile(credential.user.uid, {
          email,
          ...profileInput,
          verified: false,
        });
        setFirebaseUser(credential.user);
        setProfile(nextProfile);
      },
      login: async (email, password) => {
        const credential = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const userProfile = await getUserProfile(credential.user.uid);
        setFirebaseUser(credential.user);
        setProfile(userProfile);
      },
      logout: () => signOut(auth),
      refreshProfile,
    }),
    [firebaseUser, loading, profile, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
