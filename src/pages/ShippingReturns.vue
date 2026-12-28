<script setup>
import { FREE_SHIPPING_FROM, SHIPPING_CHARGE, formatPrice } from '../data/catalog'
import { hasContact } from '../data/store'
import { usePageMeta } from '../composables/usePageMeta'

usePageMeta('Shipping & exchanges', 'SHOMARU shipping charges, Cash on Delivery and exchanges.')
</script>
<template>
  <main class="shop-page info-page">
    <h1>Shipping &amp; exchanges</h1>
    <h2>Shipping</h2>
    <p>We deliver across India. Shipping is {{formatPrice(SHIPPING_CHARGE)}}, and free on orders of {{formatPrice(FREE_SHIPPING_FROM)}} or more. The charge is shown before you place your order.</p>
    <h2>Payment</h2>
    <p>We accept Cash on Delivery. You pay when your order arrives.</p>
    <h2>Exchanges</h2>
    <p>You can ask for an exchange within 7 days of delivery. <RouterLink v-if="hasContact" to="/contact">Contact us</RouterLink><template v-if="hasContact"> with your order number.</template></p>
  </main>
</template>
