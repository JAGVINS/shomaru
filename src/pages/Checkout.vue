<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { formatPrice, shippingFor } from '../data/catalog'
import { getProductsByIds, isDemo } from '../services/products'
import { placeCodOrder } from '../services/orders'
import { useCart } from '../stores/cart'
import { usePageMeta } from '../composables/usePageMeta'

const cart = useCart()
const router = useRouter()
const shipping = computed(() => shippingFor(cart.total))

const FIELDS = [
  { key: 'name', label: 'Full name', autocomplete: 'name', max: 100, test: v => v.length >= 2, hint: 'Please enter your full name.' },
  { key: 'email', label: 'Email', type: 'email', autocomplete: 'email', max: 254, test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), hint: 'Please enter a valid email address.' },
  { key: 'phone', label: 'Mobile number', type: 'tel', autocomplete: 'tel', max: 16, test: v => /^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')), hint: 'Please enter a 10-digit Indian mobile number.' },
  { key: 'address', label: 'Full address', autocomplete: 'street-address', max: 300, test: v => v.length >= 8, hint: 'Please enter your house number, street and area.' },
  { key: 'city', label: 'City', autocomplete: 'address-level2', max: 80, test: v => v.length >= 2, hint: 'Please enter your city.' },
  { key: 'state', label: 'State', autocomplete: 'address-level1', max: 80, test: v => v.length >= 2, hint: 'Please enter your state.' },
  { key: 'pincode', label: 'PIN code', autocomplete: 'postal-code', inputmode: 'numeric', max: 6, test: v => /^[1-9]\d{5}$/.test(v), hint: 'Please enter a 6-digit PIN code.' },
]
const form = reactive(Object.fromEntries(FIELDS.map(f => [f.key, ''])))
const errors = reactive({})
const problems = ref([])
const message = ref('')
const status = ref('loading') // loading | ready | placing | error

async function refresh() {
  message.value = ''
  if (!cart.items.length || isDemo) { status.value = 'ready'; return }
  status.value = 'loading'
  try {
    problems.value = cart.refresh(await getProductsByIds([...new Set(cart.items.map(i => i.id))]))
    status.value = 'ready'
  } catch {
    status.value = 'error'
  }
}
onMounted(refresh)

async function showInvalid(keys) {
  for (const f of FIELDS) errors[f.key] = keys.includes(f.key) ? f.hint : ''
  await nextTick()
  document.getElementById(`checkout-${FIELDS.find(f => errors[f.key])?.key}`)?.focus()
}

async function submit() {
  if (status.value !== 'ready' || problems.value.length || isDemo) return
  message.value = ''
  const customer = Object.fromEntries(FIELDS.map(f => [f.key, form[f.key].trim()]))
  const invalid = FIELDS.filter(f => !f.test(customer[f.key])).map(f => f.key)
  await showInvalid(invalid)
  if (invalid.length) return

  status.value = 'placing'
  try {
    await placeCodOrder(customer, cart.items, cart.total + shipping.value)
  } catch (e) {
    const { error, fields = [] } = e.response?.data || {}
    if (e.response?.status === 409) {
      await refresh()
      if (status.value === 'ready' && !problems.value.length) message.value = 'Prices or stock have just changed. Please check the updated total and place your order again.'
      return
    }
    status.value = 'ready'
    if (error === 'INVALID') await showInvalid(fields)
    if (error === 'TOO_MANY_ORDERS') {
      message.value = 'This mobile number already has several new orders. Please try again tomorrow.'
      return
    }
    message.value = error === 'INVALID'
      ? 'Please check your details and try again.'
      : "We couldn't confirm your order. Please try again. You won't be charged or sent a duplicate."
    return
  }
  await router.replace('/order-confirmed')
  cart.clear()
}

usePageMeta('Checkout')
</script>
<template>
  <main class="cart-page">
    <p class="eyebrow">CASH ON DELIVERY</p>
    <h1>Checkout</h1>
    <div v-if="!cart.items.length" class="empty"><h2>Your bag is waiting.</h2><RouterLink class="button" to="/shop">Explore the collection</RouterLink></div>
    <div v-else-if="status === 'error'" class="empty" role="alert"><h2>We couldn't load your order just now.</h2><button class="button" @click="refresh">Try again</button></div>
    <form v-else class="cart-layout" novalidate @submit.prevent="submit">
      <div class="checkout-fields">
        <label v-for="f in FIELDS" :key="f.key" :class="`field-${f.key}`">{{f.label}}
          <input :id="`checkout-${f.key}`" v-model="form[f.key]" :type="f.type || 'text'" :inputmode="f.inputmode" :autocomplete="f.autocomplete" :maxlength="f.max" :aria-invalid="Boolean(errors[f.key])" :aria-describedby="`checkout-${f.key}-error`" required @input="errors[f.key] = ''">
          <span :id="`checkout-${f.key}-error`" class="error">{{errors[f.key]}}</span>
        </label>
      </div>
      <aside class="summary">
        <h2>Order summary</h2>
        <p v-for="i in cart.items" :key="`${i.id}-${i.size}`"><span>{{i.name}} · Size {{i.size}} × {{i.qty}}</span> <b>{{formatPrice(i.price * i.qty)}}</b></p>
        <hr>
        <p>Subtotal <b>{{formatPrice(cart.total)}}</b></p>
        <p>Shipping <b>{{shipping ? formatPrice(shipping) : 'Free'}}</b></p>
        <p class="total">Total <b>{{formatPrice(cart.total + shipping)}}</b></p>
        <p>Pay in cash when your order arrives.</p>
        <div role="alert">
          <p v-for="p in problems" :key="p" class="error">{{p}}</p>
          <p class="error">{{message}}</p>
          <p v-if="isDemo" class="error">Orders are off while the demo catalogue is showing.</p>
        </div>
        <button class="button" type="submit" :disabled="status !== 'ready' || problems.length > 0 || isDemo">{{status === 'placing' ? 'Placing order…' : 'Place Order'}}</button>
        <RouterLink class="text-link" to="/cart">← Edit bag</RouterLink>
      </aside>
    </form>
  </main>
</template>
