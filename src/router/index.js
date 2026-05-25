import { createRouter, createWebHistory } from 'vue-router'
import CatalogueView from '@/views/CatalogueView.vue'
import CanvasView from '@/views/CanvasView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/catalogue' },
    { path: '/catalogue', name: 'catalogue', component: CatalogueView },
    { path: '/canvas', name: 'canvas', component: CanvasView },
  ]
})

export default router
