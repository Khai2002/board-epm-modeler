<template>
  <span class="badge" :style="{ color: color, background: bg, borderColor: color }">
    {{ category }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { CATEGORY_COLORS } from '@/stores/epm'

const props = defineProps({ category: String })

const color = computed(() => CATEGORY_COLORS[props.category] || 'var(--text-secondary)')
const bg = computed(() => {
  const map = {
    Input: 'var(--cat-input-dim)',
    Integration: 'var(--cat-integration-dim)',
    Technical: 'var(--cat-technical-dim)',
    Result: 'var(--cat-result-dim)',
    Reference: 'var(--cat-reference-dim)',
  }
  return map[props.category] || 'var(--bg-elevated)'
})
</script>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid;
  font-size: 11px;
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
</style>
