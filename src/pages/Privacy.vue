<script setup>
import { hasContact } from '../data/store'
import { usePageMeta } from '../composables/usePageMeta'

usePageMeta('Privacy', 'What information SHOMARU collects and how it is used.')
</script>
<template>
  <main class="shop-page info-page">
    <h1>Privacy</h1>
    <h2>What we collect</h2>
    <p>When you place an order, we save your name, email, mobile number, delivery address and what you ordered. We use this to deliver your order and to contact you about it.</p>
    <h2>Where it is kept</h2>
    <p>Orders are stored in our database, hosted by Supabase. A copy of each new order is emailed to us through Resend, an email service. Order details cannot be viewed publicly on this website.</p>
    <h2>In your browser</h2>
    <p>Your shopping bag is saved in your browser so it is there when you return. Your latest order summary, including your mobile number, is kept only until you close the tab.</p>
    <h2>Other services</h2>
    <p>This website loads fonts from Google and may load photos from Unsplash. Those services receive your IP address when they do.</p>
    <template v-if="hasContact">
      <h2>Questions</h2>
      <p>To ask about your information, or to have it corrected or deleted, please <RouterLink to="/contact">contact us</RouterLink>.</p>
    </template>
  </main>
</template>
