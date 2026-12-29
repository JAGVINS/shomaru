<script setup>
import { nextTick } from 'vue'
import { Minus, Plus } from 'lucide-vue-next'

const props = defineProps({
  modelValue: { type: Number, required: true },
  max: { type: Number, required: true },
  label: { type: String, default: 'Quantity' },
})
const emit = defineEmits(['update:modelValue'])

const step = by => emit('update:modelValue', Math.min(props.max, Math.max(1, props.modelValue + by)))
// Typed values go to the parent as they are; show whatever it decides to keep.
async function typed(e) {
  const input = e.target
  emit('update:modelValue', Number(input.value))
  await nextTick()
  input.value = props.modelValue
}
</script>
<template>
  <div class="stepper" role="group" :aria-label="label">
    <button type="button" aria-label="Decrease quantity" :disabled="modelValue <= 1" @click="step(-1)"><Minus aria-hidden="true"/></button>
    <input type="number" inputmode="numeric" min="1" :max="max" :value="modelValue" :aria-label="label" @change="typed">
    <button type="button" aria-label="Increase quantity" :disabled="modelValue >= max" @click="step(1)"><Plus aria-hidden="true"/></button>
  </div>
</template>
