<script setup>
import { ref, watch } from 'vue'

const props = defineProps({ src: { type: String, default: '' }, alt: { type: String, required: true }, eager: Boolean })
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
</script>
<template>
  <img v-if="src && !failed" :src="src" :alt="alt" :loading="eager ? 'eager' : 'lazy'" @error="failed = true">
  <div v-else class="image-placeholder" role="img" :aria-label="`${alt}: photo coming soon`">Photo coming soon</div>
</template>
