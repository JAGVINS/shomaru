import { createRouter, createWebHistory } from 'vue-router'

// Products load after the page opens, so wait until it is tall enough to go back
// to the saved position.
async function whenTallEnough(saved, to) {
  const deadline = Date.now() + 3000
  while (document.documentElement.scrollHeight < saved.top + window.innerHeight && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  return router.currentRoute.value.fullPath === to.fullPath ? saved : false
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('../pages/Home.vue') },
    { path: '/shop', component: () => import('../pages/Shop.vue') },
    { path: '/product/:slug', component: () => import('../pages/Product.vue') },
    { path: '/cart', component: () => import('../pages/Cart.vue') },
    { path: '/checkout', component: () => import('../pages/Checkout.vue') },
    { path: '/order-confirmed', component: () => import('../pages/OrderConfirmed.vue') },
    { path: '/contact', component: () => import('../pages/Contact.vue') },
    { path: '/shipping-returns', component: () => import('../pages/ShippingReturns.vue') },
    { path: '/privacy', component: () => import('../pages/Privacy.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return whenTallEnough(saved, to)
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

export default router
