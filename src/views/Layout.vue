<template>
  <el-container class="layout-container">
    <!-- 顶部导航栏 -->
    <el-header class="layout-header">
      <div class="header-left">
        <div class="logo">
          <el-icon class="logo-icon"><OilPlatform /></el-icon>
          <span class="logo-text">采油站场一体化管理云平台</span>
        </div>
      </div>
      
      <div class="header-center">
        <KpiDashboard />
      </div>
      
      <div class="header-right">
        <el-button-group>
          <el-button :icon="themeStore.isDark ? 'Sunny' : 'Moon'" 
                     @click="themeStore.toggleTheme"
                     circle />
          <el-button :icon="FullScreen" @click="toggleFullscreen" circle />
        </el-button-group>
        
        <el-dropdown @command="handleCommand">
          <el-avatar :size="32" :src="userStore.avatar" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="settings">系统设置</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <!-- 左侧边栏 -->
      <el-aside :width="sidebarWidth" class="layout-aside">
        <div class="sidebar-content">
          <!-- 站点导航树 -->
          <StationNavigation />
          
          <!-- 实时报警列表 -->
          <AlarmList />
        </div>
      </el-aside>

      <!-- 主内容区域 -->
      <el-main class="layout-main">
        <div class="main-content grid">
          <!-- 中央左：站点树 -->
          <div class="center-left">
            <SiteMapTree />
          </div>

          <!-- 中央右：根据选择显示站场概览或设备详情 -->
          <div class="center-right">
            <DeviceDetailPanel v-if="selectedDevice" />
            <StationOverview v-else />
          </div>
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { FullScreen } from '@element-plus/icons-vue'
import { useThemeStore } from '@/stores/theme'
import { useUserStore } from '@/stores/user'
import { useDeviceStore } from '@/stores/device'
import KpiDashboard from '@/components/KpiDashboard.vue'
import StationNavigation from '@/components/StationNavigation.vue'
import AlarmList from '@/components/AlarmList.vue'
import DeviceDetailPanel from '@/components/DeviceDetailPanel.vue'
import SiteMapTree from '@/components/SiteMapTree.vue'
import StationOverview from '@/components/StationOverview.vue'

const router = useRouter()
const themeStore = useThemeStore()
const userStore = useUserStore()
const deviceStore = useDeviceStore()

const sidebarWidth = computed(() => themeStore.sidebarCollapsed ? '60px' : '300px')
const selectedDevice = computed(() => deviceStore.selectedDevice)

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

// 处理用户操作
const handleCommand = async (command: string) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人中心功能开发中...')
      break
    case 'settings':
      ElMessage.info('系统设置功能开发中...')
      break
    case 'logout':
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        userStore.logout()
        router.push('/login')
        ElMessage.success('已退出登录')
      } catch {
        // 用户取消
      }
      break
  }
}
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
  background: var(--el-bg-color);
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;

  .header-left {
    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .logo-icon {
        font-size: 28px;
        color: #fff;
      }
      
      .logo-text {
        font-size: 18px;
        font-weight: 600;
        white-space: nowrap;
      }
    }
  }

  .header-center {
    flex: 1;
    display: flex;
    justify-content: center;
    margin: 0 40px;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }
}

.layout-aside {
  background: var(--el-bg-color-page);
  border-right: 1px solid var(--el-border-color);
  transition: width 0.3s ease;

  .sidebar-content {
    height: 100%;
    padding: 16px;
    overflow-y: auto;
  }
}

.layout-main {
  padding: 0;
  background: var(--el-bg-color);

  .main-content {
    height: calc(100vh - 64px);
    display: grid;
    grid-template-columns: 40% 60%;
    gap: 16px;
    padding: 16px;
  }

  .center-left, .center-right { height: 100%; overflow: auto; }
}

// 响应式设计
@media (max-width: 768px) {
  .layout-header {
    .header-left .logo-text {
      display: none;
    }
    
    .header-center {
      margin: 0 20px;
    }
  }
  
  .layout-aside {
    width: 60px !important;
  }
}
</style>
