import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA6qKvEMhWV-RG-j3eMj4JXLHj_2e1KCc0",
  authDomain: "studio-6117692982-7d3d5.firebaseapp.com",
  projectId: "studio-6117692982-7d3d5",
  storageBucket: "studio-6117692982-7d3d5.firebasestorage.app",
  messagingSenderId: "232337844289",
  appId: "1:232337844289:web:5f4ea553ac5315ba73fec0"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
