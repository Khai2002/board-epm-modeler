<template>
  <BaseModal v-model="open" :title="isNew ? 'New Entity' : form?.name" subtitle="Dimension" width="480px">
    <template v-if="form">
      <FormField label="Name">
        <input class="epm-input" v-model="form.name" placeholder="e.g. Cost Center" />
      </FormField>
      <FormField label="Group">
        <select class="epm-select" v-model="form.groupId">
          <option v-for="g in store.entityGroups" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
      </FormField>
      <FormField label="Description">
        <textarea class="epm-input epm-textarea" v-model="form.description" placeholder="What does this dimension represent?" rows="3" />
      </FormField>

      <!-- Usage: which cubes use this entity -->
      <div v-if="!isNew" class="usage-section">
        <div class="section-divider">Used in cubes</div>
        <div v-if="usedInCubes.length" class="cube-tags">
          <span v-for="c in usedInCubes" :key="c.id" class="cube-tag">{{ c.name }}</span>
        </div>
        <p v-else class="empty-hint">Not used in any cube yet.</p>
      </div>
    </template>

    <template #footer>
      <button v-if="!isNew" class="btn-danger" @click="handleDelete">Delete</button>
      <div style="flex:1" />
      <button class="btn-ghost" @click="open = false">Cancel</button>
      <button class="btn-primary" @click="handleSave">{{ isNew ? 'Create' : 'Save' }}</button>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import FormField from '@/components/ui/FormField.vue'
import { useEpmStore } from '@/stores/epm'

const props = defineProps({
  modelValue: Boolean,
  entityId: { type: String, default: null },
  defaultGroupId: { type: String, default: null },
})
const emit = defineEmits(['update:modelValue'])

const store = useEpmStore()
const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isNew = computed(() => !props.entityId)

const entity = computed(() => {
  if (!props.entityId) return null
  for (const g of store.entityGroups) {
    const e = g.entities.find(e => e.id === props.entityId)
    if (e) return { ...e, groupId: g.id }
  }
  return null
})

const form = ref(null)

watch(open, (v) => {
  if (v) {
    if (entity.value) {
      form.value = { ...entity.value }
    } else {
      form.value = {
        name: '',
        description: '',
        groupId: props.defaultGroupId || store.entityGroups[0]?.id || null,
      }
    }
  }
})

const usedInCubes = computed(() => {
  if (!props.entityId) return []
  return store.cubes.filter(c => c.entityIds.includes(props.entityId))
})

function handleSave() {
  if (!form.value.name.trim()) return
  if (isNew.value) {
    store.addEntity(form.value.groupId, form.value.name, form.value.description)
  } else {
    // If group changed, we need to move
    if (form.value.groupId !== entity.value.groupId) {
      store.deleteEntity(entity.value.groupId, props.entityId)
      store.addEntity(form.value.groupId, form.value.name, form.value.description)
    } else {
      store.updateEntity(form.value.groupId, props.entityId, {
        name: form.value.name,
        description: form.value.description,
      })
    }
  }
  open.value = false
}

function handleDelete() {
  if (confirm(`Delete entity "${entity.value.name}"? It will be removed from all cubes.`)) {
    store.deleteEntity(entity.value.groupId, props.entityId)
    open.value = false
  }
}
</script>

<style scoped>
.section-divider {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  padding-bottom: 6px;
}
.usage-section { display: flex; flex-direction: column; gap: 10px; }
.cube-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.cube-tag {
  padding: 3px 10px;
  background: var(--accent-dim);
  border: 1px solid var(--accent);
  border-radius: 999px;
  color: var(--accent);
  font-size: 11.5px;
  font-family: 'JetBrains Mono', monospace;
}
.empty-hint { font-size: 12px; color: var(--text-muted); font-style: italic; margin: 0; }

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
.epm-textarea { resize: vertical; min-height: 72px; }
.epm-select {
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  color: var(--text-primary);
  font-size: 13.5px;
  font-family: 'DM Sans', sans-serif;
  width: 100%;
  outline: none;
  cursor: pointer;
}
.epm-select:focus { border-color: var(--accent); }
.btn-primary {
  padding: 8px 20px;
  background: var(--accent);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: opacity 0.15s;
}
.btn-primary:hover { opacity: 0.85; }
.btn-ghost {
  padding: 8px 16px;
  background: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 13px;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-ghost:hover { border-color: var(--border-active); color: var(--text-primary); }
.btn-danger {
  padding: 8px 16px;
  background: none;
  border: 1px solid rgba(239,68,68,0.3);
  border-radius: 8px;
  color: #ef4444;
  font-size: 13px;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-danger:hover { background: rgba(239,68,68,0.1); }
</style>
