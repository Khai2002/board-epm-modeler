<template>
  <BaseModal v-model="open" :title="isNew ? 'New Cube' : cube.name" :subtitle="isNew ? '' : cube.category" width="620px">
    <template v-if="form">
      <!-- Name & Category -->
      <div class="two-col">
        <FormField label="Name">
          <input class="epm-input" v-model="form.name" placeholder="Budget_Input" />
        </FormField>
        <FormField label="Category">
          <select class="epm-select" v-model="form.category">
            <option v-for="c in CUBE_CATEGORIES" :key="c" :value="c">{{ c }}</option>
          </select>
        </FormField>
      </div>

      <!-- Purpose -->
      <FormField label="Purpose">
        <textarea class="epm-input epm-textarea" v-model="form.purpose" placeholder="One sentence describing what this cube is for..." rows="2" />
      </FormField>

      <!-- Group -->
      <FormField label="Cube Group">
        <select class="epm-select" v-model="form.groupId">
          <option :value="null">— No group —</option>
          <option v-for="g in store.cubeGroups" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
      </FormField>

      <!-- Entities / Dimensions -->
      <FormField label="Dimensions" hint="Select which entities this cube contains">
        <div class="entity-picker">
          <div v-for="group in store.entityGroups" :key="group.id" class="entity-group">
            <div class="entity-group-label">{{ group.name }}</div>
            <div class="entity-chips">
              <button
                v-for="entity in group.entities"
                :key="entity.id"
                class="entity-chip"
                :class="{ selected: form.entityIds.includes(entity.id) }"
                @click="toggleEntity(entity.id)"
              >
                {{ entity.name }}
              </button>
            </div>
          </div>
          <div v-if="store.entityGroups.every(g => g.entities.length === 0)" class="empty-hint">
            No entities defined yet. Add them in the Catalogue.
          </div>
        </div>
      </FormField>

      <!-- Versioning -->
      <div class="section-divider">Versioning</div>
      <div class="version-toggle">
        <label class="toggle-row">
          <span class="toggle-label">Version aware</span>
          <button class="toggle-btn" :class="{ on: form.versionAware }" @click="form.versionAware = !form.versionAware">
            <span class="toggle-thumb" />
          </button>
        </label>
      </div>
      <template v-if="form.versionAware">
        <div class="two-col">
          <FormField label="Version Scope">
            <input class="epm-input" v-model="form.versionScope" placeholder="Budget_*, Forecast_*" />
          </FormField>
          <FormField label="Mutability">
            <select class="epm-select" v-model="form.versionMutability">
              <option v-for="m in VERSION_MUTABILITY" :key="m" :value="m">{{ m }}</option>
            </select>
          </FormField>
        </div>
      </template>

      <!-- Notes -->
      <FormField label="Notes">
        <textarea class="epm-input epm-textarea" v-model="form.notes" placeholder="Additional notes..." rows="2" />
      </FormField>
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
import { useEpmStore, CUBE_CATEGORIES, VERSION_MUTABILITY } from '@/stores/epm'

const props = defineProps({
  modelValue: Boolean,
  cubeId: { type: String, default: null },
})
const emit = defineEmits(['update:modelValue'])

const store = useEpmStore()
const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isNew = computed(() => !props.cubeId)
const cube = computed(() => props.cubeId ? store.getCubeById(props.cubeId) : null)
const form = ref(null)

watch(open, (v) => {
  if (v) {
    if (cube.value) {
      form.value = { ...cube.value, entityIds: [...cube.value.entityIds] }
    } else {
      form.value = {
        name: '', category: 'Input', purpose: '', groupId: null,
        entityIds: [], versionAware: false, versionScope: '',
        versionMutability: 'Open only', notes: ''
      }
    }
  }
})

function toggleEntity(id) {
  const idx = form.value.entityIds.indexOf(id)
  if (idx === -1) form.value.entityIds.push(id)
  else form.value.entityIds.splice(idx, 1)
}

function handleSave() {
  if (!form.value.name.trim()) return
  if (isNew.value) {
    store.addCube(form.value)
  } else {
    store.updateCube(props.cubeId, form.value)
  }
  open.value = false
}

function handleDelete() {
  if (confirm(`Delete cube "${cube.value.name}"?`)) {
    store.deleteCube(props.cubeId)
    open.value = false
  }
}
</script>

<style scoped>
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.section-divider {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  padding-bottom: 6px;
  margin-top: 4px;
}
.entity-picker {
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.entity-group-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin-bottom: 4px;
}
.entity-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.entity-chip {
  padding: 4px 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'DM Sans', sans-serif;
}
.entity-chip:hover { border-color: var(--accent); color: var(--accent); }
.entity-chip.selected {
  background: var(--accent-dim);
  border-color: var(--accent);
  color: var(--accent);
}
.empty-hint { font-size: 12px; color: var(--text-muted); font-style: italic; }
.version-toggle { display: flex; flex-direction: column; gap: 8px; }
.toggle-row { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.toggle-label { font-size: 13px; color: var(--text-secondary); }
.toggle-btn {
  width: 40px; height: 22px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 999px;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
  padding: 0;
}
.toggle-btn.on { background: var(--accent); border-color: var(--accent); }
.toggle-thumb {
  position: absolute;
  width: 16px; height: 16px;
  background: var(--text-muted);
  border-radius: 50%;
  top: 2px; left: 2px;
  transition: all 0.2s;
}
.toggle-btn.on .toggle-thumb { left: 20px; background: #fff; }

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
.epm-select {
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
