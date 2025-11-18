import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Hardcoded Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCd9sO930dkzckIni-L83-uFCzeXwyRvhs",
  authDomain: "ai-learning-7bc81.firebaseapp.com",
  projectId: "ai-learning-7bc81",
  storageBucket: "ai-learning-7bc81.firebasestorage.app",
  messagingSenderId: "244138434364",
  appId: "1:244138434364:web:eee1eafcdd2dc88f830839",
  measurementId: "G-P3H60RRSV0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
