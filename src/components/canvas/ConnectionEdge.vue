<template>
  <BaseEdge :path="edgePath" :marker-end="markerEnd" :style="edgeStyle" />
  <EdgeLabelRenderer>
    <div
      :style="{
        position: 'absolute',
        transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
        pointerEvents: 'all',
      }"
      class="edge-label"
      :style2="{ borderColor: typeColor }"
      @click.stop="$emit('labelClick', id)"
    >
      <span class="edge-type" :style="{ color: typeColor }">{{ data.connectionType }}</span>
      <span class="edge-strength" :class="data.strength?.toLowerCase()">{{ data.strength }}</span>
    </div>
  </EdgeLabelRenderer>
</template>

<script setup>
import { computed } from 'vue'
import { BaseEdge, EdgeLabelRenderer, getBezierPath, useVueFlow } from '@vue-flow/core'
import { CONNECTION_TYPES } from '@/stores/epm'

const props = defineProps({
  id: String,
  sourceX: Number,
  sourceY: Number,
  targetX: Number,
  targetY: Number,
  sourcePosition: String,
  targetPosition: String,
  data: Object,
  markerEnd: String,
  selected: Boolean,
})

defineEmits(['labelClick'])

const [edgePath, labelX, labelY] = computed(() =>
  getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition,
  })
).value ? getBezierPath({
  sourceX: props.sourceX,
  sourceY: props.sourceY,
  sourcePosition: props.sourcePosition,
  targetX: props.targetX,
  targetY: props.targetY,
  targetPosition: props.targetPosition,
}) : ['', 0, 0]

const typeColor = computed(() => {
  return CONNECTION_TYPES.find(t => t.value === props.data?.connectionType)?.color || 'var(--text-secondary)'
})

const edgeStyle = computed(() => ({
  stroke: typeColor.value,
  strokeWidth: props.selected ? 2.5 : 1.5,
  opacity: props.selected ? 1 : 0.7,
}))
</script>

<style scoped>
.edge-label {
  display: flex;
  align-items: center;
  gap: 5px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-active);
  border-radius: 6px;
  padding: 3px 8px;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.edge-label:hover {
  border-color: var(--accent);
  background: var(--bg-hover);
}
.edge-type {
  font-size: 10.5px;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
}
.edge-strength {
  font-size: 9.5px;
  padding: 1px 5px;
  border-radius: 999px;
  font-family: 'DM Sans', sans-serif;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.edge-strength.hard { background: rgba(239,68,68,0.15); color: #ef4444; }
.edge-strength.soft { background: rgba(250,204,21,0.15); color: #facc15; }
.edge-strength.conditional { background: rgba(167,139,250,0.15); color: #a78bfa; }
</style>
