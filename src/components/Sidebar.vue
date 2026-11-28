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
          <span>Грати</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeTab === 'bot' }"
          @click="$emit('select-mode', 'bot')"
        >
          <span class="nav-icon">🤖</span>
          <span>Грати з ботом</span>
        </button>
  
        <button
          type="button"
          class="nav-item"
          :class="{ active: activeTab === 'puzzles' }"
          @click="$emit('select-mode', 'puzzles')"
        >
          <span class="nav-icon">🧩</span>
          <span>Задачі</span>
        </button>
      </nav>
  
      <div class="sidebar-bottom">
        <div class="theme-badge">🌙 Темна тема</div>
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
    width: 210px;
    background: var(--bg-sidebar);
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    padding: 16px 12px;
    flex-shrink: 0;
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
    font-size: 16px;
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
  }
  
  .sidebar-bottom {
    margin-top: auto;
    padding-top: 16px;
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
  
  @media (max-width: 820px) {
    .chess-sidebar {
      width: 100%;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      border-right: none;
      border-bottom: 1px solid var(--border-color);
    }
    .brand-logo {
      padding: 0;
    }
    .sidebar-nav {
      flex-direction: row;
    }
    .nav-item {
      padding: 8px 10px;
      font-size: 14px;
    }
    .sidebar-bottom {
      display: none;
    }
  }
  </style>