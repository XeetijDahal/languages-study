import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyB8e_x5StbVYCHXPliFfVspCuSP-sN3Rdo",
  authDomain: "language-study-cd8aa.firebaseapp.com",
  projectId: "language-study-cd8aa",
  storageBucket: "language-study-cd8aa.firebasestorage.app",
  messagingSenderId: "983397352947",
  appId: "1:983397352947:web:9478ecb13d1e47ce71be86",
  measurementId: "G-JW54JFHZ5M"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);