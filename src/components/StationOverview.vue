<template>
  <el-card class="station-overview" v-if="station">
    <template #header>
      <div class="header">
        <span>{{ station.name }} - 概览</span>
        <el-tag type="success" effect="plain">{{ station.type || 'station' }}</el-tag>
      </div>
    </template>

    <div class="info-grid">
      <div class="info-item">
        <div class="label">站场ID</div>
        <div class="value">{{ station.id }}</div>
      </div>
      <div class="info-item">
        <div class="label">位置</div>
        <div class="value">{{ station.location || '-' }}</div>
      </div>
      <div class="info-item">
        <div class="label">设备数量</div>
        <div class="value">{{ station.devices.length }}</div>
      </div>
    </div>

    <el-divider>设备列表</el-divider>

    <el-table :data="station.devices" size="small" border>
      <el-table-column label="设备名称" prop="name" width="220" />
      <el-table-column label="类型" prop="type" width="120" />
      <el-table-column label="状态" width="140">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" effect="plain">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="压力(MPa)" width="120">
        <template #default="{ row }">{{ row.realtimeData?.pressure ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="温度(°C)" width="120">
        <template #default="{ row }">{{ row.realtimeData?.temperature ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="流量(m³/h)" width="140">
        <template #default="{ row }">{{ row.realtimeData?.flowrate ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button type="primary" link @click="viewDevice(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <el-empty v-else description="请选择左侧树中的站场" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDeviceStore, type Station, type Device } from '@/stores/device'

const deviceStore = useDeviceStore()
const station = computed<Station | null>(() => deviceStore.selectedStation)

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

const viewDevice = (device: Device) => {
  deviceStore.selectDevice(device)
}
</script>

<style scoped lang="scss">
.station-overview { height: 100%; }
.header { display: flex; align-items: center; justify-content: space-between; }
.info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 12px; }
.info-item { background: var(--el-bg-color-page); border-radius: 6px; padding: 12px; }
.label { font-size: 12px; color: var(--el-text-color-secondary); }
.value { font-size: 14px; font-weight: 600; margin-top: 4px; }
</style>


