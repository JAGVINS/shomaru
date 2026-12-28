<script setup>
import { ShoppingBag, Menu, Search } from 'lucide-vue-next'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCart } from './stores/cart'
import { isDemo } from './services/products'
import { FREE_SHIPPING_FROM, formatPrice } from './data/catalog'
import { hasContact } from './data/store'
import ContactDetails from './components/ContactDetails.vue'

const cart = useCart()
const route = useRoute()
const open = ref(false)
// close the mobile menu after navigating
watch(() => route.fullPath, () => { open.value = false })
</script>
<template><div v-if="isDemo" class="demo-banner" role="note">Demo catalogue: sample products only. Add Supabase keys to .env to load real data.</div><div class="announcement"><span>▰ &nbsp; Free Shipping on Orders of {{formatPrice(FREE_SHIPPING_FROM)}} or More</span><RouterLink class="announce-right" to="/shipping-returns">Shipping &amp; Exchanges</RouterLink></div><header><button class="hamb" aria-label="Toggle menu" :aria-expanded="open" @click="open=!open"><Menu/></button><RouterLink class="logo" to="/"><b>Ｓ</b><span>SHOMARU<small>LEATHER FOOTWEAR</small></span></RouterLink><nav :class="{shown:open}"><RouterLink to="/" exact-active-class="router-link-active" active-class="">Home</RouterLink><RouterLink to="/shop">Men</RouterLink><RouterLink to="/#collections" active-class="" exact-active-class="">Collections</RouterLink><RouterLink to="/#story" active-class="" exact-active-class="">About</RouterLink><RouterLink v-if="hasContact" to="/contact">Contact</RouterLink></nav><div class="head-icons"><RouterLink to="/shop" aria-label="Search"><Search/></RouterLink><RouterLink to="/cart" aria-label="Shopping cart"><ShoppingBag/><i>{{cart.count}}</i></RouterLink></div></header><RouterView/><footer id="footer"><div class="logo"><b>Ｓ</b><span>SHOMARU<small>LEATHER FOOTWEAR</small></span></div><div>Timeless leather. Refined for every step.</div><div v-if="hasContact" class="footer-contact"><ContactDetails/></div><div class="footer-links"><span>© {{ new Date().getFullYear() }} SHOMARU</span><RouterLink to="/shipping-returns">Shipping &amp; Exchanges</RouterLink><RouterLink to="/privacy">Privacy</RouterLink><RouterLink v-if="hasContact" to="/contact">Contact</RouterLink></div></footer></template>
