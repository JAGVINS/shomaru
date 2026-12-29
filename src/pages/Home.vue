<script setup>
import { onMounted, ref } from 'vue'
import { Banknote, RefreshCw, ShieldCheck, Truck } from 'lucide-vue-next'
import { listFeatured } from '../services/products'
import { usePageMeta } from '../composables/usePageMeta'
import ProductGrid from '../components/ProductGrid.vue'

const products = ref([])
const loading = ref(true)
const error = ref(false)

async function load() {
  loading.value = true
  error.value = false
  try { products.value = await listFeatured() } catch { error.value = true }
  loading.value = false
}
onMounted(load)
usePageMeta()

// [label, unsplash photo id, shop category filter]
const categories = [
  ['Formal Shoes', 'photo-1533867617858-e7b97e060509', 'Formal Shoes'],
  ['Loafers', 'photo-1616406432452-07bc5938759d', 'Loafers'],
  ['Casual Shoes', 'photo-1449505278894-297fdb3edbc1', 'Casual Shoes'],
  ['Boots', 'photo-1608256246200-53e635b5b65f', 'Chelsea Boots'],
  ['Derby Shoes', 'photo-1614252235316-8c857d38b5f4', 'Derby Shoes'],
]
</script>
<template><main><section class="hero"><div class="hero-copy"><em>Premium</em><h1>Leather Footwear</h1><p>Timeless Style. Everyday Comfort.</p><span class="gold-rule"></span><RouterLink class="button" to="/shop">Shop Collection <b>→</b></RouterLink></div></section><section id="collections" class="category-strip"><RouterLink v-for="c in categories" :key="c[0]" :to="{ path: '/shop', query: { category: c[2] } }"><img :src="`https://images.unsplash.com/${c[1]}?auto=format&fit=crop&w=280&q=75`" :alt="c[0]" loading="lazy"><span>{{c[0]}}</span></RouterLink></section><section v-if="loading || error || products.length" class="section"><div class="section-title"><span></span><h2>Best Sellers</h2><span></span></div><ProductGrid :products="products" :loading="loading" :error="error" @retry="load"/></section><section id="story" class="story"><div><p class="eyebrow">A legacy in every detail</p><h2>Made to move<br>with you.</h2><p>Thoughtful design, considered materials and a quiet confidence that lasts well beyond the season.</p><RouterLink to="/shop" class="text-link">Discover our collection　→</RouterLink></div><img src="https://images.unsplash.com/photo-1614253429340-98120bd6d753?auto=format&fit=crop&w=1000&q=80" alt="Brown leather wingtip shoes" loading="lazy"></section><section class="trust"><div><ShieldCheck aria-hidden="true"/><span>Genuine Leather<small>Selected Materials</small></span></div><div><Truck aria-hidden="true"/><span>Delivery<small>Across India</small></span></div><div><RefreshCw aria-hidden="true"/><span>Easy Exchange<small>Within 7 days</small></span></div><div><Banknote aria-hidden="true"/><span>Cash on Delivery<small>Pay when it arrives</small></span></div></section></main></template>
