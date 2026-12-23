import { createRouter, createWebHistory } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../store/auth'

const routes = [
  { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { guest: true } },
  { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue'), meta: { guest: true } },
  { path: '/projects', name: 'projects', component: () => import('../views/ProjectsView.vue') },
  { path: '/projects/:id', name: 'project-details', component: () => import('../views/ProjectDetailsView.vue') },
  { path: '/profile', name: 'profile', component: () => import('../views/ProfileView.vue'), meta: { requiresAuth: true } },
  { path: '/users/:id', name: 'user-profile', component: () => import('../views/UserProfileView.vue') },
  { path: '/people', name: 'people', component: () => import('../views/PeopleView.vue') },
  { path: '/favorites', name: 'favorites', component: () => import('../views/FavoritesView.vue'), meta: { requiresAuth: true } },
  { path: '/applications', name: 'applications', component: () => import('../views/ApplicationsView.vue'), meta: { requiresAuth: true } },
  { path: '/my-projects', name: 'my-projects', component: () => import('../views/MyProjectsView.vue'), meta: { requiresAuth: true, roles: ['owner'] } },
  { path: '/projects/create', name: 'create-project', component: () => import('../views/CreateProjectView.vue'), meta: { requiresAuth: true, roles: ['owner'] } },
  { path: '/projects/:id/edit', name: 'edit-project', component: () => import('../views/EditProjectView.vue'), meta: { requiresAuth: true, roles: ['owner'] } },
  { path: '/projects/:id/manage', name: 'manage-project', component: () => import('../views/ManageProjectView.vue'), meta: { requiresAuth: true, roles: ['owner'] } },
  { path: '/dashboard', name: 'dashboard', component: () => import('../views/DashboardView.vue'), meta: { requiresAuth: true } },
  { path: '/admin', name: 'admin', component: () => import('../views/AdminView.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue') }
]
const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (auth.token && !auth.user) await auth.fetchCurrentUser()
  if (to.meta.requiresAuth && !auth.isAuthenticated) return '/login'
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) { message.error('Access denied'); return '/' }
  if (to.meta.guest && auth.isAuthenticated) return '/dashboard'
})
export default router
