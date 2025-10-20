<template>
  <el-card class="alarm-list" header="实时报警">
    <template #header>
      <div class="card-header">
        <span>实时报警</span>
        <div class="header-actions">
          <el-badge :value="unreadCount" :max="99" class="alarm-badge">
            <el-icon class="alarm-icon" :class="{ 'alarm-icon--active': unreadCount > 0 }">
              <Bell />
            </el-icon>
          </el-badge>
          <el-button 
            type="text" 
            size="small" 
            :icon="soundEnabled ? Bell : BellFilled"
            @click="toggleSound"
            :title="soundEnabled ? '关闭声音' : '开启声音'"
          />
        </div>
      </div>
    </template>
    
    <div class="alarm-content">
      <div v-if="recentAlarms.length === 0" class="no-alarms">
        <el-icon class="no-alarms-icon"><Check /></el-icon>
        <p>暂无报警信息</p>
      </div>
      
      <div v-else class="alarm-timeline">
        <el-timeline>
          <el-timeline-item
            v-for="alarm in recentAlarms"
            :key="alarm.id"
            :timestamp="formatTime(alarm.timestamp)"
            :type="getAlarmType(alarm.level)"
            :icon="getAlarmIcon(alarm.type)"
            class="alarm-item"
            :class="`alarm-item--${alarm.level}`"
          >
            <div class="alarm-content-item">
              <div class="alarm-header">
                <span class="alarm-device">{{ alarm.deviceName }}</span>
                <el-tag 
                  :type="getAlarmTagType(alarm.level)"
                  size="small"
                  effect="plain"
                >
                  {{ getAlarmLevelText(alarm.level) }}
                </el-tag>
              </div>
              
              <div class="alarm-message">{{ alarm.message }}</div>
              
              <div v-if="alarm.value !== undefined" class="alarm-details">
                <span class="alarm-value">
                  当前值: {{ alarm.value }}{{ alarm.unit }}
                </span>
                <span v-if="alarm.threshold" class="alarm-threshold">
                  阈值: {{ alarm.threshold }}{{ alarm.unit }}
                </span>
              </div>
              
              <div class="alarm-actions">
                <el-button 
                  v-if="alarm.status === 'active'"
                  type="primary" 
                  size="small" 
                  @click="acknowledgeAlarm(alarm.id)"
                >
                  确认
                </el-button>
                <el-button 
                  v-if="alarm.status === 'acknowledged'"
                  type="success" 
                  size="small" 
                  @click="resolveAlarm(alarm.id)"
                >
                  解决
                </el-button>
                <el-button 
                  type="text" 
                  size="small" 
                  @click="viewAlarmDetail(alarm)"
                >
                  详情
                </el-button>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Bell, 
  BellFilled, 
  Check, 
  Warning, 
  CircleClose, 
  InfoFilled 
} from '@element-plus/icons-vue'
import { useAlarmStore } from '@/stores/alarm'
import type { Alarm } from '@/stores/alarm'
import dayjs from 'dayjs'

const alarmStore = useAlarmStore()

// 计算属性
const recentAlarms = computed(() => alarmStore.recentAlarms)
const unreadCount = computed(() => alarmStore.unreadCount)
const soundEnabled = computed(() => alarmStore.soundEnabled)

// 格式化时间
const formatTime = (timestamp: string) => {
  return dayjs(timestamp).format('HH:mm:ss')
}

// 获取报警类型
const getAlarmType = (level: string) => {
  switch (level) {
    case 'critical': return 'danger'
    case 'high': return 'warning'
    case 'medium': return 'primary'
    case 'low': return 'info'
    default: return 'info'
  }
}

// 获取报警图标
const getAlarmIcon = (type: string) => {
  switch (type) {
    case 'critical': return CircleClose
    case 'error': return CircleClose
    case 'warning': return Warning
    default: return InfoFilled
  }
}

// 获取报警标签类型
const getAlarmTagType = (level: string) => {
  switch (level) {
    case 'critical': return 'danger'
    case 'high': return 'warning'
    case 'medium': return 'primary'
    case 'low': return 'info'
    default: return 'info'
  }
}

// 获取报警级别文本
const getAlarmLevelText = (level: string) => {
  switch (level) {
    case 'critical': return '严重'
    case 'high': return '高级'
    case 'medium': return '中级'
    case 'low': return '低级'
    default: return '未知'
  }
}

// 确认报警
const acknowledgeAlarm = async (alarmId: string) => {
  try {
    await alarmStore.acknowledgeAlarm(alarmId)
    ElMessage.success('报警已确认')
  } catch (error) {
    ElMessage.error('确认失败')
  }
}

// 解决报警
const resolveAlarm = async (alarmId: string) => {
  try {
    await alarmStore.resolveAlarm(alarmId)
    ElMessage.success('报警已解决')
  } catch (error) {
    ElMessage.error('解决失败')
  }
}

