<script setup>
import ProductCard from './ProductCard.vue'

defineProps({
  products: { type: Array, required: true },
  loading: Boolean,
  error: Boolean,
  skeletons: { type: Number, default: 4 },
})
defineEmits(['retry'])
</script>
<template>
  <div v-if="error" class="load-error" role="alert">
    <p>We couldn't load the collection just now.</p>
    <button class="button" @click="$emit('retry')">Try again</button>
  </div>
  <div v-else-if="loading && !products.length" class="products-grid" aria-busy="true" aria-label="Loading products">
    <div v-for="n in skeletons" :key="n" class="product-card skeleton"><div class="product-photo"></div><div class="product-info"></div></div>
  </div>
  <div v-else class="products-grid" :class="{ refreshing: loading }" :aria-busy="loading">
    <ProductCard v-for="p in products" :key="p.id" :product="p"/>
  </div>
</template>
