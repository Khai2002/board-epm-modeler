<template>
  <div
    class="cube-node"
    :class="{ selected: selected }"
    :style="{ '--cat-color': catColor }"
  >
    <div class="cube-node-header">
      <div class="cube-node-dot" />
      <span class="cube-node-name">{{ cube?.name || 'Unknown' }}</span>
      <CategoryBadge v-if="cube" :category="cube.category" />
    </div>

    <div v-if="cube?.purpose" class="cube-node-purpose">{{ cube.purpose }}</div>

    <div v-if="entityNames.length" class="cube-node-dims">
      <span v-for="name in entityNames.slice(0,3)" :key="name" class="cube-dim-chip">{{ name }}</span>
      <span v-if="entityNames.length > 3" class="cube-dim-chip muted">+{{ entityNames.length - 3 }}</span>
    </div>

    <!-- Vue Flow handles -->
    <Handle type="source" :position="Position.Right" class="flow-handle source-handle" />
    <Handle type="target" :position="Position.Left" class="flow-handle target-handle" />
    <Handle type="source" :position="Position.Bottom" class="flow-handle source-handle-b" />
    <Handle type="target" :position="Position.Top" class="flow-handle target-handle-t" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { useEpmStore, CATEGORY_COLORS } from '@/stores/epm'
import CategoryBadge from '@/components/ui/CategoryBadge.vue'

const props = defineProps({
  id: String,
  data: Object,
  selected: Boolean,
})

const store = useEpmStore()
const cube = computed(() => store.getCubeById(props.data?.cubeId || props.id))
const catColor = computed(() => CATEGORY_COLORS[cube.value?.category] || 'var(--accent)')
const entityNames = computed(() =>
  (cube.value?.entityIds || []).map(id => store.getEntityById(id)?.name).filter(Boolean)
)
</script>

<style scoped>
.cube-node {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  min-width: 200px;
  max-width: 260px;
  padding: 12px 14px;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
  position: relative;
  border-top: 2px solid var(--cat-color);
}
.cube-node:hover {
  border-color: var(--border-active);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.cube-node.selected {
  border-color: var(--cat-color);
  box-shadow: 0 0 0 2px var(--cat-color, var(--accent)), 0 4px 20px rgba(0,0,0,0.3);
}

.cube-node-header {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
}
.cube-node-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--cat-color);
  flex-shrink: 0;
}
.cube-node-name {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cube-node-purpose {
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.4;
  margin-bottom: 7px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.cube-node-dims {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cube-dim-chip {
  padding: 1px 7px;
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 10px;
  color: var(--text-secondary);
  font-family: 'JetBrains Mono', monospace;
}
.cube-dim-chip.muted { color: var(--text-muted); }

/* Vue Flow handles */
.flow-handle {
  width: 10px !important;
  height: 10px !important;
  background: var(--bg-elevated) !important;
  border: 2px solid var(--border-active) !important;
  border-radius: 50% !important;
  transition: all 0.15s !important;
}
.flow-handle:hover {
  background: var(--accent) !important;
  border-color: var(--accent) !important;
  transform: scale(1.3) !important;
}
</style>
