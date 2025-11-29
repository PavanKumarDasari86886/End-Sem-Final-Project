// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ⬇️ THIS is the "Web SDK configuration" from Firebase console
const firebaseConfig = {
  apiKey: "AIzaSyAiTsg7Sy06rdv9v8X35yaAcEBbZkbeAiI",
  authDomain: "endsem-fedf-ps45.firebaseapp.com",
  projectId: "endsem-fedf-ps45",
  storageBucket: "endsem-fedf-ps45.firebasestorage.app",
  messagingSenderId: "326917258542",
  appId: "1:326917258542:web:dfde4ef9fabeabb5948ebf",
  measurementId: "G-YE87WNJKDT",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services you use in the app
export const auth = getAuth(app);
export const db = getFirestore(app);
