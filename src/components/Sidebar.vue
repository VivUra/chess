<template>
    <aside class="chess-sidebar">
      <!-- Логотип -->
      <div class="brand-logo" @click="$emit('navigate', 'home')">
        <span class="pawn-icon">♟</span>
        <span class="brand-text">Chess<span class="brand-sub">.ua</span></span>
      </div>
  
      <!-- Основне меню -->
      <nav class="sidebar-nav">
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeView === 'play' }"
          @click="$emit('navigate', 'play')"
        >
          <span class="nav-icon">♟️</span>
          <span class="nav-label">Грати</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeView === 'puzzles' }"
          @click="$emit('navigate', 'puzzles')"
        >
          <span class="nav-icon">🧩</span>
          <span class="nav-label">Завдання</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeView === 'learn' }"
          @click="$emit('navigate', 'learn')"
        >
          <span class="nav-icon">🎓</span>
          <span class="nav-label">Навчання</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeView === 'bot' }"
          @click="$emit('navigate', 'bot')"
        >
          <span class="nav-icon">🤖</span>
          <span class="nav-label">Тренування</span>
        </button>
  
        <button
          type="button"
          class="nav-item desktop-tablet-only"
          :class="{ active: activeView === 'home' }"
          @click="$emit('navigate', 'home')"
        >
          <span class="nav-icon">🏠</span>
          <span class="nav-label">Головна</span>
        </button>
      </nav>
  
      <!-- Нижній блок профілю в сайдбарі -->
      <div class="sidebar-footer">
        <div class="sidebar-search">🔍 Пошук</div>
        <div class="sidebar-user" @click="$emit('navigate', 'home')">
          <span class="mini-avatar">K</span>
          <span class="mini-nick">VivUra 🇺🇦</span>
        </div>
        <div class="sidebar-tools">
          <span title="Світла/Темна тема">🌙</span>
          <span title="Повідомлення">✉️</span>
          <span title="Друзі">👥</span>
          <span title="Налаштування">⚙️</span>
        </div>
      </div>
    </aside>
  </template>
  
  <script setup>
  defineProps({
    activeView: {
      type: String,
      default: 'home'
    }
  })
  
  defineEmits(['navigate'])
  </script>
  
  <style scoped>
  .chess-sidebar {
    width: 170px;
    background: #262421;
    border-right: 1px solid #33312e;
    display: flex;
    flex-direction: column;
    padding: 12px 8px;
    flex-shrink: 0;
    z-index: 40;
  }
  
  .brand-logo {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px 16px;
    cursor: pointer;
    user-select: none;
  }
  
  .pawn-icon {
    font-size: 28px;
    color: #81b64c;
    line-height: 1;
  }
  
  .brand-text {
    font-size: 21px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.5px;
  }
  
  .brand-sub {
    font-size: 14px;
    font-weight: 600;
    color: #b0aea9;
  }
  
  .sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    background: transparent;
    border: none;
    color: #d6d4d0;
    font-size: 14px;
    font-weight: 700;
    padding: 10px 10px;
    border-radius: 6px;
    text-align: left;
    transition: background 0.15s;
  }
  
  .nav-item:hover {
    background: #302e2b;
    color: #fff;
  }
  
  .nav-item.active {
    background: #302e2b;
    color: #fff;
  }
  
  .nav-icon {
    font-size: 19px;
    width: 22px;
    text-align: center;
  }
  
  .sidebar-footer {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px 6px 4px;
  }
  
  .sidebar-search {
    font-size: 13px;
    color: #9e9c98;
    padding: 6px 8px;
    border-radius: 6px;
    cursor: pointer;
  }
  
  .sidebar-search:hover {
    background: #302e2b;
    color: #fff;
  }
  
  .sidebar-user {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 6px;
    cursor: pointer;
    border-radius: 6px;
  }
  
  .sidebar-user:hover {
    background: #302e2b;
  }
  
  .mini-avatar {
    width: 24px;
    height: 24px;
    background: #1ca39e;
    color: #fff;
    font-weight: 800;
    font-size: 13px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .mini-nick {
    font-size: 13px;
    font-weight: 700;
    color: #e5e5e5;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .sidebar-tools {
    display: flex;
    justify-content: space-between;
    padding: 4px 6px;
    color: #9e9c98;
    font-size: 14px;
  }
  
  /* ПЛАНШЕТ (768px - 1024px) */
  @media (max-width: 1024px) and (min-width: 768px) {
    .chess-sidebar {
      width: 72px;
      align-items: center;
      padding: 12px 4px;
    }
    .brand-text,
    .nav-label,
    .sidebar-search,
    .mini-nick,
    .sidebar-tools {
      display: none;
    }
    .brand-logo {
      padding: 4px 0 14px;
    }
    .nav-item {
      justify-content: center;
      padding: 12px;
    }
  }
  
  /* ТЕЛЕФОН (< 768px): нижня навігація */
  @media (max-width: 767px) {
    .chess-sidebar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      height: 58px;
      flex-direction: row;
      align-items: center;
      padding: 4px;
      border-right: none;
      border-top: 1px solid #383633;
      background: #1f1e1b;
    }
    .brand-logo,
    .sidebar-footer,
    .desktop-tablet-only {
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
      gap: 2px;
      padding: 6px 2px;
      font-size: 11px;
    }
    .nav-item.active {
      background: transparent;
      color: #81b64c;
    }
  }
  </style>