"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { auth } from "@/firebase/firebase-config";
import { User, AuthContextType } from "@/types/auth";
import { createUserDocument, getUserDocument } from "@/services/auth.service";
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle as googleSignIn,
  signOut as firebaseSignOut,
} from "@/lib/firebase/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User is signed in, fetch user document from Firestore
        try {
          let userDoc = await getUserDocument(firebaseUser.uid);

          if (!userDoc) {
            console.log("User document not found, creating new document for:", firebaseUser.email);
            const provider = firebaseUser.providerData.some(
              (providerInfo) => providerInfo.providerId === "google.com"
            )
              ? "google.com"
              : "password";

            await createUserDocument(firebaseUser, provider);
            userDoc = await getUserDocument(firebaseUser.uid);
          }

          if (userDoc) {
            console.log("User authenticated successfully:", userDoc.email);
            setUser(userDoc);
          } else {
            console.error("Failed to create or retrieve user document");
            setUser(null);
          }
        } catch (error: any) {
          console.error("Error fetching user document:", error);
          
          // Check if it's a Firestore permission error
          if (error.code === 'permission-denied') {
            console.error("⚠️ FIRESTORE PERMISSION DENIED - Please deploy Firestore security rules!");
            console.error("See FIRESTORE-RULES-DEPLOYMENT.md for instructions");
          }
          
          setUser(null);
        }
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      await signUpWithEmail(email, password, displayName);
      // onAuthStateChanged will handle updating the user state
    } catch (error) {
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password);
      // onAuthStateChanged will handle updating the user state
    } catch (error) {
      throw error;
    }
  };

  const signInWithGoogleHandler = async () => {
    try {
      await googleSignIn();
      // onAuthStateChanged will handle updating the user state
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await firebaseSignOut();
      setUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    signIn,
    signInWithGoogle: signInWithGoogleHandler,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
