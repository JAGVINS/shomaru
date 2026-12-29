<script setup>
import { computed, useAttrs } from 'vue'
import { ChevronDown, CircleAlert } from 'lucide-vue-next'

// One look for every field. Extra attributes (autocomplete, maxlength…) reach the control itself.
defineOptions({ inheritAttrs: false })
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  as: { type: String, default: 'input' }, // input | textarea | select
  options: { type: Array, default: () => [] }, // select only: [{ value, label }]
  prefix: { type: String, default: '' },
  error: { type: String, default: '' },
})
const attrs = useAttrs()
const model = defineModel({ type: String, default: '' })

const controlAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest })

// The label rests inside an empty field and moves up once there is something to show.
const filled = computed(() => props.as === 'select'
  ? Boolean(props.options.find(o => o.value === model.value)?.label)
  : Boolean(model.value))
</script>
<template>
  <div class="field" :class="[$attrs.class, { filled, invalid: error, 'has-prefix': prefix, 'is-area': as === 'textarea' }]">
    <div class="field-box">
      <span v-if="prefix" class="field-prefix" aria-hidden="true">{{prefix}}</span>
      <select v-if="as === 'select'" :id="id" v-model="model" v-bind="controlAttrs" :aria-invalid="Boolean(error)" :aria-describedby="`${id}-error`">
        <option v-for="o in options" :key="o.value" :value="o.value" :hidden="!o.label">{{o.label}}</option>
      </select>
      <textarea v-else-if="as === 'textarea'" :id="id" v-model="model" rows="3" v-bind="controlAttrs" :aria-invalid="Boolean(error)" :aria-describedby="`${id}-error`"></textarea>
      <input v-else :id="id" v-model="model" v-bind="controlAttrs" :aria-invalid="Boolean(error)" :aria-describedby="`${id}-error`">
      <label :for="id">{{label}}</label>
      <ChevronDown v-if="as === 'select'" class="field-chevron" aria-hidden="true"/>
    </div>
    <span :id="`${id}-error`" class="field-error"><template v-if="error"><CircleAlert aria-hidden="true"/>{{error}}</template></span>
  </div>
</template>
