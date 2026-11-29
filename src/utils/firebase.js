import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
    apiKey: "AIzaSyATHb9UQZD1xQpBqWgZd3GmfN8scWgeFK0",
  authDomain: "chess-ua-d7a8c.firebaseapp.com",
  projectId: "chess-ua-d7a8c",
  storageBucket: "chess-ua-d7a8c.firebasestorage.app",
  messagingSenderId: "62754032652",
  appId: "1:62754032652:web:af851363abe67705f7f229",
  measurementId: "G-SB9K80XBC4"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)