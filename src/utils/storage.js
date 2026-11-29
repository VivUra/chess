import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
  } from 'firebase/auth'
  import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore'
  import { auth, db } from './firebase.js'
  
  export function subscribeToAuth(callback) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null)
        return
      }
      const profile = await fetchUserProfile(firebaseUser.uid)
      callback(profile)
    })
  }
  
  export async function fetchUserProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (!snap.exists()) return null
    return { id: uid, ...snap.data() }
  }
  
  export async function registerUser({ username, email, password }) {
    const cleanName = username.trim()
    const cleanEmail = email.trim().toLowerCase()
  
    if (cleanName.length < 3) {
      return { ok: false, error: 'Нікнейм має містити щонайменше 3 символи' }
    }
    if (password.length < 6) {
      return { ok: false, error: 'Пароль має містити щонайменше 6 символів' }
    }
  
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password)
      const profileData = {
        username: cleanName,
        email: cleanEmail,
        rating: 800,
        wins: 0,
        losses: 0,
        draws: 0,
        puzzlesSolved: 0,
        createdAt: new Date().toISOString()
      }
  
      await setDoc(doc(db, 'users', cred.user.uid), profileData)
      return { ok: true, user: { id: cred.user.uid, ...profileData } }
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        return { ok: false, error: 'Ця пошта вже зареєстрована у Firebase' }
      }
      if (err.code === 'auth/invalid-email') {
        return { ok: false, error: 'Некоректний формат пошти' }
      }
      return { ok: false, error: 'Помилка Firebase: ' + err.message }
    }
  }
  
  export async function loginUser({ emailOrName, password }) {
    try {
      const cred = await signInWithEmailAndPassword(auth, emailOrName.trim(), password)
      const profile = await fetchUserProfile(cred.user.uid)
      return { ok: true, user: profile }
    } catch {
      return { ok: false, error: 'Невірна електронна пошта або пароль' }
    }
  }
  
  export async function logoutUser() {
    await signOut(auth)
  }
  
  export async function updateUserStats(uid, { result, puzzleSolved = false }) {
    const userRef = doc(db, 'users', uid)
    const updates = {}
  
    if (result === 'win') {
      updates.wins = increment(1)
      updates.rating = increment(12)
    } else if (result === 'loss') {
      updates.losses = increment(1)
      updates.rating = increment(-10)
    } else if (result === 'draw') {
      updates.draws = increment(1)
      updates.rating = increment(2)
    }
  
    if (puzzleSolved) {
      updates.puzzlesSolved = increment(1)
      updates.rating = increment(5)
    }
  
    await updateDoc(userRef, updates)
    return await fetchUserProfile(uid)
  }