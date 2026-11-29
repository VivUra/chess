import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyB2MtEzYM9_JjluoK2CrfYGJf_uzzrIQMQ",
  authDomain: "chess-ua-v2.firebaseapp.com",
  projectId: "chess-ua-v2",
  storageBucket: "chess-ua-v2.firebasestorage.app",
  messagingSenderId: "951453509796",
  appId: "1:951453509796:web:3ddca16525efb179255e31",
  measurementId: "G-E9JMC355BX"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)