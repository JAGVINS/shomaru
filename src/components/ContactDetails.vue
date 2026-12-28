<script setup>
import { STORE } from '../data/store'
</script>
<template>
  <p v-if="STORE.phone">Phone: <a :href="`tel:${STORE.phone.replace(/[^+\d]/g, '')}`">{{STORE.phone}}</a></p>
  <p v-if="STORE.email">Email: <a :href="`mailto:${STORE.email}`">{{STORE.email}}</a></p>
  <p v-if="STORE.address">Address: {{STORE.address}}</p>
</template>
