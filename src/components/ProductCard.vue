<script setup>
import { formatPrice } from '../data/catalog'
import ProductImage from './ProductImage.vue'

defineProps({ product: { type: Object, required: true } })
</script>
<template>
  <RouterLink :to="`/product/${product.slug}`" class="product-card">
    <div class="product-photo">
      <ProductImage :src="product.image" :alt="product.name"/>
      <span v-if="product.stock < 1" class="badge">Sold out</span>
    </div>
    <div class="product-info">
      <div class="product-name">{{product.name}}</div>
      <div class="product-meta">
        <strong>{{formatPrice(product.price)}}</strong>
        <s v-if="product.old">{{formatPrice(product.old)}}</s>
      </div>
      <small v-if="product.sizes.length" class="product-sizes">Sizes {{product.sizes.join(', ')}}</small>
    </div>
  </RouterLink>
</template>
