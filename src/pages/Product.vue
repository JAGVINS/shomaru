<script setup>
import { computed, onWatcherCleanup, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FREE_SHIPPING_FROM, MAX_QTY, SHIPPING_CHARGE, formatPrice } from '../data/catalog'
import { getProduct, listRelated } from '../services/products'
import { usePageMeta } from '../composables/usePageMeta'
import { useCart } from '../stores/cart'
import ProductGrid from '../components/ProductGrid.vue'
import ProductImage from '../components/ProductImage.vue'
import QtyStepper from '../components/QtyStepper.vue'

const route = useRoute()
const router = useRouter()
const cart = useCart()

const product = ref(null)
const related = ref([])
const status = ref('loading') // loading | ready | missing | error
const attempt = ref(0)
const photo = ref(0)
const size = ref(null)
const qty = ref(1)
const error = ref('')
const notice = ref('')

const maxQty = computed(() => Math.min(MAX_QTY, product.value?.stock ?? 0))
const available = computed(() => maxQty.value > 0 && product.value.sizes.length > 0)

// The component is reused when moving between products: reset the form.
watch([() => route.params.slug, attempt], async ([slug]) => {
  if (!slug) return // leaving the page
  const controller = new AbortController()
  onWatcherCleanup(() => controller.abort())
  status.value = 'loading'
  product.value = null
  related.value = []
  photo.value = 0
  size.value = null
  qty.value = 1
  error.value = ''
  notice.value = ''
  try {
    const found = await getProduct(slug, controller.signal)
    if (controller.signal.aborted) return
    product.value = found
    status.value = found ? 'ready' : 'missing'
  } catch {
    if (!controller.signal.aborted) status.value = 'error'
    return
  }
  if (!product.value) return
  try {
    const rows = await listRelated(product.value, controller.signal)
    if (!controller.signal.aborted) related.value = rows
  } catch { /* related products are optional */ }
}, { immediate: true })

function add(buy = false) {
  notice.value = ''
  if (!available.value) return
  if (!product.value.sizes.includes(size.value)) { error.value = 'Please select your size to continue.'; return }
  const n = Number(qty.value)
  if (!Number.isInteger(n) || n < 1 || n > maxQty.value) {
    error.value = maxQty.value === 1 ? 'Only 1 pair is available.' : `Quantity must be between 1 and ${maxQty.value}.`
    return
  }
  // The bag may already hold this pair, and stock is shared by all sizes.
  const inBag = cart.items.filter(i => i.id === product.value.id)
  const sameSize = inBag.find(i => i.size === size.value)?.qty ?? 0
  const room = Math.min(MAX_QTY - sameSize, product.value.stock - inBag.reduce((sum, i) => sum + i.qty, 0))
  if (n > room) {
    error.value = room > 0 ? `You can add only ${room} more. Some are already in your bag.` : 'Your bag already has the most you can order.'
    return
  }
  error.value = ''
  cart.add(product.value, size.value, n)
  if (buy) router.push('/cart')
  else notice.value = 'Added to your bag.'
}

usePageMeta(
  () => product.value?.name || (status.value === 'missing' ? 'Product not found' : ''),
  () => product.value?.description,
)
</script>
<template>
  <main v-if="status === 'ready'">
    <div class="detail">
      <div class="gallery">
        <ProductImage class="detail-image" :src="product.images[photo]" :alt="product.name" eager/>
        <div v-if="product.images.length > 1" class="thumbs">
          <button v-for="(src, i) in product.images" :key="src" :class="{ active: photo === i }" :aria-label="`Show photo ${i + 1} of ${product.images.length}`" :aria-pressed="photo === i" @click="photo = i"><ProductImage :src="src" :alt="`${product.name}, photo ${i + 1}`"/></button>
        </div>
      </div>
      <div class="detail-info">
        <p class="eyebrow">{{product.category}}</p>
        <h1>{{product.name}}</h1>
        <h2>{{formatPrice(product.price)}} <template v-if="product.old"><s>{{formatPrice(product.old)}}</s> <small>{{Math.round((1 - product.price / product.old) * 100)}}% off</small></template></h2>
        <p v-if="product.description" class="description">{{product.description}}</p>
        <template v-if="available">
          <b id="size-label">Choose your size (India)</b>
          <div class="sizes" role="group" aria-labelledby="size-label"><button v-for="s in product.sizes" :key="s" :class="{ active: size === s }" :aria-pressed="size === s" @click="size = s; error = ''">{{s}}</button></div>
          <div class="qty-row"><b>Quantity</b><QtyStepper v-model="qty" :max="maxQty"/>
          <span v-if="product.stock <= 5" class="low-stock">Only {{product.stock}} left</span></div>
          <p class="error" role="alert">{{error}}</p>
          <p class="notice" role="status">{{notice}}</p>
          <div class="actions"><button class="button" @click="add()">Add to Bag</button><button class="button outline" @click="add(true)">Buy Now</button></div>
        </template>
        <p v-else class="sold-out">This style is currently sold out.</p>
        <dl class="specs">
          <div><dt>Category</dt><dd>{{product.category}}</dd></div>
          <div v-if="product.material"><dt>Material</dt><dd>{{product.material}}</dd></div>
          <div v-if="product.sizes.length"><dt>Indian sizes</dt><dd>{{product.sizes.join(', ')}}</dd></div>
          <div><dt>Delivery</dt><dd>{{formatPrice(SHIPPING_CHARGE)}}, free on orders of {{formatPrice(FREE_SHIPPING_FROM)}} or more</dd></div>
        </dl>
        <p>Cash on Delivery · Exchange within 7 days<br><RouterLink class="text-link" to="/shipping-returns">Shipping &amp; exchanges</RouterLink></p>
      </div>
    </div>
    <section v-if="related.length" class="section">
      <div class="section-title"><span></span><h2>You may also like</h2><span></span></div>
      <ProductGrid :products="related"/>
    </section>
  </main>
  <main v-else-if="status === 'loading'" class="detail skeleton" aria-busy="true" aria-label="Loading product"><div class="detail-image"></div><div></div></main>
  <main v-else-if="status === 'error'" class="shop-page empty" role="alert"><h2>We couldn't load this pair just now.</h2><button class="button" @click="attempt++">Try again</button></main>
  <main v-else class="shop-page empty"><h2>We couldn't find that pair.</h2><RouterLink class="button" to="/shop">Browse the collection</RouterLink></main>
</template>
