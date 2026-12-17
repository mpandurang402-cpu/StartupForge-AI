import { User as FirebaseUser } from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebase/firebase-config";
import { User } from "@/types/auth";

/**
 * Create or update user document in Firestore
 */
export async function createUserDocument(
  firebaseUser: FirebaseUser,
  provider: 'password' | 'google.com'
): Promise<void> {
  const userRef = doc(db, "users", firebaseUser.uid);
  
  // Check if user document already exists
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    // Create new user document with initial credits
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
      provider,
      credits: 50, // Initial credits for new users
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    // Update existing user document
    await setDoc(userRef, {
      displayName: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }
}

/**
 * Get user document from Firestore
 */
export async function getUserDocument(uid: string): Promise<User | null> {
  const userRef = doc(db, "users", uid);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    return null;
  }
  
  const data = userDoc.data();
  return {
    uid: data.uid,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL,
    provider: data.provider,
    credits: data.credits ?? 0, // Default to 0 if not set (for existing users)
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  };
}
