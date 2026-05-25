<template>
  <div class="catalogue">
    <!-- Entities Panel -->
    <div class="panel">
      <div class="panel-header">
        <h2 class="panel-title">Entities</h2>
        <div class="panel-actions">
          <button class="btn-sm" @click="openNewEntity()">+ Entity</button>
          <button class="btn-sm btn-ghost-sm" @click="openNewEntityGroup()">+ Group</button>
        </div>
      </div>
      <div class="panel-body">
        <div v-if="store.entityGroups.length === 0" class="empty-state">
          <p>No entities yet.</p>
          <button class="btn-sm" @click="openNewEntityGroup()">Create a group to start</button>
        </div>
        <div v-for="group in store.entityGroups" :key="group.id" class="entity-group">
          <div class="group-header">
            <div class="group-label">
              <span class="group-dot" />
              {{ group.name }}
              <span class="group-count">{{ group.entities.length }}</span>
            </div>
            <div class="group-actions">
              <button class="icon-btn" title="Add entity to group" @click="openNewEntity(group.id)">+</button>
              <button class="icon-btn" title="Edit group" @click="editEntityGroup(group)">✎</button>
              <button class="icon-btn danger" title="Delete group" @click="deleteGroup(group)">✕</button>
            </div>
          </div>
          <div v-if="group.entities.length === 0" class="empty-group">No entities — click + to add</div>
          <div
            v-for="entity in group.entities"
            :key="entity.id"
            class="entity-row"
            @click="openEditEntity(entity.id)"
          >
            <span class="entity-name">{{ entity.name }}</span>
            <span class="entity-desc">{{ entity.description || '—' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Divider -->
    <div class="divider" />

    <!-- Cubes Panel -->
    <div class="panel">
      <div class="panel-header">
        <h2 class="panel-title">Cubes</h2>
        <div class="panel-actions">
          <button class="btn-sm" @click="openNewCube()">+ Cube</button>
          <button class="btn-sm btn-ghost-sm" @click="openNewCubeGroup()">+ Group</button>
        </div>
      </div>
      <div class="panel-body">
        <!-- Ungrouped cubes -->
        <div v-if="ungroupedCubes.length || store.cubeGroups.length === 0">
          <div
            v-for="cube in ungroupedCubes"
            :key="cube.id"
            class="cube-row"
            @click="openEditCube(cube.id)"
          >
            <div class="cube-row-main">
              <span class="cube-name">{{ cube.name }}</span>
              <CategoryBadge :category="cube.category" />
            </div>
            <span class="cube-purpose">{{ cube.purpose || '—' }}</span>
            <div v-if="cube.entityIds.length" class="cube-dims">
              <span v-for="eid in cube.entityIds.slice(0,4)" :key="eid" class="dim-chip">
                {{ store.getEntityById(eid)?.name }}
              </span>
              <span v-if="cube.entityIds.length > 4" class="dim-chip muted">+{{ cube.entityIds.length - 4 }}</span>
            </div>
          </div>
        </div>

        <!-- Grouped cubes -->
        <div v-for="group in store.cubeGroups" :key="group.id" class="cube-group">
          <div class="group-header">
            <div class="group-label">
              <span class="group-dot" :style="{ background: group.color }" />
              {{ group.name }}
              <span class="group-count">{{ groupedCubes(group.id).length }}</span>
            </div>
            <div class="group-actions">
              <button class="icon-btn" @click="openNewCubeInGroup(group.id)">+</button>
              <button class="icon-btn" @click="editCubeGroup(group)">✎</button>
              <button class="icon-btn danger" @click="deleteCubeGroup(group)">✕</button>
            </div>
          </div>
          <div v-if="groupedCubes(group.id).length === 0" class="empty-group">No cubes</div>
          <div
            v-for="cube in groupedCubes(group.id)"
            :key="cube.id"
            class="cube-row"
            @click="openEditCube(cube.id)"
          >
            <div class="cube-row-main">
              <span class="cube-name">{{ cube.name }}</span>
              <CategoryBadge :category="cube.category" />
            </div>
            <span class="cube-purpose">{{ cube.purpose || '—' }}</span>
          </div>
        </div>

        <div v-if="store.cubes.length === 0" class="empty-state">
          <p>No cubes yet.</p>
          <button class="btn-sm" @click="openNewCube()">Create your first cube</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modals -->
  <EntityModal v-model="entityModalOpen" :entityId="selectedEntityId" :defaultGroupId="defaultGroupId" />
  <CubeModal v-model="cubeModalOpen" :cubeId="selectedCubeId" />

  <!-- Inline group name popups -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="groupModalOpen" class="modal-backdrop" @mousedown.self="groupModalOpen = false">
        <div class="modal-box group-modal">
          <div class="modal-header">
            <h2 class="modal-title">{{ groupModalTitle }}</h2>
            <button class="modal-close" @click="groupModalOpen = false">✕</button>
          </div>
          <div class="modal-body">
            <FormField label="Name">
              <input class="epm-input" v-model="groupForm.name" @keyup.enter="saveGroup" />
            </FormField>
            <div v-if="groupForm.hasColor" class="color-row">
              <FormField label="Color">
                <div class="color-swatches">
                  <button
                    v-for="c in COLOR_SWATCHES"
                    :key="c"
                    class="swatch"
                    :style="{ background: c }"
                    :class="{ selected: groupForm.color === c }"
                    @click="groupForm.color = c"
                  />
                </div>
              </FormField>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-ghost" @click="groupModalOpen = false">Cancel</button>
            <button class="btn-primary" @click="saveGroup">Save</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useEpmStore } from '@/stores/epm'
import CategoryBadge from '@/components/ui/CategoryBadge.vue'
import FormField from '@/components/ui/FormField.vue'
import EntityModal from '@/components/modals/EntityModal.vue'
import CubeModal from '@/components/modals/CubeModal.vue'

const store = useEpmStore()

// Entity modal
const entityModalOpen = ref(false)
const selectedEntityId = ref(null)
const defaultGroupId = ref(null)

function openNewEntity(groupId = null) {
  selectedEntityId.value = null
  defaultGroupId.value = groupId || store.entityGroups[0]?.id || null
  entityModalOpen.value = true
}
function openEditEntity(id) {
  selectedEntityId.value = id
  entityModalOpen.value = true
}

// Cube modal
const cubeModalOpen = ref(false)
const selectedCubeId = ref(null)

function openNewCube(groupId = null) {
  selectedCubeId.value = null
  cubeModalOpen.value = true
  if (groupId) pendingCubeGroupId.value = groupId
}
function openNewCubeInGroup(groupId) {
  selectedCubeId.value = null
  pendingCubeGroupId.value = groupId
  cubeModalOpen.value = true
}
function openEditCube(id) {
  selectedCubeId.value = id
  cubeModalOpen.value = true
}
const pendingCubeGroupId = ref(null)

// Computed lists
const ungroupedCubes = computed(() => store.cubes.filter(c => !c.groupId))
function groupedCubes(groupId) { return store.cubes.filter(c => c.groupId === groupId) }

// Group modals (inline simple)
const COLOR_SWATCHES = ['#6c8fff','#4ade80','#fb923c','#f9a8d4','#a78bfa','#60a5fa','#facc15','#f87171']
const groupModalOpen = ref(false)
const groupModalTitle = ref('')
const groupForm = ref({ name: '', color: '#6c8fff', hasColor: false })
let groupSaveFn = null

function openNewEntityGroup() {
  groupModalTitle.value = 'New Entity Group'
  groupForm.value = { name: '', hasColor: false }
  groupSaveFn = () => { if (groupForm.value.name) store.addEntityGroup(groupForm.value.name) }
  groupModalOpen.value = true
}
function editEntityGroup(group) {
  groupModalTitle.value = 'Edit Group'
  groupForm.value = { name: group.name, hasColor: false }
  groupSaveFn = () => { if (groupForm.value.name) store.updateEntityGroup(group.id, { name: groupForm.value.name }) }
  groupModalOpen.value = true
}
function deleteGroup(group) {
  if (confirm(`Delete group "${group.name}" and all its entities?`)) store.deleteEntityGroup(group.id)
}
function openNewCubeGroup() {
  groupModalTitle.value = 'New Cube Group'
  groupForm.value = { name: '', color: '#6c8fff', hasColor: true }
  groupSaveFn = () => { if (groupForm.value.name) store.addCubeGroup(groupForm.value.name, groupForm.value.color) }
  groupModalOpen.value = true
}
function editCubeGroup(group) {
  groupModalTitle.value = 'Edit Cube Group'
  groupForm.value = { name: group.name, color: group.color, hasColor: true }
  groupSaveFn = () => { if (groupForm.value.name) store.updateCubeGroup(group.id, { name: groupForm.value.name, color: groupForm.value.color }) }
  groupModalOpen.value = true
}
function deleteCubeGroup(group) {
  if (confirm(`Delete cube group "${group.name}"?`)) store.deleteCubeGroup(group.id)
}
function saveGroup() {
  if (groupSaveFn) groupSaveFn()
  groupModalOpen.value = false
}
</script>

<style scoped>
.catalogue {
  display: grid;
  grid-template-columns: 1fr 4px 1fr;
  height: 100%;
  overflow: hidden;
}

.divider {
  background: var(--border);
  width: 1px;
  margin: 0 auto;
}

.panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 28px 16px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.panel-title {
  font-family: 'DM Serif Display', serif;
  font-size: 20px;
  font-weight: 400;
  color: var(--text-primary);
  margin: 0;
}

.panel-actions { display: flex; gap: 8px; }

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 28px 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.entity-group, .cube-group { display: flex; flex-direction: column; gap: 2px; }

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0 6px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 4px;
}

