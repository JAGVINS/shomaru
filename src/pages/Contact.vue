<script setup>
import { hasContact } from '../data/store'
import { usePageMeta } from '../composables/usePageMeta'
import ContactDetails from '../components/ContactDetails.vue'

usePageMeta('Contact')
</script>
<template>
  <main class="shop-page info-page">
    <h1>Contact</h1>
    <template v-if="hasContact">
      <p>For help with an order, please have your order number ready.</p>
      <ContactDetails/>
    </template>
    <p v-else>Contact details are not available yet.</p>
  </main>
</template>
