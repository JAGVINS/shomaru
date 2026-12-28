import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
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
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})