// 查看报警详情
const viewAlarmDetail = (alarm: Alarm) => {
  ElMessageBox.alert(
    `
    <div style="text-align: left;">
      <p><strong>设备名称:</strong> ${alarm.deviceName}</p>
      <p><strong>报警信息:</strong> ${alarm.message}</p>
      <p><strong>报警级别:</strong> ${getAlarmLevelText(alarm.level)}</p>
      <p><strong>发生时间:</strong> ${dayjs(alarm.timestamp).format('YYYY-MM-DD HH:mm:ss')}</p>
      <p><strong>当前状态:</strong> ${alarm.status === 'active' ? '活跃' : alarm.status === 'acknowledged' ? '已确认' : '已解决'}</p>
      ${alarm.value !== undefined ? `<p><strong>当前值:</strong> ${alarm.value}${alarm.unit || ''}</p>` : ''}
      ${alarm.threshold ? `<p><strong>阈值:</strong> ${alarm.threshold}${alarm.unit || ''}</p>` : ''}
    </div>
    `,
    '报警详情',
    {
      dangerouslyUseHTMLString: true,
      confirmButtonText: '确定'
    }
  )
}

// 切换声音开关
const toggleSound = () => {
  alarmStore.toggleSound()
  ElMessage.info(alarmStore.soundEnabled ? '已开启报警声音' : '已关闭报警声音')
}

// 模拟实时报警
const simulateRealtimeAlarms = () => {
  const alarmTypes = ['warning', 'error', 'critical']
  const levels = ['low', 'medium', 'high', 'critical']
  const devices = ['分离器-A001', '输油泵-P201', '注水泵-P301', '压缩机-C101']
  const messages = [
    '压力异常', '温度偏高', '振动值超标', '流量异常', 
    '电压不稳', '电流过大', '转速异常', '密封泄漏'
  ]
  
  // 随机生成报警
  if (Math.random() < 0.3) { // 30%概率生成新报警
    const alarm: Omit<Alarm, 'id' | 'timestamp'> = {
      deviceId: `device-${Math.floor(Math.random() * 4) + 1}`,
      deviceName: devices[Math.floor(Math.random() * devices.length)],
      type: alarmTypes[Math.floor(Math.random() * alarmTypes.length)] as any,
      level: levels[Math.floor(Math.random() * levels.length)] as any,
      message: messages[Math.floor(Math.random() * messages.length)],
      status: 'active',
      value: Math.random() * 100,
      threshold: 50 + Math.random() * 50,
      unit: 'MPa'
    }
    
    alarmStore.addAlarm(alarm)
  }
}

let alarmInterval: NodeJS.Timeout

onMounted(async () => {
  // 加载报警数据
  await alarmStore.fetchAlarms()
  
  // 启动实时报警模拟
  alarmInterval = setInterval(simulateRealtimeAlarms, 10000) // 每10秒检查一次
})

onUnmounted(() => {
  if (alarmInterval) {
    clearInterval(alarmInterval)
  }
})
</script>

<style lang="scss" scoped>
.alarm-list {
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .alarm-badge {
        .alarm-icon {
          font-size: 18px;
          color: var(--el-text-color-secondary);
          transition: all 0.3s ease;
          
          &--active {
            color: var(--el-color-danger);
            animation: pulse 2s infinite;
          }
        }
      }
    }
  }
  
  .alarm-content {
    max-height: 400px;
    overflow-y: auto;
    
    .no-alarms {
      text-align: center;
      padding: 40px 20px;
      color: var(--el-text-color-secondary);
      
      .no-alarms-icon {
        font-size: 48px;
        color: var(--el-color-success);
        margin-bottom: 16px;
      }
      
      p {
        font-size: 14px;
        margin: 0;
      }
    }
    
    .alarm-timeline {
      :deep(.el-timeline) {
        padding-left: 0;
        
        .el-timeline-item {
          padding-bottom: 16px;
          
          .el-timeline-item__timestamp {
            font-size: 12px;
            color: var(--el-text-color-secondary);
          }
          
          .el-timeline-item__node {
            width: 12px;
            height: 12px;
          }
        }
      }
    }
  }
}

.alarm-item {
  &--critical {
    .alarm-content-item {
      border-left: 3px solid var(--el-color-danger);
      padding-left: 12px;
    }
  }
  
  &--high {
    .alarm-content-item {
      border-left: 3px solid var(--el-color-warning);
      padding-left: 12px;
    }
  }
  
  &--medium {
    .alarm-content-item {
      border-left: 3px solid var(--el-color-primary);
      padding-left: 12px;
    }
  }
  
  &--low {
    .alarm-content-item {
      border-left: 3px solid var(--el-color-info);
      padding-left: 12px;
    }
  }
}

.alarm-content-item {
  .alarm-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    
    .alarm-device {
      font-weight: 600;
      color: var(--el-text-color-primary);
      font-size: 14px;
    }
  }
  
  .alarm-message {
    color: var(--el-text-color-regular);
    font-size: 13px;
    margin-bottom: 8px;
    line-height: 1.4;
  }
  
  .alarm-details {
    display: flex;
    gap: 16px;
    margin-bottom: 12px;
    font-size: 12px;
    
    .alarm-value {
      color: var(--el-color-danger);
      font-weight: 600;
    }
    
    .alarm-threshold {
      color: var(--el-text-color-secondary);
    }
  }
  
  .alarm-actions {
    display: flex;
    gap: 8px;
    
    .el-button {
      font-size: 12px;
      padding: 4px 8px;
      height: auto;
    }
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

// 响应式设计
@media (max-width: 768px) {
  .alarm-list {
    .alarm-content {
      max-height: 300px;
    }
    
    .alarm-content-item {
      .alarm-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }
      
      .alarm-details {
        flex-direction: column;
        gap: 4px;
      }
      
      .alarm-actions {
        flex-wrap: wrap;
      }
    }
  }
}
</style>
