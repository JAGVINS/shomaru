<script setup>
import { computed, onWatcherCleanup, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, X } from 'lucide-vue-next'
import { CATEGORIES, PAGE_SIZE, PRICE_BANDS, SORTS } from '../data/catalog'
import { listProducts } from '../services/products'
import { usePageMeta } from '../composables/usePageMeta'
import FormField from '../components/FormField.vue'
import ProductGrid from '../components/ProductGrid.vue'

const labelled = entries => Object.entries(entries).map(([value, { label }]) => ({ value, label }))
const CATEGORY_OPTIONS = [{ value: '', label: 'All categories' }, ...CATEGORIES.map(c => ({ value: c, label: c }))]
const PRICE_OPTIONS = [{ value: '', label: 'Any price' }, ...labelled(PRICE_BANDS)]
const SORT_OPTIONS = labelled(SORTS)

const route = useRoute()
const router = useRouter()

// The URL is the source of truth, so filtered views can be shared and Back works.
const filters = computed(() => {
  const { q, category, price, sort, page } = route.query
  return {
    q: typeof q === 'string' ? q : '',
    category: CATEGORIES.includes(category) ? category : '',
    price: Object.hasOwn(PRICE_BANDS, price) ? price : '',
    sort: Object.hasOwn(SORTS, sort) ? sort : 'popular',
    page: /^[1-9]\d{0,4}$/.test(page) ? Number(page) : 1,
  }
})

const items = ref([])
const total = ref(0)
const loading = ref(true)
const error = ref(false)
const attempt = ref(0)
const pages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const filtered = computed(() => Boolean(filters.value.q || filters.value.category || filters.value.price))

const pageQuery = page => ({ ...route.query, page: page > 1 ? page : undefined })
// Changing any filter goes back to the first page.
const setFilter = (key, value) => router.replace({ query: { ...route.query, [key]: value || undefined, page: undefined } })

const search = ref(filters.value.q)
watch(() => filters.value.q, v => { if (v !== search.value.trim()) search.value = v })
watch(search, v => {
  const timer = setTimeout(() => { if (v.trim() !== filters.value.q) setFilter('q', v.trim()) }, 300)
  onWatcherCleanup(() => clearTimeout(timer))
})

function clearSearch() {
  search.value = ''
  document.getElementById('shop-search')?.focus()
}

// Compare by value: unrelated navigation must not refetch.
watch([() => JSON.stringify(filters.value), attempt], async () => {
  const controller = new AbortController()
  onWatcherCleanup(() => controller.abort())
  loading.value = true
  error.value = false
  try {
    const result = await listProducts(filters.value, controller.signal)
    if (controller.signal.aborted) return
    items.value = result.items
    total.value = result.total
    // A stale link can point past the last page.
    if (filters.value.page > pages.value) router.replace({ query: pageQuery(pages.value) })
  } catch {
    if (controller.signal.aborted) return
    error.value = true
  }
  loading.value = false
}, { immediate: true })

usePageMeta(() => filters.value.category || 'Shop', () => `Browse SHOMARU ${filters.value.category || 'leather footwear'} for men.`)
</script>
<template>
  <main class="shop-page">
    <p class="eyebrow">SHOMARU / COLLECTION</p>
    <h1>Find your footing.</h1>
    <div class="shop-tools">
      <div class="search-box" role="search">
        <Search aria-hidden="true"/>
        <input id="shop-search" v-model="search" type="search" maxlength="80" placeholder="Search footwear…" aria-label="Search footwear" autocomplete="off" enterkeyhint="search">
        <button v-if="search" type="button" aria-label="Clear search" @click="clearSearch"><X aria-hidden="true"/></button>
      </div>
      <FormField id="shop-category" as="select" label="Category" :options="CATEGORY_OPTIONS" :class="{ active: filters.category }" :model-value="filters.category" @update:model-value="v => setFilter('category', v)"/>
      <FormField id="shop-price" as="select" label="Price" :options="PRICE_OPTIONS" :class="{ active: filters.price }" :model-value="filters.price" @update:model-value="v => setFilter('price', v)"/>
      <FormField id="shop-sort" as="select" label="Sort by" :options="SORT_OPTIONS" :model-value="filters.sort" @update:model-value="v => setFilter('sort', v)"/>
    </div>
    <p v-if="!error" class="result-count" role="status">{{loading ? 'Loading…' : `${total} ${total === 1 ? 'style' : 'styles'}`}}</p>
    <ProductGrid :products="items" :loading="loading" :error="error" :skeletons="8" @retry="attempt++"/>
    <div v-if="!loading && !error && !total" class="load-error">
      <p>{{filtered ? 'No shoes match those filters.' : 'New styles are on their way.'}}</p>
      <RouterLink v-if="filtered" class="button" to="/shop">Clear filters</RouterLink>
    </div>
    <div v-if="!error && pages > 1" class="pager" role="navigation" aria-label="Pages">
      <RouterLink v-if="filters.page > 1" :to="{ query: pageQuery(filters.page - 1) }" rel="prev">← Previous</RouterLink>
      <span>Page {{filters.page}} of {{pages}}</span>
      <RouterLink v-if="filters.page < pages" :to="{ query: pageQuery(filters.page + 1) }" rel="next">Next →</RouterLink>
    </div>
  </main>
</template>
