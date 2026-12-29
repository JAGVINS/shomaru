<script setup>
import { computed } from 'vue'
import { MAX_QTY, shippingFor } from '../data/catalog'
import { useCart } from '../stores/cart'
import { usePageMeta } from '../composables/usePageMeta'
import ProductImage from '../components/ProductImage.vue'
import QtyStepper from '../components/QtyStepper.vue'

const cart = useCart()
const shipping = computed(() => shippingFor(cart.total))
usePageMeta('Shopping bag')
</script>
<template><main class="cart-page"><p class="eyebrow">YOUR SELECTION</p><h1>Shopping bag</h1><div v-if="cart.items.length" class="cart-layout"><div><article v-for="i in cart.items" :key="`${i.id}-${i.size}`" class="cart-row"><ProductImage :src="i.image" :alt="i.name"/><div class="cart-desc"><h3>{{i.name}}</h3><p>Size {{i.size}} · ₹{{i.price.toLocaleString('en-IN')}}</p><div class="cart-controls"><QtyStepper :model-value="i.qty" :max="MAX_QTY" :label="`Quantity of ${i.name}, size ${i.size}`" @update:model-value="q => cart.update(i, q)"/><button class="remove" @click="cart.remove(i.id,i.size)">Remove</button></div></div><strong>₹{{(i.price*i.qty).toLocaleString('en-IN')}}</strong></article><RouterLink class="text-link" to="/shop">← Continue shopping</RouterLink></div><aside class="summary"><h2>Order summary</h2><p>Subtotal <b>₹{{cart.total.toLocaleString('en-IN')}}</b></p><p>Shipping <b>{{shipping ? '₹' + shipping : 'Free'}}</b></p><hr><p class="total">Total <b>₹{{(cart.total + shipping).toLocaleString('en-IN')}}</b></p><RouterLink class="button" to="/checkout">Proceed to Checkout</RouterLink><small>Cash on Delivery</small></aside></div><div v-else class="empty"><h2>Your bag is waiting.</h2><p>Discover leather footwear made for every step.</p><RouterLink class="button" to="/shop">Explore the collection</RouterLink></div></main></template>
