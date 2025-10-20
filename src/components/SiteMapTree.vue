<template>
  <el-card class="site-map-tree" header="实时站点地图">
    <template #header>
      <div class="card-header">
        <span>实时站点地图</span>
        <el-button 
          type="primary" 
          size="small" 
          :icon="Refresh" 
          @click="refresh"
          :loading="loading"
        />
      </div>
    </template>

    <div class="toolbar">
      <el-input
        v-model="keyword"
        placeholder="搜索站场/装置/设备"
        :prefix-icon="Search"
        size="small"
        clearable
        class="search-input"
      />
    </div>

    <el-tree
      ref="treeRef"
      class="tree"
      node-key="id"
      :data="treeData"
      :props="treeProps"
      :highlight-current="true"
      :expand-on-click-node="false"
      @node-click="onNodeClick"
    >
      <template #default="{ data }">
        <div class="tree-node">
          <el-icon class="node-icon">
            <component :is="getIcon(data.type)" />
          </el-icon>
          <span class="label">{{ data.name }}</span>
          <el-tag v-if="data.status" :type="statusTag(data.status)" size="small" effect="plain">{{ statusText(data.status) }}</el-tag>
        </div>
      </template>
    </el-tree>
  </el-card>
  
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Refresh, Search, OfficeBuilding, Setting, Monitor, Connection } from '@element-plus/icons-vue'
import { useDeviceStore, type Station, type Device } from '@/stores/device'

const deviceStore = useDeviceStore()
const loading = ref(false)
const keyword = ref('')
const treeRef = ref()

const treeProps = { children: 'children', label: 'name' }

const asTreeNodes = (stations: Station[]) => {
  return stations.map(s => ({
    id: s.id,
    name: s.name,
    type: s.type || 'station',
    status: 'online',
    children: [
      ...(s.children ? asTreeNodes(s.children) : []),
      ...s.devices.map(d => ({
        id: d.id,
        name: d.name,
        type: d.type || 'device',
        status: d.status
      }))
    ]
  }))
}

const treeData = computed(() => {
  const base = asTreeNodes(deviceStore.stations)
  if (!keyword.value) return base
  const k = keyword.value.toLowerCase()
  const filter = (nodes: any[]): any[] => nodes
    .map(n => {
      const children = n.children ? filter(n.children) : []
      const hit = n.name.toLowerCase().includes(k)
      if (hit || children.length) return { ...n, children }
      return null
    })
    .filter(Boolean)
  return filter(base)
})

const getIcon = (type?: string) => {
  switch (type) {
    case 'processing':
    case 'station':
      return OfficeBuilding
    case 'pump':
    case 'separator':
    case 'device':
      return Setting
    case 'compressor':
      return Monitor
    case 'injection':
      return Connection
    default:
      return OfficeBuilding
  }
}

const statusTag = (status?: string) => {
  switch (status) {
    case 'online': return 'success'
    case 'warning': return 'warning'
    case 'error': return 'danger'
    case 'offline': return 'info'
    default: return 'info'
  }
}

const statusText = (status?: string) => {
  switch (status) {
    case 'online': return '在线'
    case 'warning': return '告警'
    case 'error': return '故障'
    case 'offline': return '离线'
    default: return '未知'
  }
}

const onNodeClick = (data: any) => {
  // data 可能是站场或设备
  const isDevice = !data.children
  if (isDevice) {
    const found = deviceStore.devices.find(d => d.id === data.id)
    if (found) deviceStore.selectDevice(found)
  } else {
    const st = deviceStore.stations.find(s => s.id === data.id)
    if (st) deviceStore.selectStation(st)
  }
}

const refresh = async () => {
  loading.value = true
  await deviceStore.fetchStations()
  loading.value = false
}

onMounted(async () => {
  if (!deviceStore.stations.length) {
    await deviceStore.fetchStations()
  }
})
</script>

<style scoped lang="scss">
.site-map-tree {
  height: 100%;
}
.card-header { display: flex; align-items: center; justify-content: space-between; }
.toolbar { margin-bottom: 8px; }
.tree { max-height: calc(100vh - 220px); overflow: auto; }
.tree-node { display: flex; align-items: center; gap: 8px; }
.node-icon { color: var(--el-text-color-secondary); }
.label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>


