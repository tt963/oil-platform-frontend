import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: {
          title: '仪表板',
          icon: 'Monitor'
        }
      },
      {
        path: '/stations',
        name: 'Stations',
        component: () => import('@/views/Stations.vue'),
        meta: {
          title: '站场管理',
          icon: 'OfficeBuilding'
        }
      },
      {
        path: '/devices',
        name: 'Devices',
        component: () => import('@/views/Devices.vue'),
        meta: {
          title: '设备监控',
          icon: 'Setting'
        }
      },
      {
        path: '/alarms',
        name: 'Alarms',
        component: () => import('@/views/Alarms.vue'),
        meta: {
          title: '报警管理',
          icon: 'Warning'
        }
      },
      {
        path: '/reports',
        name: 'Reports',
        component: () => import('@/views/Reports.vue'),
        meta: {
          title: '报表分析',
          icon: 'DataAnalysis'
        }
      }
    ]
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: {
      title: '登录'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - 采油站场一体化管理云平台`
  }
  next()
})

export default router
