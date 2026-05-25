<template>
  <BaseModal v-model="open" title="Connection" :subtitle="`${sourceName} → ${targetName}`" width="500px">
    <template v-if="form">
      <div class="conn-preview">
        <span class="conn-cube">{{ sourceName }}</span>
        <span class="conn-arrow" :style="{ color: typeColor }">──▶</span>
        <span class="conn-cube">{{ targetName }}</span>
      </div>

      <FormField label="Relationship Type">
        <div class="type-grid">
          <button
            v-for="t in CONNECTION_TYPES"
            :key="t.value"
            class="type-btn"
            :class="{ selected: form.connectionType === t.value }"
            :style="form.connectionType === t.value ? { borderColor: t.color, color: t.color, background: t.color + '18' } : {}"
            @click="form.connectionType = t.value"
          >
            {{ t.value }}
          </button>
        </div>
      </FormField>

      <FormField label="Strength">
        <div class="strength-row">
          <button
            v-for="s in CONNECTION_STRENGTHS"
            :key="s"
            class="strength-btn"
            :class="{ selected: form.strength === s }"
            @click="form.strength = s"
          >
            {{ s }}
          </button>
        </div>
      </FormField>

      <FormField v-if="form.strength === 'Conditional'" label="Condition" hint="When is this relationship active?">
        <textarea class="epm-input epm-textarea" v-model="form.condition" placeholder="e.g. Only for locked periods (Jan-Mar)" rows="2" />
      </FormField>

      <!-- Warning -->
      <div v-if="warning && warningsEnabled" class="warning-box">
        <span class="warning-icon">⚠</span>
        <span>{{ warning }}</span>
      </div>

      <FormField label="Notes">
        <textarea class="epm-input epm-textarea" v-model="form.notes" placeholder="Additional notes about this relationship..." rows="2" />
      </FormField>
    </template>

    <template #footer>
      <button class="btn-danger" @click="handleDelete">Remove</button>
      <div style="flex:1" />
      <button class="btn-ghost" @click="open = false">Cancel</button>
      <button class="btn-primary" @click="handleSave">Save</button>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import FormField from '@/components/ui/FormField.vue'
import { useEpmStore, CONNECTION_TYPES, CONNECTION_STRENGTHS } from '@/stores/epm'

const props = defineProps({
  modelValue: Boolean,
  edgeId: { type: String, default: null },
})
const emit = defineEmits(['update:modelValue'])

const store = useEpmStore()
const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const edge = computed(() => props.edgeId ? store.canvasEdges.find(e => e.id === props.edgeId) : null)
const form = ref(null)

const sourceName = computed(() => {
  if (!edge.value) return ''
  return store.getCubeById(edge.value.source)?.name || edge.value.source
})

const targetName = computed(() => {
  if (!edge.value) return ''
  return store.getCubeById(edge.value.target)?.name || edge.value.target
})

const typeColor = computed(() => {
  return CONNECTION_TYPES.find(t => t.value === form.value?.connectionType)?.color || 'var(--text-secondary)'
})

const warningsEnabled = computed(() => store.warningsEnabled)

const warning = computed(() => {
  if (!edge.value || !form.value) return null
  const src = store.getCubeById(edge.value.source)
  const tgt = store.getCubeById(edge.value.target)
  if (!src || !tgt) return null
  const sharedEntities = src.entityIds.filter(id => tgt.entityIds.includes(id))
  if (src.entityIds.length > 0 && tgt.entityIds.length > 0 && sharedEntities.length === 0) {
    return `${src.name} and ${tgt.name} share no common dimensions. This connection may not make sense.`
  }
  if (form.value.connectionType === 'Synchronizes' && src.category !== 'Input' && tgt.category !== 'Input') {
    return 'Synchronizes is typically used between a Result and an Input cube.'
  }
  return null
})

watch(open, (v) => {
  if (v && edge.value) {
    form.value = { ...edge.value.data }
  }
})

function handleSave() {
  store.updateEdge(props.edgeId, form.value)
  open.value = false
}

function handleDelete() {
  store.deleteEdge(props.edgeId)
  open.value = false
}
</script>

<style scoped>
.conn-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.conn-cube {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12.5px;
  color: var(--text-primary);
  background: var(--bg-elevated);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.conn-arrow {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  letter-spacing: -2px;
}
.type-grid { display: flex; flex-wrap: wrap; gap: 7px; }
.type-btn {
  padding: 6px 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 12.5px;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: all 0.15s;
}
.type-btn:hover { border-color: var(--border-active); color: var(--text-primary); }
.type-btn.selected { font-weight: 600; }
.strength-row { display: flex; gap: 8px; }
.strength-btn {
  flex: 1;
  padding: 7px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 12.5px;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: all 0.15s;
  text-align: center;
}
.strength-btn:hover { border-color: var(--border-active); color: var(--text-primary); }
.strength-btn.selected {
  background: var(--accent-dim);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}
.warning-box {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(250, 204, 21, 0.08);
  border: 1px solid rgba(250, 204, 21, 0.3);
  border-radius: 8px;
  font-size: 12.5px;
  color: #facc15;
}
.warning-icon { font-size: 14px; flex-shrink: 0; margin-top: 1px; }
.epm-input {
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  color: var(--text-primary);
  font-size: 13.5px;
  font-family: 'DM Sans', sans-serif;
  transition: border-color 0.15s;
  width: 100%;
  outline: none;
}
.epm-input:focus { border-color: var(--accent); }
.epm-textarea { resize: vertical; min-height: 60px; }
.btn-primary {
  padding: 8px 20px; background: var(--accent); border: none; border-radius: 8px;
  color: #fff; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif;
  cursor: pointer; transition: opacity 0.15s;
}
.btn-primary:hover { opacity: 0.85; }
.btn-ghost {
  padding: 8px 16px; background: none; border: 1px solid var(--border); border-radius: 8px;
  color: var(--text-secondary); font-size: 13px; font-family: 'DM Sans', sans-serif;
  cursor: pointer; transition: all 0.15s;
}
.btn-ghost:hover { border-color: var(--border-active); color: var(--text-primary); }
.btn-danger {
  padding: 8px 16px; background: none; border: 1px solid rgba(239,68,68,0.3); border-radius: 8px;
  color: #ef4444; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.15s;
}
.btn-danger:hover { background: rgba(239,68,68,0.1); }
</style>
