import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'

export const CUBE_CATEGORIES = ['Input', 'Integration', 'Technical', 'Result', 'Reference']
export const VERSION_MUTABILITY = ['Open only', 'Locked', 'Rolling']

export const CONNECTION_TYPES = [
  { value: 'Derives', color: 'var(--rel-derives)' },
  { value: 'Synchronizes', color: 'var(--rel-synchronizes)' },
  { value: 'Overrides', color: 'var(--rel-overrides)' },
  { value: 'Seeds', color: 'var(--rel-seeds)' },
  { value: 'Validates', color: 'var(--rel-validates)' },
  { value: 'Aggregates into', color: 'var(--rel-aggregates)' },
]

export const CONNECTION_STRENGTHS = ['Hard', 'Soft', 'Conditional']

export const CATEGORY_COLORS = {
  Input: 'var(--cat-input)',
  Integration: 'var(--cat-integration)',
  Technical: 'var(--cat-technical)',
  Result: 'var(--cat-result)',
  Reference: 'var(--cat-reference)',
}

export const useEpmStore = defineStore('epm', () => {
  // ── Entity Groups & Entities ────────────────────────────────────
  const entityGroups = ref([
    {
      id: uuidv4(),
      name: 'Time',
      entities: [
        { id: uuidv4(), name: 'Month', description: 'Calendar month dimension' },
        { id: uuidv4(), name: 'Year', description: 'Fiscal year dimension' },
      ]
    },
    {
      id: uuidv4(),
      name: 'Organisation',
      entities: [
        { id: uuidv4(), name: 'Cost Center', description: 'Organisational cost center' },
        { id: uuidv4(), name: 'Legal Entity', description: 'Legal reporting entity' },
      ]
    },
    {
      id: uuidv4(),
      name: 'Finance',
      entities: [
        { id: uuidv4(), name: 'Account', description: 'Chart of accounts' },
        { id: uuidv4(), name: 'Currency', description: 'ISO currency codes' },
      ]
    },
  ])

  // ── Cube Groups & Cubes ─────────────────────────────────────────
  const cubeGroups = ref([
    { id: uuidv4(), name: 'Budget', color: '#6c8fff' },
    { id: uuidv4(), name: 'Actuals', color: '#4ade80' },
  ])

  const cubes = ref([
    {
      id: uuidv4(),
      name: 'Budget_Input',
      category: 'Input',
      purpose: 'Monthly budget entry by cost center and account',
      groupId: null,
      entityIds: [],
      versionAware: true,
      versionScope: 'Budget_*, Forecast_*',
      versionMutability: 'Open only',
      notes: '',
    },
    {
      id: uuidv4(),
      name: 'Budget_Consolidated',
      category: 'Result',
      purpose: 'Company-level consolidated budget with FX applied, used for reporting',
      groupId: null,
      entityIds: [],
      versionAware: true,
      versionScope: 'Budget_*, Forecast_*',
      versionMutability: 'Locked',
      notes: '',
    },
    {
      id: uuidv4(),
      name: 'Actuals_Integration',
      category: 'Integration',
      purpose: 'Raw actuals loaded from ERP via DataReader',
      groupId: null,
      entityIds: [],
      versionAware: true,
      versionScope: 'Actuals',
      versionMutability: 'Locked',
      notes: '',
    },
    {
      id: uuidv4(),
      name: 'FX_Rates',
      category: 'Reference',
      purpose: 'Monthly exchange rates used for local currency conversion',
      groupId: null,
      entityIds: [],
      versionAware: false,
      versionScope: '',
      versionMutability: 'Open only',
      notes: '',
    },
  ])

  // ── Canvas Nodes & Edges (Vue Flow) ─────────────────────────────
  const canvasNodes = ref([])
  const canvasEdges = ref([])

  // ── Canvas Groups ───────────────────────────────────────────────
  const canvasGroups = ref([])

  // ── Warnings toggle ─────────────────────────────────────────────
  const warningsEnabled = ref(true)

  // ── Computed ────────────────────────────────────────────────────
  const allEntities = computed(() =>
    entityGroups.value.flatMap(g => g.entities.map(e => ({ ...e, groupId: g.id, groupName: g.name })))
  )

  const getCubeById = (id) => cubes.value.find(c => c.id === id)
  const getEntityById = (id) => allEntities.value.find(e => e.id === id)
  const getGroupById = (id) => entityGroups.value.find(g => g.id === id)
  const getCubeGroupById = (id) => cubeGroups.value.find(g => g.id === id)

  // ── Entity Actions ───────────────────────────────────────────────
  function addEntityGroup(name) {
    entityGroups.value.push({ id: uuidv4(), name, entities: [] })
  }

  function updateEntityGroup(id, patch) {
    const g = entityGroups.value.find(g => g.id === id)
    if (g) Object.assign(g, patch)
  }

  function deleteEntityGroup(id) {
    const idx = entityGroups.value.findIndex(g => g.id === id)
    if (idx !== -1) entityGroups.value.splice(idx, 1)
  }

  function addEntity(groupId, name, description = '') {
    const group = entityGroups.value.find(g => g.id === groupId)
    if (group) group.entities.push({ id: uuidv4(), name, description })
  }

  function updateEntity(groupId, entityId, patch) {
    const group = entityGroups.value.find(g => g.id === groupId)
    if (!group) return
    const entity = group.entities.find(e => e.id === entityId)
    if (entity) Object.assign(entity, patch)
  }

  function deleteEntity(groupId, entityId) {
    const group = entityGroups.value.find(g => g.id === groupId)
    if (!group) return
    const idx = group.entities.findIndex(e => e.id === entityId)
    if (idx !== -1) group.entities.splice(idx, 1)
    // Remove from cubes
    cubes.value.forEach(c => {
      c.entityIds = c.entityIds.filter(id => id !== entityId)
    })
  }

  // ── Cube Actions ─────────────────────────────────────────────────
  function addCube(data = {}) {
    const cube = {
      id: uuidv4(),
      name: data.name || 'New_Cube',
      category: data.category || 'Input',
      purpose: data.purpose || '',
      groupId: data.groupId || null,
      entityIds: data.entityIds || [],
      versionAware: data.versionAware ?? false,
      versionScope: data.versionScope || '',
      versionMutability: data.versionMutability || 'Open only',
      notes: data.notes || '',
    }
    cubes.value.push(cube)
    return cube
  }

  function updateCube(id, patch) {
    const cube = cubes.value.find(c => c.id === id)
    if (cube) Object.assign(cube, patch)
  }

  function deleteCube(id) {
    const idx = cubes.value.findIndex(c => c.id === id)
    if (idx !== -1) cubes.value.splice(idx, 1)
    // Remove canvas node
    canvasNodes.value = canvasNodes.value.filter(n => n.id !== id)
    // Remove edges involving this cube
    canvasEdges.value = canvasEdges.value.filter(e => e.source !== id && e.target !== id)
  }

  // ── Cube Group Actions ───────────────────────────────────────────
  function addCubeGroup(name, color = '#6c8fff') {
    cubeGroups.value.push({ id: uuidv4(), name, color })
  }

  function updateCubeGroup(id, patch) {
    const g = cubeGroups.value.find(g => g.id === id)
    if (g) Object.assign(g, patch)
  }

  function deleteCubeGroup(id) {
    const idx = cubeGroups.value.findIndex(g => g.id === id)
    if (idx !== -1) cubeGroups.value.splice(idx, 1)
    cubes.value.forEach(c => { if (c.groupId === id) c.groupId = null })
  }

  // ── Canvas Actions ───────────────────────────────────────────────
  function addCubeToCanvas(cubeId, position = { x: 100, y: 100 }) {
    if (canvasNodes.value.find(n => n.id === cubeId)) return
    canvasNodes.value.push({
      id: cubeId,
      type: 'cube',
      position,
      data: { cubeId }
    })
  }

  function updateNodePosition(id, position) {
    const node = canvasNodes.value.find(n => n.id === id)
    if (node) node.position = position
  }

  function addEdge(edge) {
    const id = uuidv4()
    canvasEdges.value.push({
      id,
      source: edge.source,
      target: edge.target,
      type: 'connection',
      data: {
        connectionType: edge.connectionType || 'Derives',
        strength: edge.strength || 'Hard',
        condition: edge.condition || '',
        notes: edge.notes || '',
      }
    })
    return id
  }

  function updateEdge(id, patch) {
    const edge = canvasEdges.value.find(e => e.id === id)
    if (edge) Object.assign(edge.data, patch)
  }

  function deleteEdge(id) {
    canvasEdges.value = canvasEdges.value.filter(e => e.id !== id)
  }

  function removeNodeFromCanvas(nodeId) {
    canvasNodes.value = canvasNodes.value.filter(n => n.id !== nodeId)
    canvasEdges.value = canvasEdges.value.filter(e => e.source !== nodeId && e.target !== nodeId)
  }

  // ── YAML Export ─────────────────────────────────────────────────
  function exportYaml() {
    const lines = ['cubes:']
    cubes.value.forEach(cube => {
      lines.push(`  - name: ${cube.name}`)
      lines.push(`    category: ${cube.category}`)
      lines.push(`    purpose: "${cube.purpose}"`)
      lines.push(`    version_aware: ${cube.versionAware}`)
      if (cube.versionAware) {
        lines.push(`    version_scope: [${cube.versionScope}]`)
        lines.push(`    version_mutability: ${cube.versionMutability}`)
      }
      const rels = canvasEdges.value.filter(e => e.source === cube.id)
      if (rels.length) {
        lines.push('    relationships:')
        rels.forEach(e => {
          const target = getCubeById(e.target)
          if (!target) return
          lines.push(`      - to: ${target.name}`)
          lines.push(`        type: ${e.data.connectionType}`)
          lines.push(`        strength: ${e.data.strength}`)
          if (e.data.condition) lines.push(`        condition: "${e.data.condition}"`)
          if (e.data.notes) lines.push(`        note: "${e.data.notes}"`)
        })
      }
    })
    return lines.join('\n')
  }

  return {
    entityGroups, cubeGroups, cubes, canvasNodes, canvasEdges, canvasGroups, warningsEnabled,
    allEntities,
    getCubeById, getEntityById, getGroupById, getCubeGroupById,
    addEntityGroup, updateEntityGroup, deleteEntityGroup,
    addEntity, updateEntity, deleteEntity,
    addCube, updateCube, deleteCube,
    addCubeGroup, updateCubeGroup, deleteCubeGroup,
    addCubeToCanvas, updateNodePosition, removeNodeFromCanvas,
    addEdge, updateEdge, deleteEdge,
    exportYaml,
  }
})
