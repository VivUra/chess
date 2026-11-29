const USERS_KEY = 'chess_ua_users_v1'
const SESSION_KEY = 'chess_ua_current_user_v1'

export function getAllUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || []
  } catch {
    return []
  }
}

function saveAllUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function getCurrentUser() {
  try {
    const email = localStorage.getItem(SESSION_KEY)
    if (!email) return null
    const users = getAllUsers()
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
  } catch {
    return null
  }
}

export function registerUser({ username, email, password }) {
  const cleanName = username.trim()
  const cleanEmail = email.trim().toLowerCase()

  if (cleanName.length < 3) {
    return { ok: false, error: 'Нікнейм має містити щонайменше 3 символи' }
  }
  if (!cleanEmail.includes('@')) {
    return { ok: false, error: 'Введіть коректну електронну пошту' }
  }
  if (password.length < 4) {
    return { ok: false, error: 'Пароль має містити щонайменше 4 символи' }
  }

  const users = getAllUsers()
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'Акаунт із цією поштою вже існує' }
  }
  if (users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase())) {
    return { ok: false, error: 'Цей нікнейм уже зайнятий' }
  }

  const newUser = {
    id: Date.now(),
    username: cleanName,
    email: cleanEmail,
    password,
    rating: 800,
    wins: 0,
    losses: 0,
    draws: 0,
    puzzlesSolved: 0,
    createdAt: new Date().toLocaleDateString('uk-UA')
  }

  users.push(newUser)
  saveAllUsers(users)
  localStorage.setItem(SESSION_KEY, newUser.email)

  return { ok: true, user: newUser }
}

export function loginUser({ emailOrName, password }) {
  const query = emailOrName.trim().toLowerCase()
  const users = getAllUsers()

  const found = users.find(
    (u) =>
      (u.email === query || u.username.toLowerCase() === query) &&
      u.password === password
  )

  if (!found) {
    return { ok: false, error: 'Невірний логін/пошта або пароль' }
  }

  localStorage.setItem(SESSION_KEY, found.email)
  return { ok: true, user: found }
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY)
}

export function updateUserStats(email, { result, puzzleSolved = false }) {
  const users = getAllUsers()
  const idx = users.findIndex((u) => u.email === email)
  if (idx === -1) return null

  const user = { ...users[idx] }

  if (result === 'win') {
    user.wins += 1
    user.rating += 12
  } else if (result === 'loss') {
    user.losses += 1
    user.rating = Math.max(100, user.rating - 10)
  } else if (result === 'draw') {
    user.draws += 1
    user.rating += 2
  }

  if (puzzleSolved) {
    user.puzzlesSolved += 1
    user.rating += 5
  }

  users[idx] = user
  saveAllUsers(users)
  return user
}