.group-label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--text-secondary);
}

.group-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--accent);
  flex-shrink: 0;
}

.group-count {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 400;
  font-family: 'JetBrains Mono', monospace;
}

.group-actions { display: flex; gap: 4px; }

.icon-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  padding: 3px 6px;
  border-radius: 5px;
  transition: all 0.15s;
  line-height: 1;
}
.icon-btn:hover { color: var(--text-primary); background: var(--bg-hover); }
.icon-btn.danger:hover { color: #ef4444; background: rgba(239,68,68,0.1); }

.entity-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}
.entity-row:hover { background: var(--bg-hover); }
.entity-name {
  font-size: 13.5px;
  color: var(--text-primary);
  font-weight: 500;
  min-width: 120px;
}
.entity-desc {
  font-size: 12px;
  color: var(--text-muted);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cube-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}
.cube-row:hover { background: var(--bg-hover); }
.cube-row-main { display: flex; align-items: center; gap: 8px; }
.cube-name {
  font-size: 13.5px;
  color: var(--text-primary);
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
}
.cube-purpose { font-size: 12px; color: var(--text-muted); }
.cube-dims { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.dim-chip {
  padding: 2px 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 11px;
  color: var(--text-secondary);
  font-family: 'JetBrains Mono', monospace;
}
.dim-chip.muted { color: var(--text-muted); }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 48px 0;
  color: var(--text-muted);
  font-size: 13px;
  text-align: center;
}
.empty-group {
  font-size: 12px;
  color: var(--text-muted);
  font-style: italic;
  padding: 6px 10px;
}

