<template>
  <div class="canvas-view">
    <!-- Floating toolbar -->
    <div class="canvas-toolbar">
      <div class="toolbar-section">
        <span class="toolbar-label">Add to canvas</span>
        <div class="cube-dropdown" ref="dropdownRef">
          <button class="toolbar-btn primary" @click="dropdownOpen = !dropdownOpen">
            + Cube
            <span class="dropdown-arrow">▾</span>
          </button>
          <div v-if="dropdownOpen" class="cube-dropdown-menu">
            <div class="dropdown-search">
              <input class="search-input" v-model="cubeSearch" placeholder="Search cubes..." autofocus />
            </div>
            <div class="dropdown-list">
              <div
                v-for="cube in filteredCubes"
                :key="cube.id"
                class="dropdown-item"
                :class="{ placed: isOnCanvas(cube.id) }"
                @click="addToCanvas(cube.id)"
              >
                <span class="dropdown-cube-name">{{ cube.name }}</span>
                <CategoryBadge :category="cube.category" />
                <span v-if="isOnCanvas(cube.id)" class="placed-badge">On canvas</span>
              </div>
              <div v-if="filteredCubes.length === 0" class="dropdown-empty">No cubes found</div>
            </div>
            <div class="dropdown-footer">
              <RouterLink to="/catalogue" class="dropdown-link">Manage cubes in Catalogue →</RouterLink>
            </div>
          </div>
        </div>
      </div>

      <div class="toolbar-divider" />

      <div class="toolbar-section">
        <button class="toolbar-btn ghost" :class="{ active: warningsEnabled }" @click="store.warningsEnabled = !store.warningsEnabled">
          <span>⚠</span> Warnings {{ warningsEnabled ? 'ON' : 'OFF' }}
        </button>
      </div>

      <div class="toolbar-divider" />

      <div class="toolbar-section">
        <button class="toolbar-btn ghost" @click="clearCanvas">Clear canvas</button>
      </div>
    </div>

    <!-- Vue Flow canvas -->
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      :node-types="nodeTypes"
      :edge-types="edgeTypes"
      :default-edge-options="defaultEdgeOptions"
      :connect-on-click="false"
      fit-view-on-init
      :min-zoom="0.2"
      :max-zoom="2"
      @node-click="onNodeClick"
      @edge-click="onEdgeClick"
      @connect="onConnect"
      @nodes-change="onNodesChange"
      class="canvas"
    >
      <Background :variant="BackgroundVariant.Dots" :gap="24" :size="1.2" />
      <Controls />
      <MiniMap
        :node-color="minimapNodeColor"
        :node-stroke-width="3"
        pannable
        zoomable
      />

      <!-- Empty state -->
      <div v-if="nodes.length === 0" class="canvas-empty">
        <div class="empty-icon">◈</div>
        <p class="empty-title">Canvas is empty</p>
        <p class="empty-sub">Use the toolbar above to add cubes to the canvas</p>
      </div>
    </VueFlow>

    <!-- Modals -->
    <CubeModal v-model="cubeModalOpen" :cubeId="selectedCubeId" />
    <ConnectionModal v-model="connModalOpen" :edgeId="selectedEdgeId" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import { Background, BackgroundVariant } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import { useEpmStore, CATEGORY_COLORS } from '@/stores/epm'
import CubeNode from '@/components/canvas/CubeNode.vue'
import ConnectionEdge from '@/components/canvas/ConnectionEdge.vue'
import CategoryBadge from '@/components/ui/CategoryBadge.vue'
import CubeModal from '@/components/modals/CubeModal.vue'
import ConnectionModal from '@/components/modals/ConnectionModal.vue'

const store = useEpmStore()

const nodeTypes = { cube: CubeNode }
const edgeTypes = { connection: ConnectionEdge }
const defaultEdgeOptions = {
  type: 'connection',
  animated: false,
  data: { connectionType: 'Derives', strength: 'Hard', condition: '', notes: '' }
}

// Sync nodes/edges with store
const nodes = computed({
  get: () => store.canvasNodes,
  set: (v) => { store.canvasNodes = v }
})
const edges = computed({
  get: () => store.canvasEdges,
  set: (v) => { store.canvasEdges = v }
})

const warningsEnabled = computed(() => store.warningsEnabled)

// Dropdown
const dropdownOpen = ref(false)
const dropdownRef = ref(null)
const cubeSearch = ref('')

const filteredCubes = computed(() => {
  const q = cubeSearch.value.toLowerCase()
  return store.cubes.filter(c => c.name.toLowerCase().includes(q))
})

function isOnCanvas(id) {
  return store.canvasNodes.some(n => n.id === id)
}

let dropPosition = { x: 80, y: 80 }

