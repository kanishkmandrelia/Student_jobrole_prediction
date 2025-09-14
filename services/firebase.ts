
// FIX: Update Firebase imports to use the v9 compatibility layer (compat) for v8 syntax support.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import type { UserProfile } from '../types';

// NOTE: Using a sample Firebase project configuration.
// Replace this with your own Firebase configuration.
const firebaseConfig = {
  apiKey: "AIzaSyB-...",
  authDomain: "career-vision-demo.firebaseapp.com",
  projectId: "career-vision-demo",
  storageBucket: "career-vision-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};

// Initialize Firebase
// FIX: Use v8 initialization.
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Get Firebase services
// FIX: Use v8 service getters.
const auth = firebase.auth();
const db = firebase.firestore();

// Function to save user profile data to Firestore
export const saveUserProfile = async (userId: string, data: UserProfile) => {
  try {
    // FIX: Use v8 Firestore API.
    await db.collection('profiles').doc(userId).set(data);
  } catch (error) {
    console.error("Error saving user profile: ", error);
    throw error;
  }
};

// Function to get user profile data from Firestore
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  try {
    // FIX: Use v8 Firestore API.
    const docRef = db.collection('profiles').doc(userId);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      return docSnap.data() as UserProfile;
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error getting user profile: ", error);
    throw error;
  }
};

export { auth, db };