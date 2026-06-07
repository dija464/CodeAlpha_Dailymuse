import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA76Eb5UaLRGNnde-XrH4n454xO05m80G8",
  authDomain: "dailymuse-13b6a.firebaseapp.com",
  projectId: "dailymuse-13b6a",
  storageBucket: "dailymuse-13b6a.firebasestorage.app",
  messagingSenderId: "509906583198",
  appId: "1:509906583198:web:00df26ae0e0ee7ada3458f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();