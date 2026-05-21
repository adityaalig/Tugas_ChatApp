// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAJ9nNDWTzhXOsH4OCkPwDSED2dJjwAPSk",
  authDomain: "tugas11-chatapp.firebaseapp.com",
  projectId: "tugas11-chatapp",
  storageBucket: "tugas11-chatapp.firebasestorage.app",
  messagingSenderId: "615606668173",
  appId: "1:615606668173:web:eb9838e4f1347d9a0c4bc4"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);