<template>
  <aside class="chess-sidebar">
    <div class="brand-logo" @click="$emit('select-mode', 'play')">
      <span class="pawn-icon">♞</span>
      <span class="brand-text">Chess<span class="brand-accent">.ua</span></span>
    </div>

    <nav class="sidebar-nav">
      <button
        type="button"
        class="nav-item"
        :class="{ active: activeTab === 'play' && user }"
        @click="handleNav('play')"
      >
        <span class="nav-icon">♟️</span>
        <span class="nav-label">Грати</span>
      </button>

      <button
        type="button"
        class="nav-item"
        :class="{ active: activeTab === 'bot' && user }"
        @click="handleNav('bot')"
      >
        <span class="nav-icon">🤖</span>
        <span class="nav-label">Бот</span>
      </button>

      <button
        type="button"
        class="nav-item"
        :class="{ active: activeTab === 'puzzles' && user }"
        @click="handleNav('puzzles')"
      >
        <span class="nav-icon">🧩</span>
        <span class="nav-label">Задачі</span>
      </button>
    </nav>

    <!-- Блок для НЕЗАРЕЄСТРОВАНИХ користувачів (як на скріншоті Chess.com) -->
    <div v-if="!user" class="guest-auth-buttons">
      <button type="button" class="btn-signup" @click="$emit('open-auth', 'signup')">
        Sign Up
      </button>
      <button type="button" class="btn-login" @click="$emit('open-auth', 'login')">
        Log In
      </button>
    </div>

    <!-- Блок ПРОФІЛЮ для авторизованого гравця -->
    <div v-else class="user-profile-box">
      <div class="user-card">
        <div class="user-avatar">{{ user.username[0].toUpperCase() }}</div>
        <div class="user-details">
          <div class="user-name">{{ user.username }}</div>
          <div class="user-rating">⭐ {{ user.rating }} Elo</div>
        </div>
      </div>
      <div class="user-stats-mini">
        <span title="Перемоги">П: {{ user.wins }}</span>
        <span title="Поразки">Пр: {{ user.losses }}</span>
        <span title="Задачі">🧩 {{ user.puzzlesSolved }}</span>
      </div>
      <button type="button" class="btn-logout" @click="$emit('logout')">
        Вийти
      </button>
    </div>
  </aside>
</template>

<script setup>
const props = defineProps({
  activeTab: {
    type: String,
    default: 'bot'
  },
  user: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['select-mode', 'open-auth', 'logout'])

const handleNav = (tab) => {
  if (!props.user) {
    emit('open-auth', 'signup')
    return
  }
  emit('select-mode', tab)
}
</script>

<style scoped>
.chess-sidebar {
  width: 210px;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  padding: 16px 12px;
  flex-shrink: 0;
  z-index: 30;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px 18px;
  cursor: pointer;
  user-select: none;
}

.pawn-icon {
  font-size: 32px;
  color: var(--accent-green);
  line-height: 1;
}

.brand-text {
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.brand-accent {
  color: var(--accent-green);
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 15px;
  font-weight: 700;
  padding: 11px 12px;
  border-radius: 8px;
  text-align: left;
  transition: all 0.15s;
}

.nav-item:hover {
  background: var(--bg-hover);
  color: #fff;
}

.nav-item.active {
  background: var(--bg-hover);
  color: #fff;
  border-left: 4px solid var(--accent-green);
}

.nav-icon {
  font-size: 20px;
  line-height: 1;
}

/* Кнопки Sign Up / Log In як на Chess.com */
.guest-auth-buttons {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 16px;
}

.btn-signup {
  width: 100%;
  background: #81b64c;
  color: #fff;
  border: none;
  border-bottom: 3px solid #45753c;
  padding: 11px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 800;
  transition: background 0.15s;
}

.btn-signup:hover {
  background: #96c961;
}

.btn-login {
  width: 100%;
  background: #383633;
  color: #e5e3df;
  border: none;
  border-bottom: 3px solid #22201d;
  padding: 11px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 800;
  transition: background 0.15s;
}

.btn-login:hover {
  background: #474440;
  color: #fff;
}

/* Профіль зареєстрованого гравця */
.user-profile-box {
  margin-top: auto;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-card {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--accent-green);
  color: #fff;
  font-weight: 800;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-details {
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-rating {
  font-size: 12px;
  color: var(--accent-green);
  font-weight: 700;
}

.user-stats-mini {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
  background: #181714;
  padding: 5px 8px;
  border-radius: 6px;
}

.btn-logout {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  padding: 6px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.btn-logout:hover {
  border-color: #ef4444;
  color: #fca5a5;
}

/* ПЛАНШЕТ */
@media (max-width: 1024px) and (min-width: 768px) {
  .chess-sidebar {
    width: 84px;
    padding: 12px 8px;
    align-items: center;
  }
  .brand-text,
  .user-details,
  .user-stats-mini {
    display: none;
  }
  .nav-item {
    flex-direction: column;
    gap: 4px;
    padding: 8px 4px;
    font-size: 11px;
    border-left: none !important;
  }
  .btn-signup,
  .btn-login {
    font-size: 12px;
    padding: 9px 4px;
  }
}

/* ТЕЛЕФОН */
@media (max-width: 767px) {
  .chess-sidebar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 60px;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    padding: 4px 8px env(safe-area-inset-bottom);
    border-right: none;
    border-top: 1px solid var(--border-color);
    background: #1e1c19;
  }
  .brand-logo,
  .guest-auth-buttons,
  .user-profile-box {
    display: none;
  }
  .sidebar-nav {
    flex-direction: row;
    width: 100%;
    justify-content: space-around;
  }
  .nav-item {
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    padding: 6px 4px;
    font-size: 11px;
    border-left: none !important;
  }
  .nav-item.active {
    background: transparent;
    color: var(--accent-green);
  }
}
</style>