.btn-sm {
  padding: 6px 14px;
  background: var(--accent);
  border: none;
  border-radius: 7px;
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: opacity 0.15s;
}
.btn-sm:hover { opacity: 0.85; }
.btn-ghost-sm {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.btn-ghost-sm:hover { opacity: 1; border-color: var(--border-active); color: var(--text-primary); }

/* Group modal */
.group-modal {
  width: 360px;
  background: var(--bg-surface);
  border: 1px solid var(--border-active);
  border-radius: 14px;
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 22px 16px; border-bottom: 1px solid var(--border);
}
.modal-title {
  font-family: 'DM Serif Display', serif; font-size: 17px;
  font-weight: 400; color: var(--text-primary); margin: 0;
}
.modal-close {
  background: none; border: none; color: var(--text-muted);
  font-size: 13px; cursor: pointer; padding: 4px 6px;
  border-radius: 6px; transition: all 0.15s;
}
.modal-close:hover { color: var(--text-primary); background: var(--bg-hover); }
.modal-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 16px; }
.modal-footer {
  padding: 14px 22px; border-top: 1px solid var(--border);
  display: flex; justify-content: flex-end; gap: 8px;
}
.color-row {}
.color-swatches { display: flex; gap: 8px; }
.swatch {
  width: 24px; height: 24px; border-radius: 50%;
  border: 2px solid transparent; cursor: pointer; transition: all 0.15s;
}
.swatch.selected { border-color: #fff; transform: scale(1.15); }
.epm-input {
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  color: var(--text-primary);
  font-size: 13.5px;
  font-family: 'DM Sans', sans-serif;
  width: 100%;
  outline: none;
  transition: border-color 0.15s;
}
.epm-input:focus { border-color: var(--accent); }
.btn-primary {
  padding: 8px 20px; background: var(--accent); border: none; border-radius: 8px;
  color: #fff; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif;
  cursor: pointer;
}
.btn-ghost {
  padding: 8px 16px; background: none; border: 1px solid var(--border); border-radius: 8px;
  color: var(--text-secondary); font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer;
}
</style>
