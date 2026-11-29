<template>
    <div class="auth-backdrop" @click.self="$emit('close')">
      <div class="auth-card">
        <button type="button" class="close-btn" @click="$emit('close')">✕</button>
  
        <div class="auth-header">
          <span class="auth-knight">♞</span>
          <h2>{{ mode === 'signup' ? 'Створити акаунт' : 'Вхід в акаунт' }}</h2>
          <p>
            {{
              mode === 'signup'
                ? 'Зберігайте свій рейтинг, партії та вирішені задачі назавжди'
                : 'З поверненням! Увійдіть у свій шаховий профіль'
            }}
          </p>
        </div>
  
        <form class="auth-form" @submit.prevent="handleSubmit">
          <div v-if="mode === 'signup'" class="form-group">
            <label>Нікнейм</label>
            <input
              v-model="username"
              type="text"
              placeholder="Наприклад: GrandMaster_UA"
              required
            />
          </div>
  
          <div class="form-group">
            <label>Електронна пошта</label>
            <input
              v-model="email"
              type="email"
              placeholder="player@chess.ua"
              required
            />
          </div>
  
          <div class="form-group">
            <label>Пароль</label>
            <input
              v-model="password"
              type="password"
              placeholder="Мінімум 6 символів"
              required
            />
          </div>
  
          <div v-if="errorMsg" class="error-banner">
            ⚠️ {{ errorMsg }}
          </div>
  
          <button type="submit" class="btn-submit-green" :disabled="loading">
            {{ loading ? 'Зачекайте...' : mode === 'signup' ? 'Зареєструватися' : 'Увійти' }}
          </button>
        </form>
  
        <div class="auth-switch">
          <span v-if="mode === 'signup'">
            Вже є акаунт?
            <button type="button" @click="switchMode('login')">Увійти</button>
          </span>
          <span v-else>
            Ще немає акаунта?
            <button type="button" @click="switchMode('signup')">Зареєструватися</button>
          </span>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, watch } from 'vue'
  import { registerUser, loginUser } from '../utils/storage.js'
  
  const props = defineProps({
    initialMode: {
      type: String,
      default: 'signup'
    }
  })
  
  const emit = defineEmits(['close', 'authenticated'])
  
  const mode = ref(props.initialMode)
  const username = ref('')
  const email = ref('')
  const password = ref('')
  const errorMsg = ref('')
  const loading = ref(false)
  
  watch(
    () => props.initialMode,
    (val) => {
      mode.value = val
      errorMsg.value = ''
    }
  )
  
  const switchMode = (newMode) => {
    mode.value = newMode
    errorMsg.value = ''
  }
  
  const handleSubmit = async () => {
    errorMsg.value = ''
    loading.value = true
  
    try {
      const res =
        mode.value === 'signup'
          ? await registerUser({
              username: username.value,
              email: email.value,
              password: password.value
            })
          : await loginUser({
              emailOrName: email.value,
              password: password.value
            })
  
      if (!res.ok) {
        errorMsg.value = res.error
        return
      }
      emit('authenticated', res.user)
    } finally {
      loading.value = false
    }
  }
  </script>
  
  <style scoped>
  .auth-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.78);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    padding: 16px;
  }
  
  .auth-card {
    position: relative;
    width: 100%;
    max-width: 400px;
    background: #262421;
    border: 1px solid #3c3935;
    border-radius: 12px;
    padding: 28px 24px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
  }
  
  .close-btn {
    position: absolute;
    top: 14px;
    right: 14px;
    background: transparent;
    border: none;
    color: #b0aea9;
    font-size: 18px;
    padding: 4px 8px;
  }
  
  .close-btn:hover {
    color: #fff;
  }
  
  .auth-header {
    text-align: center;
    margin-bottom: 20px;
  }
  
  .auth-knight {
    font-size: 42px;
    color: #81b64c;
    display: block;
    line-height: 1;
    margin-bottom: 8px;
  }
  
  .auth-header h2 {
    font-size: 24px;
    font-weight: 800;
    margin-bottom: 6px;
  }
  
  .auth-header p {
    color: #b0aea9;
    font-size: 13px;
  }
  
  .auth-form {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  
  .form-group label {
    font-size: 13px;
    font-weight: 700;
    color: #d6d3cd;
  }
  
  .form-group input {
    background: #161512;
    border: 1px solid #3c3935;
    color: #fff;
    padding: 11px 12px;
    border-radius: 8px;
    font-size: 15px;
    outline: none;
  }
  
  .form-group input:focus {
    border-color: #81b64c;
  }
  
  .error-banner {
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid #ef4444;
    color: #fca5a5;
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
  }
  
  .btn-submit-green {
    margin-top: 4px;
    background: #81b64c;
    color: #fff;
    border: none;
    border-bottom: 4px solid #45753c;
    padding: 13px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 800;
  }
  
  .btn-submit-green:hover:not(:disabled) {
    background: #96c961;
  }
  
  .btn-submit-green:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
  
  .auth-switch {
    margin-top: 18px;
    text-align: center;
    font-size: 13px;
    color: #b0aea9;
  }
  
  .auth-switch button {
    background: none;
    border: none;
    color: #81b64c;
    font-weight: 700;
    text-decoration: underline;
    margin-left: 4px;
  }
  </style>