function addToCanvas(cubeId) {
  const offset = store.canvasNodes.length * 30
  store.addCubeToCanvas(cubeId, {
    x: 100 + (store.canvasNodes.length % 4) * 300,
    y: 100 + Math.floor(store.canvasNodes.length / 4) * 200
  })
  dropdownOpen.value = false
  cubeSearch.value = ''
}

function clearCanvas() {
  if (confirm('Remove all cubes from canvas? (Cubes are not deleted, just removed from the canvas view)')) {
    store.canvasNodes = []
    store.canvasEdges = []
  }
}

// Close dropdown on outside click
function handleClickOutside(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    dropdownOpen.value = false
  }
}
onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', handleClickOutside))

// Node click → open cube modal
const cubeModalOpen = ref(false)
const selectedCubeId = ref(null)

function onNodeClick({ node }) {
  selectedCubeId.value = node.data?.cubeId || node.id
  cubeModalOpen.value = true
}

// Edge click → open connection modal
const connModalOpen = ref(false)
const selectedEdgeId = ref(null)

function onEdgeClick({ edge }) {
  selectedEdgeId.value = edge.id
  connModalOpen.value = true
}

// New connection drawn
function onConnect(params) {
  store.addEdge({
    source: params.source,
    target: params.target,
    connectionType: 'Derives',
    strength: 'Hard',
    condition: '',
    notes: '',
  })
  // Open the modal immediately to let user configure it
  const newEdge = store.canvasEdges[store.canvasEdges.length - 1]
  if (newEdge) {
    selectedEdgeId.value = newEdge.id
    connModalOpen.value = true
  }
}

// Node position changes
function onNodesChange(changes) {
  changes.forEach(change => {
    if (change.type === 'position' && change.position) {
      store.updateNodePosition(change.id, change.position)
    }
    if (change.type === 'remove') {
      store.removeNodeFromCanvas(change.id)
    }
  })
}

// Minimap node colors
function minimapNodeColor(node) {
  const cube = store.getCubeById(node.data?.cubeId || node.id)
  return CATEGORY_COLORS[cube?.category] || '#555870'
}
</script>

<style scoped>
.canvas-view {
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.canvas {
  flex: 1;
}

/* Floating toolbar */
.canvas-toolbar {
  position: absolute;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 0;
  background: var(--bg-elevated);
  border: 1px solid var(--border-active);
  border-radius: 12px;
  padding: 6px 10px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  backdrop-filter: blur(8px);
}

.toolbar-section {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 6px;
  position: relative;
}

.toolbar-label {
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: var(--border);
  margin: 0 4px;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: all 0.15s;
  border: none;
}

.toolbar-btn.primary {
  background: var(--accent);
  color: #fff;
}
.toolbar-btn.primary:hover { opacity: 0.85; }

.toolbar-btn.ghost {
  background: none;
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.toolbar-btn.ghost:hover { border-color: var(--border-active); color: var(--text-primary); }
.toolbar-btn.ghost.active {
  border-color: #facc15;
  color: #facc15;
  background: rgba(250,204,21,0.08);
}

.dropdown-arrow { font-size: 10px; opacity: 0.7; }

/* Cube dropdown */
.cube-dropdown { position: relative; }

.cube-dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  width: 300px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-active);
  border-radius: 12px;
  box-shadow: 0 16px 48px rgba(0,0,0,0.5);
  overflow: hidden;
  z-index: 100;
}

.dropdown-search { padding: 10px 10px 6px; }
.search-input {
  width: 100%;
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 7px 12px;
  color: var(--text-primary);
  font-size: 13px;
  font-family: 'DM Sans', sans-serif;
  outline: none;
}
.search-input:focus { border-color: var(--accent); }

.dropdown-list {
  max-height: 220px;
  overflow-y: auto;
  padding: 4px 6px;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}
.dropdown-item:hover { background: var(--bg-hover); }
.dropdown-item.placed { opacity: 0.5; cursor: default; }

.dropdown-cube-name {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--text-primary);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.placed-badge {
  font-size: 10px;
  color: var(--text-muted);
  font-style: italic;
}

.dropdown-empty {
  padding: 12px;
  text-align: center;
  color: var(--text-muted);
  font-size: 12px;
}

.dropdown-footer {
  padding: 8px 16px;
  border-top: 1px solid var(--border);
}
.dropdown-link {
  font-size: 11.5px;
  color: var(--accent);
  text-decoration: none;
}
.dropdown-link:hover { text-decoration: underline; }

/* Empty state */
.canvas-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  gap: 8px;
}
.empty-icon {
  font-size: 48px;
  color: var(--border-active);
  line-height: 1;
}
.empty-title {
  font-family: 'DM Serif Display', serif;
  font-size: 20px;
  color: var(--text-muted);
  margin: 0;
}
.empty-sub {
  font-size: 13px;
  color: var(--text-muted);
  margin: 0;
}
</style>
