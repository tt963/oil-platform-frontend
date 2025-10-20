<template>
  <div class="device-detail-panel">
    <el-card class="detail-card">
      <template #header>
        <div class="card-header">
          <div class="device-title">
            <el-icon class="device-icon">
              <component :is="getDeviceIcon(selectedDevice?.type)" />
            </el-icon>
            <span>{{ selectedDevice?.name }}</span>
            <el-tag 
              :type="getStatusType(selectedDevice?.status)"
              size="small"
              effect="dark"
            >
              {{ getStatusText(selectedDevice?.status) }}
            </el-tag>
          </div>
          <el-button 
            type="text" 
            :icon="Close"
            @click="closePanel"
            class="close-btn"
          />
        </div>
      </template>
      
      <div class="panel-content">
        <!-- 设备基本信息 -->
        <div class="device-info">
          <h4>设备信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">设备类型:</span>
              <span class="info-value">{{ getDeviceTypeText(selectedDevice?.type) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">设备ID:</span>
              <span class="info-value">{{ selectedDevice?.id }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">所属站场:</span>
              <span class="info-value">{{ getStationName(selectedDevice?.stationId) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">最后更新:</span>
              <span class="info-value">{{ formatTime(selectedDevice?.lastUpdate) }}</span>
            </div>
          </div>
        </div>
        
        <!-- 实时数据 -->
        <div class="realtime-data">
          <h4>实时数据</h4>
          <div class="data-grid">
            <div 
              v-for="(value, key) in selectedDevice?.realtimeData" 
              :key="key"
              class="data-item"
            >
              <div class="data-label">{{ getDataLabel(key) }}</div>
              <div class="data-value" :class="getDataValueClass(key, value)">
                {{ formatDataValue(key, value) }}
              </div>
              <div class="data-unit">{{ getDataUnit(key) }}</div>
            </div>
          </div>
        </div>
        
        <!-- 数据趋势图 -->
        <div class="data-trend">
          <h4>数据趋势</h4>
          <div class="trend-chart">
            <v-chart 
              :option="trendChartOption" 
              :loading="chartLoading"
              class="chart"
            />
          </div>
        </div>
        
        <!-- 远程控制 -->
        <div class="remote-control">
          <h4>远程控制</h4>
          <el-form 
            :model="controlForm" 
            :rules="controlRules"
            ref="controlFormRef"
            label-width="80px"
            size="small"
          >
            <el-form-item label="控制指令" prop="command">
              <el-select v-model="controlForm.command" placeholder="选择控制指令">
                <el-option label="启动" value="start" />
                <el-option label="停止" value="stop" />
                <el-option label="复位" value="reset" />
                <el-option label="设置参数" value="setParam" />
              </el-select>
            </el-form-item>
            
            <el-form-item 
              v-if="controlForm.command === 'setParam'"
              label="参数值" 
              prop="value"
            >
              <el-input-number 
                v-model="controlForm.value"
                :min="0"
                :max="100"
                :precision="2"
                controls-position="right"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button 
                type="primary" 
                @click="executeControl"
                :loading="controlLoading"
                :disabled="!selectedDevice"
              >
                执行控制
              </el-button>
              <el-button @click="resetControlForm">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 操作历史 -->
        <div class="operation-history">
          <h4>操作历史</h4>
          <div class="history-list">
            <div 
              v-for="record in operationHistory" 
              :key="record.id"
              class="history-item"
            >
              <div class="history-time">{{ formatTime(record.timestamp) }}</div>
              <div class="history-action">{{ record.action }}</div>
              <div class="history-result" :class="`history-result--${record.result}`">
                {{ record.result === 'success' ? '成功' : '失败' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Close, 
  Setting, 
  Monitor, 
  Connection,
  Warning
} from '@element-plus/icons-vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { 
  TitleComponent, 
  TooltipComponent, 
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { useDeviceStore } from '@/stores/device'
import dayjs from 'dayjs'

// 注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

const deviceStore = useDeviceStore()

// 响应式数据
const controlFormRef = ref()
const controlLoading = ref(false)
const chartLoading = ref(false)

const controlForm = ref({
  command: '',
  value: 0
})

const controlRules = {
  command: [
    { required: true, message: '请选择控制指令', trigger: 'change' }
  ],
  value: [
    { required: true, message: '请输入参数值', trigger: 'blur' }
  ]
}

const operationHistory = ref([
  {
    id: '1',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    action: '启动设备',
    result: 'success'
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    action: '设置压力参数',
    result: 'success'
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    action: '停止设备',
    result: 'failed'
  }
])

// 计算属性
const selectedDevice = computed(() => deviceStore.selectedDevice)

// 趋势图配置
const trendChartOption = computed(() => {
  if (!selectedDevice.value) return {}

  const data = selectedDevice.value.realtimeData
  const timeData = []
  const pressureData = []
  const temperatureData = []
  const flowrateData = []

  // 生成模拟历史数据
  for (let i = 23; i >= 0; i--) {
    const time = dayjs().subtract(i, 'hour').format('HH:mm')
    timeData.push(time)
    
    pressureData.push((data.pressure || 0) + (Math.random() - 0.5) * 0.5)
    temperatureData.push((data.temperature || 0) + (Math.random() - 0.5) * 5)
    flowrateData.push((data.flowrate || 0) + (Math.random() - 0.5) * 10)
  }

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['压力', '温度', '流量']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: timeData
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '压力',
        type: 'line',
        data: pressureData,
        smooth: true,
        lineStyle: { color: '#409eff' },
        itemStyle: { color: '#409eff' }
      },
      {
        name: '温度',
        type: 'line',
        data: temperatureData,
        smooth: true,
        lineStyle: { color: '#67c23a' },
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '流量',
        type: 'line',
        data: flowrateData,
        smooth: true,
        lineStyle: { color: '#e6a23c' },
        itemStyle: { color: '#e6a23c' }
      }
    ]
  }
})

// 获取设备图标
const getDeviceIcon = (type?: string) => {
  switch (type) {
    case 'separator': return Setting
    case 'pump': return Connection
    case 'compressor': return Monitor
    default: return Setting
  }
}

// 获取状态类型
const getStatusType = (status?: string) => {
  switch (status) {
    case 'online': return 'success'
    case 'warning': return 'warning'
    case 'error': return 'danger'
    case 'offline': return 'info'
    default: return 'info'
  }
}

// 获取状态文本
const getStatusText = (status?: string) => {
  switch (status) {
    case 'online': return '在线'
    case 'warning': return '警告'
    case 'error': return '故障'
    case 'offline': return '离线'
    default: return '未知'
  }
}

// 获取设备类型文本
const getDeviceTypeText = (type?: string) => {
  switch (type) {
    case 'separator': return '分离器'
    case 'pump': return '泵'
    case 'compressor': return '压缩机'
    default: return '未知设备'
  }
}

// 获取站场名称
const getStationName = (stationId?: string) => {
  const station = deviceStore.stations.find(s => s.id === stationId)
  return station?.name || '未知站场'
}

// 格式化时间
const formatTime = (timestamp?: string) => {
  if (!timestamp) return '-'
  return dayjs(timestamp).format('MM-DD HH:mm:ss')
}

// 获取数据标签
const getDataLabel = (key: string) => {
  const labels: Record<string, string> = {
    pressure: '压力',
    temperature: '温度',
    flowrate: '流量',
    vibration: '振动',
    voltage: '电压',
    current: '电流'
  }
  return labels[key] || key
}

// 获取数据单位
const getDataUnit = (key: string) => {
  const units: Record<string, string> = {
    pressure: 'MPa',
    temperature: '°C',
    flowrate: 'm³/h',
    vibration: 'mm/s',
    voltage: 'V',
    current: 'A'
  }
  return units[key] || ''
}

// 格式化数据值
const formatDataValue = (key: string, value: any) => {
  if (typeof value === 'number') {
    return value.toFixed(2)
  }
  return value
}

// 获取数据值样式类
const getDataValueClass = (key: string, value: any) => {
  if (typeof value !== 'number') return ''
  
  // 根据不同的数据类型和阈值判断状态
  switch (key) {
    case 'pressure':
      return value > 3 ? 'data-value--warning' : 'data-value--normal'
    case 'temperature':
      return value > 80 ? 'data-value--warning' : 'data-value--normal'
    case 'vibration':
      return value > 1 ? 'data-value--warning' : 'data-value--normal'
    default:
      return 'data-value--normal'
  }
}

// 执行控制
const executeControl = async () => {
  if (!selectedDevice.value) return

  try {
    await controlFormRef.value.validate()
    
    controlLoading.value = true
    
    const result = await deviceStore.controlDevice(
      selectedDevice.value.id,
      controlForm.value.command,
      controlForm.value.value
    )
    
    if (result.success) {
      ElMessage.success('控制指令执行成功')
      
      // 添加到操作历史
      operationHistory.value.unshift({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        action: `${controlForm.value.command} - ${controlForm.value.value || ''}`,
        result: 'success'
      })
      
      resetControlForm()
    } else {
      ElMessage.error(result.message || '控制指令执行失败')
      
      // 添加到操作历史
      operationHistory.value.unshift({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        action: `${controlForm.value.command} - ${controlForm.value.value || ''}`,
        result: 'failed'
      })
    }
  } catch (error) {
    ElMessage.error('控制指令执行失败')
  } finally {
    controlLoading.value = false
  }
}

// 重置控制表单
const resetControlForm = () => {
  controlForm.value = {
    command: '',
    value: 0
  }
  controlFormRef.value?.clearValidate()
}

// 关闭面板
const closePanel = () => {
  deviceStore.selectDevice(null as any)
}

// 监听选中设备变化
watch(selectedDevice, (newDevice) => {
  if (newDevice) {
    // 重置控制表单
    resetControlForm()
    
    // 加载历史数据（模拟）
    chartLoading.value = true
    setTimeout(() => {
      chartLoading.value = false
    }, 1000)
  }
})

onMounted(() => {
  // 初始化
})
</script>

<style lang="scss" scoped>
.device-detail-panel {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 400px;
  max-height: calc(100vh - 32px);
  z-index: 200;
  
  .detail-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid var(--el-border-color-light);
    
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      
      .device-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        
        .device-icon {
          font-size: 18px;
          color: var(--el-color-primary);
        }
      }
      
      .close-btn {
        color: var(--el-text-color-secondary);
        
        &:hover {
          color: var(--el-color-danger);
        }
      }
    }
  }
  
  .panel-content {
    max-height: calc(100vh - 120px);
    overflow-y: auto;
    
    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      border-bottom: 1px solid var(--el-border-color-lighter);
      padding-bottom: 8px;
    }
    
    .device-info {
      margin-bottom: 20px;
      
      .info-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        
        .info-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
          
          .info-label {
            font-size: 12px;
            color: var(--el-text-color-secondary);
          }
          
          .info-value {
            font-size: 13px;
            font-weight: 500;
            color: var(--el-text-color-primary);
          }
        }
      }
    }
    
    .realtime-data {
      margin-bottom: 20px;
      
      .data-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        
        .data-item {
          background: var(--el-bg-color-page);
          border-radius: 6px;
          padding: 12px;
          text-align: center;
          
          .data-label {
            font-size: 12px;
            color: var(--el-text-color-secondary);
            margin-bottom: 4px;
          }
          
          .data-value {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 2px;
            
            &--normal {
              color: var(--el-color-success);
            }
            
            &--warning {
              color: var(--el-color-warning);
            }
          }
          
          .data-unit {
            font-size: 11px;
            color: var(--el-text-color-secondary);
          }
        }
      }
    }
    
    .data-trend {
      margin-bottom: 20px;
      
      .trend-chart {
        height: 200px;
        
        .chart {
          width: 100%;
          height: 100%;
        }
      }
    }
    
    .remote-control {
      margin-bottom: 20px;
      
      .el-form {
        .el-form-item {
          margin-bottom: 12px;
        }
      }
    }
    
    .operation-history {
      .history-list {
        max-height: 150px;
        overflow-y: auto;
        
        .history-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid var(--el-border-color-extra-light);
          
          &:last-child {
            border-bottom: none;
          }
          
          .history-time {
            font-size: 11px;
            color: var(--el-text-color-secondary);
            min-width: 60px;
          }
          
          .history-action {
            flex: 1;
            font-size: 12px;
            color: var(--el-text-color-primary);
          }
          
          .history-result {
            font-size: 11px;
            font-weight: 600;
            
            &--success {
              color: var(--el-color-success);
            }
            
            &--failed {
              color: var(--el-color-danger);
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .device-detail-panel {
    width: calc(100vw - 32px);
    left: 16px;
    right: 16px;
    
    .panel-content {
      .device-info .info-grid,
      .realtime-data .data-grid {
        grid-template-columns: 1fr;
      }
    }
  }
}
</style>
