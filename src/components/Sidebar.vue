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
          :class="{ active: activeTab === 'play' }"
          @click="$emit('select-mode', 'play')"
        >
          <span class="nav-icon">♟️</span>
          <span class="nav-label">Грати</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeTab === 'bot' }"
          @click="$emit('select-mode', 'bot')"
        >
          <span class="nav-icon">🤖</span>
          <span class="nav-label">Бот</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeTab === 'puzzles' }"
          @click="$emit('select-mode', 'puzzles')"
        >
          <span class="nav-icon">🧩</span>
          <span class="nav-label">Задачі</span>
        </button>
      </nav>
  
      <div class="sidebar-bottom">
        <div class="theme-badge">🌙 Dark Mode</div>
      </div>
    </aside>
  </template>
  
  <script setup>
  defineProps({
    activeTab: {
      type: String,
      default: 'play'
    }
  })
  
  defineEmits(['select-mode'])
  </script>
  
  <style scoped>
  .chess-sidebar {
    width: 200px;
    background: var(--bg-sidebar);
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    padding: 16px 10px;
    flex-shrink: 0;
    z-index: 30;
  }
  
  .brand-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 10px 20px;
    cursor: pointer;
    user-select: none;
  }
  
  .pawn-icon {
    font-size: 30px;
    color: var(--accent-green);
    line-height: 1;
  }
  
  .brand-text {
    font-size: 22px;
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
    padding: 12px 14px;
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
  
  .sidebar-bottom {
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid var(--border-color);
  }
  
  .theme-badge {
    font-size: 12px;
    color: var(--text-muted);
    text-align: center;
    padding: 8px;
    background: var(--bg-panel);
    border-radius: 6px;
  }
  
  /* ПЛАНШЕТ (768px - 1024px): компактна бокова панель з іконками */
  @media (max-width: 1024px) and (min-width: 768px) {
    .chess-sidebar {
      width: 76px;
      padding: 14px 8px;
      align-items: center;
    }
    .brand-text,
    .sidebar-bottom {
      display: none;
    }
    .brand-logo {
      padding: 4px 0 18px;
      justify-content: center;
    }
    .nav-item {
      flex-direction: column;
      gap: 4px;
      padding: 10px 6px;
      font-size: 11px;
      text-align: center;
      border-left: none !important;
    }
    .nav-item.active {
      box-shadow: inset 0 -3px 0 var(--accent-green);
    }
  }
  
  /* ТЕЛЕФОН (< 768px): фіксований нижній таб-бар як у мобільному додатку */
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
    .sidebar-bottom {
      display: none;
    }
    .sidebar-nav {
      flex-direction: row;
      width: 100%;
      justify-content: space-around;
      gap: 0;
    }
    .nav-item {
      flex: 1;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 6px 4px;
      font-size: 11px;
      border-radius: 6px;
      border-left: none !important;
    }
    .nav-item.active {
      background: transparent;
      color: var(--accent-green);
    }
    .nav-icon {
      font-size: 20px;
    }
  }
  </style>