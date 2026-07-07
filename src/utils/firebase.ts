import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot,
  collection,
  getDocs,
  updateDoc
} from 'firebase/firestore';

// Configuration loaded directly from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyCiSULtPhBv5rvIPDaOtejecmGpqqcyPAI",
  authDomain: "seraphic-point-xlsxp.firebaseapp.com",
  projectId: "seraphic-point-xlsxp",
  storageBucket: "seraphic-point-xlsxp.firebasestorage.app",
  messagingSenderId: "1087256918416",
  appId: "1:1087256918416:web:1a08f1e24b146d60df9b15"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  collection,
  getDocs,
  updateDoc
};
export type { User };
