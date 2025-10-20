<template>
  <el-card class="station-navigation" header="站场导航">
    <template #header>
      <div class="card-header">
        <span>站场导航</span>
        <el-button 
          type="primary" 
          size="small" 
          :icon="Refresh" 
          @click="refreshStations"
          :loading="loading"
        />
      </div>
    </template>
    
    <div class="navigation-content">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索站场或设备..."
        :prefix-icon="Search"
        size="small"
        clearable
        class="search-input"
      />
      
      <el-tree
        ref="treeRef"
        :data="filteredStations"
        :props="treeProps"
        :expand-on-click-node="false"
        :highlight-current="true"
        node-key="id"
        class="station-tree"
        @node-click="handleNodeClick"
        @node-expand="handleNodeExpand"
        @node-collapse="handleNodeCollapse"
      >
        <template #default="{ node, data }">
          <div class="tree-node">
            <el-icon class="node-icon">
              <component :is="getNodeIcon(data.type)" />
            </el-icon>
            <span class="node-label">{{ data.name }}</span>
            <div class="node-status">
              <el-tag 
                v-if="data.status" 
                :type="getStatusType(data.status)"
                size="small"
                effect="plain"
              >
                {{ getStatusText(data.status) }}
              </el-tag>
              <el-badge 
                v-if="data.deviceCount" 
                :value="data.deviceCount" 
                :max="99"
                class="device-count-badge"
              />
            </div>
          </div>
        </template>
      </el-tree>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Refresh, 
  Search, 
  OfficeBuilding, 
  Setting, 
  Monitor,
  Warning,
  Connection
} from '@element-plus/icons-vue'
import { useDeviceStore } from '@/stores/device'
import type { Station, Device } from '@/stores/device'

const deviceStore = useDeviceStore()

// 响应式数据
const treeRef = ref()
const searchKeyword = ref('')
const loading = ref(false)

// 树形组件配置
const treeProps = {
  children: 'children',
  label: 'name'
}

// 计算属性
const filteredStations = computed(() => {
  if (!searchKeyword.value) {
    return deviceStore.stations
  }
  
  return filterStations(deviceStore.stations, searchKeyword.value.toLowerCase())
})

// 过滤站场数据
const filterStations = (stations: Station[], keyword: string): Station[] => {
  return stations.map(station => {
    const filteredStation = { ...station }
    
    // 过滤设备
    if (station.devices) {
      filteredStation.devices = station.devices.filter(device =>
        device.name.toLowerCase().includes(keyword) ||
        device.type.toLowerCase().includes(keyword)
      )
    }
    
    // 过滤子站场
    if (station.children) {
      filteredStation.children = filterStations(station.children, keyword)
    }
    
    // 如果站场名称匹配，或者有匹配的设备/子站场，则保留
    const nameMatch = station.name.toLowerCase().includes(keyword)
    const hasMatchingDevices = filteredStation.devices && filteredStation.devices.length > 0
    const hasMatchingChildren = filteredStation.children && filteredStation.children.length > 0
    
    if (nameMatch || hasMatchingDevices || hasMatchingChildren) {
      return filteredStation
    }
    
    return null
  }).filter(Boolean) as Station[]
}

// 获取节点图标
const getNodeIcon = (type: string) => {
  switch (type) {
    case 'station':
    case 'processing':
      return OfficeBuilding
    case 'injection':
      return Connection
    case 'device':
    case 'separator':
    case 'pump':
      return Setting
    case 'monitor':
      return Monitor
    default:
      return OfficeBuilding
  }
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'online': return 'success'
    case 'warning': return 'warning'
    case 'error': return 'danger'
    case 'offline': return 'info'
    default: return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'online': return '在线'
    case 'warning': return '警告'
    case 'error': return '故障'
    case 'offline': return '离线'
    default: return '未知'
  }
}

// 处理节点点击
const handleNodeClick = (data: Station | Device, node: any) => {
  console.log('点击节点:', data, node)
  
  if ('devices' in data) {
    // 站场节点
    deviceStore.selectStation(data)
    ElMessage.info(`选择站场: ${data.name}`)
  } else {
    // 设备节点
    deviceStore.selectDevice(data)
    ElMessage.info(`选择设备: ${data.name}`)
  }
}

// 处理节点展开
const handleNodeExpand = (data: Station, node: any) => {
  console.log('展开节点:', data.name)
}

// 处理节点折叠
const handleNodeCollapse = (data: Station, node: any) => {
  console.log('折叠节点:', data.name)
}

// 刷新站场数据
const refreshStations = async () => {
  loading.value = true
  try {
    await deviceStore.fetchStations()
    ElMessage.success('站场数据已刷新')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    loading.value = false
  }
}

// 监听搜索关键词变化
watch(searchKeyword, (newKeyword) => {
  if (newKeyword) {
    // 展开所有节点以显示搜索结果
    expandAllNodes()
  }
})

// 展开所有节点
const expandAllNodes = () => {
  const expandNode = (nodes: any[]) => {
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        treeRef.value?.setExpanded(node.id, true)
        expandNode(node.children)
      }
    })
  }
  expandNode(deviceStore.stations)
}

onMounted(async () => {
  // 加载站场数据
  if (deviceStore.stations.length === 0) {
    await deviceStore.fetchStations()
  }
})
</script>

<style lang="scss" scoped>
.station-navigation {
  margin-bottom: 16px;
  
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
  }
  
  .navigation-content {
    .search-input {
      margin-bottom: 12px;
    }
    
    .station-tree {
      max-height: 400px;
      overflow-y: auto;
      
      :deep(.el-tree-node) {
        .el-tree-node__content {
          height: 36px;
          padding: 0 8px;
          border-radius: 4px;
          margin-bottom: 2px;
          transition: all 0.2s ease;
          
          &:hover {
            background-color: var(--el-color-primary-light-9);
          }
          
          &.is-current {
            background-color: var(--el-color-primary-light-8);
            color: var(--el-color-primary);
          }
        }
        
        .el-tree-node__expand-icon {
          color: var(--el-text-color-secondary);
          
          &.expanded {
            color: var(--el-color-primary);
          }
        }
      }
    }
  }
}

.tree-node {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 8px;
  
  .node-icon {
    font-size: 16px;
    color: var(--el-text-color-secondary);
    flex-shrink: 0;
  }
  
  .node-label {
    flex: 1;
    font-size: 14px;
    color: var(--el-text-color-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .node-status {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
    
    .device-count-badge {
      :deep(.el-badge__content) {
        font-size: 10px;
        height: 16px;
        line-height: 16px;
        padding: 0 4px;
        min-width: 16px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .station-navigation {
    .tree-node {
      .node-label {
        font-size: 13px;
      }
      
      .node-icon {
        font-size: 14px;
      }
    }
  }
}
</style>
