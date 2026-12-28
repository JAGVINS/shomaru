<script setup>
import { formatPrice } from '../data/catalog'
import { lastOrder } from '../services/orders'
import { usePageMeta } from '../composables/usePageMeta'

const order = lastOrder()
usePageMeta(order ? 'Order placed' : 'Order not found')
</script>
<template>
  <main class="shop-page empty">
    <template v-if="order">
      <p class="eyebrow">THANK YOU</p>
      <h1>Your order is placed.</h1>
      <p>Order number <b>{{order.number}}</b>. Please save it for any questions about your order.</p>
      <p v-for="i in order.items" :key="`${i.name}-${i.size}`">{{i.name}} · Size {{i.size}} × {{i.qty}}</p>
      <p>Pay <b>{{formatPrice(order.total)}}</b> in cash on delivery. If we need to reach you, we'll use {{order.phone}}.</p>
    </template>
    <h2 v-else>We couldn't find a recent order.</h2>
    <RouterLink class="button" to="/shop">Continue shopping</RouterLink>
  </main>
</template>
