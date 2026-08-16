import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCh8YmSSmvhpOnnsJx9bcJYx5f7ijEukP0",
  authDomain: "codebizai-23522.firebaseapp.com",
  projectId: "codebizai-23522",
  storageBucket: "codebizai-23522.firebasestorage.app",
  messagingSenderId: "54682661934",
  appId: "1:54682661934:web:83f386643ece58e367dbbf",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;