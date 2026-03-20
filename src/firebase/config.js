// src/firebase/config.js
// Replace these values with your actual Firebase project configuration
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: "AIzaSyCTTSN6uLXL9Ye8xAy3C3iI09uc7SQOFZo",
    authDomain: "everlyst-note-app.firebaseapp.com",
    databaseURL: "https://everlyst-note-app-default-rtdb.firebaseio.com",
    projectId: "everlyst-note-app",
    storageBucket: "everlyst-note-app.firebasestorage.app",
    messagingSenderId: "67118631936",
    appId: "1:67118631936:web:dcd1252e80282256af9ce5",
    measurementId: "G-59XNCWP4F7"
  };


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
