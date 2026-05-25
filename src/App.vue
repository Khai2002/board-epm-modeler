<template>
  <div class="app-shell">
    <nav class="topnav">
      <div class="topnav-brand">
        <span class="brand-icon">⬡</span>
        <span class="brand-name">Board EPM Modeler</span>
      </div>
      <div class="topnav-links">
        <RouterLink to="/catalogue" class="nav-link" :class="{ active: route.name === 'catalogue' }">
          <span class="nav-icon">⊞</span> Catalogue
        </RouterLink>
        <RouterLink to="/canvas" class="nav-link" :class="{ active: route.name === 'canvas' }">
          <span class="nav-icon">◈</span> Canvas
        </RouterLink>
      </div>
      <div class="topnav-actions">
        <button class="export-btn" @click="handleExport">
          Export YAML
        </button>
      </div>
    </nav>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useEpmStore } from '@/stores/epm'

const route = useRoute()
const store = useEpmStore()

function handleExport() {
  const yaml = store.exportYaml()
  const blob = new Blob([yaml], { type: 'text/yaml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'cubes.yaml'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg-base);
}

.topnav {
  display: flex;
  align-items: center;
  gap: 0;
  height: 52px;
  min-height: 52px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  padding: 0 20px;
  gap: 24px;
  z-index: 10;
}

.topnav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: 12px;
}

.brand-icon {
  font-size: 20px;
  color: var(--accent);
  line-height: 1;
}

.brand-name {
  font-family: 'DM Serif Display', serif;
  font-size: 15px;
  color: var(--text-primary);
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.topnav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.15s ease;
  letter-spacing: 0.01em;
}

.nav-link:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.nav-link.active {
  color: var(--accent);
  background: var(--accent-dim);
}

.nav-icon {
  font-size: 15px;
  opacity: 0.8;
}

.topnav-actions {
  margin-left: auto;
}

.export-btn {
  padding: 7px 16px;
  background: var(--accent-dim);
  border: 1px solid var(--accent);
  border-radius: 8px;
  color: var(--accent);
  font-size: 12.5px;
  font-weight: 600;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: all 0.15s ease;
  letter-spacing: 0.02em;
}

.export-btn:hover {
  background: var(--accent);
  color: #fff;
}

.app-main {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
