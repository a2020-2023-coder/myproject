import { createRouter, createWebHistory } from 'vue-router'
import TreeHole from '../components/TreeHole.vue'
import AdminPanel from '../components/AdminPanel.vue'
import UserCenter from '../components/UserCenter.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: TreeHole
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminPanel
  },
  {
    path: '/user-center',
    name: 'UserCenter',
    component: UserCenter
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router