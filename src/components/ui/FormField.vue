<template>
  <div class="field">
    <label v-if="label" class="field-label">{{ label }}</label>
    <slot />
    <p v-if="hint" class="field-hint">{{ hint }}</p>
  </div>
</template>

<script setup>
defineProps({ label: String, hint: String })
</script>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field-label {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}
.field-hint {
  font-size: 11.5px;
  color: var(--text-muted);
  margin: 0;
}
</style>
