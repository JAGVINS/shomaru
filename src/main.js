import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useCart } from './stores/cart'
import './style.css'

createApp(App).use(createPinia()).use(router).mount('#app')

const cart = useCart()
window.addEventListener('storage', e => cart.reload(e))
