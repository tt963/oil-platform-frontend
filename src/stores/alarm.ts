import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Alarm {
  id: string
  deviceId: string
  deviceName: string
  type: 'warning' | 'error' | 'critical'
  level: 'low' | 'medium' | 'high' | 'critical'
  message: string
  timestamp: string
  status: 'active' | 'acknowledged' | 'resolved'
  value?: number
  threshold?: number
  unit?: string
}

export const useAlarmStore = defineStore('alarm', () => {
  const alarms = ref<Alarm[]>([])
  const unreadCount = ref(0)
  const soundEnabled = ref(true)

  // 获取报警列表
  const fetchAlarms = async () => {
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 模拟数据
      const mockAlarms: Alarm[] = [
        {
          id: '1',
          deviceId: '2-1',
          deviceName: '注水泵-P301',
          type: 'warning',
          level: 'medium',
          message: '振动值偏高',
          timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          status: 'active',
          value: 1.2,
          threshold: 1.0,
          unit: 'mm/s'
        },
        {
          id: '2',
          deviceId: '1-1',
          deviceName: '分离器-A001',
          type: 'error',
          level: 'high',
          message: '压力异常',
          timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
          status: 'acknowledged',
          value: 3.2,
          threshold: 2.8,
          unit: 'MPa'
        },
        {
          id: '3',
          deviceId: '1-2',
          deviceName: '输油泵-P201',
          type: 'warning',
          level: 'low',
          message: '温度偏高',
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          status: 'resolved',
          value: 48,
          threshold: 45,
          unit: '°C'
        }
      ]
      
      alarms.value = mockAlarms
      updateUnreadCount()
    } catch (error) {
      console.error('获取报警数据失败:', error)
    }
  }

  // 添加新报警
  const addAlarm = (alarm: Omit<Alarm, 'id' | 'timestamp'>) => {
    const newAlarm: Alarm = {
      ...alarm,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    }
    
    alarms.value.unshift(newAlarm)
    updateUnreadCount()
    
    // 播放报警声音
    if (soundEnabled.value && alarm.level === 'critical') {
      playAlarmSound()
    }
  }

  // 确认报警
  const acknowledgeAlarm = (alarmId: string) => {
    const alarm = alarms.value.find(a => a.id === alarmId)
    if (alarm && alarm.status === 'active') {
      alarm.status = 'acknowledged'
      updateUnreadCount()
    }
  }

  // 解决报警
  const resolveAlarm = (alarmId: string) => {
    const alarm = alarms.value.find(a => a.id === alarmId)
    if (alarm) {
      alarm.status = 'resolved'
      updateUnreadCount()
    }
  }

  // 更新未读数量
  const updateUnreadCount = () => {
    unreadCount.value = alarms.value.filter(
      alarm => alarm.status === 'active'
    ).length
  }

  // 播放报警声音
  const playAlarmSound = () => {
    try {
      const audio = new Audio('/sounds/alarm.mp3')
      audio.play().catch(() => {
        // 如果无法播放音频，使用系统提示音
        console.log('报警：设备异常！')
      })
    } catch (error) {
      console.log('报警：设备异常！')
    }
  }

  // 切换声音开关
  const toggleSound = () => {
    soundEnabled.value = !soundEnabled.value
  }

  // 计算属性
  const activeAlarms = computed(() => 
    alarms.value.filter(alarm => alarm.status === 'active')
  )
  
  const criticalAlarms = computed(() => 
    alarms.value.filter(alarm => alarm.level === 'critical')
  )
  
  const recentAlarms = computed(() => 
    alarms.value.slice(0, 10) // 最近10条
  )

  return {
    alarms,
    unreadCount,
    soundEnabled,
    activeAlarms,
    criticalAlarms,
    recentAlarms,
    fetchAlarms,
    addAlarm,
    acknowledgeAlarm,
    resolveAlarm,
    toggleSound
  }
})
