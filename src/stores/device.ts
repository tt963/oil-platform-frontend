import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Device {
  id: string
  name: string
  type: string
  status: 'online' | 'offline' | 'warning' | 'error'
  position: { x: number; y: number; z: number }
  realtimeData: {
    pressure?: number
    temperature?: number
    flowrate?: number
    vibration?: number
    [key: string]: any
  }
  lastUpdate: string
  stationId: string
}

export interface Station {
  id: string
  name: string
  type: string
  location: string
  devices: Device[]
  children?: Station[]
}

export const useDeviceStore = defineStore('device', () => {
  const stations = ref<Station[]>([])
  const devices = ref<Device[]>([])
  const selectedDevice = ref<Device | null>(null)
  const selectedStation = ref<Station | null>(null)
  const loading = ref(false)

  // 获取所有站场数据
  const fetchStations = async () => {
    loading.value = true
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // 模拟数据
      stations.value = [
        {
          id: '1',
          name: '中心处理站',
          type: 'processing',
          location: '东经120.5°，北纬36.2°',
          devices: [
            {
              id: '1-1',
              name: '分离器-A001',
              type: 'separator',
              status: 'online',
              position: { x: 0, y: 0, z: 0 },
              realtimeData: {
                pressure: 2.5,
                temperature: 65,
                flowrate: 120
              },
              lastUpdate: new Date().toISOString(),
              stationId: '1'
            },
            {
              id: '1-2',
              name: '输油泵-P201',
              type: 'pump',
              status: 'online',
              position: { x: 5, y: 0, z: 0 },
              realtimeData: {
                pressure: 8.2,
                temperature: 45,
                flowrate: 150,
                vibration: 0.5
              },
              lastUpdate: new Date().toISOString(),
              stationId: '1'
            }
          ]
        },
        {
          id: '2',
          name: '注水站',
          type: 'injection',
          location: '东经120.6°，北纬36.3°',
          devices: [
            {
              id: '2-1',
              name: '注水泵-P301',
              type: 'pump',
              status: 'warning',
              position: { x: 10, y: 0, z: 0 },
              realtimeData: {
                pressure: 12.8,
                temperature: 55,
                flowrate: 80,
                vibration: 1.2
              },
              lastUpdate: new Date().toISOString(),
              stationId: '2'
            }
          ]
        }
      ]
      
      // 提取所有设备
      devices.value = stations.value.flatMap(station => station.devices)
    } catch (error) {
      console.error('获取站场数据失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 选择设备
  const selectDevice = (device: Device) => {
    selectedDevice.value = device
  }

  // 选择站场
  const selectStation = (station: Station) => {
    selectedStation.value = station
  }

  // 更新设备数据
  const updateDeviceData = (deviceId: string, data: Partial<Device['realtimeData']>) => {
    const device = devices.value.find(d => d.id === deviceId)
    if (device) {
      device.realtimeData = { ...device.realtimeData, ...data }
      device.lastUpdate = new Date().toISOString()
      
      // 如果当前选中的设备，也要更新
      if (selectedDevice.value?.id === deviceId) {
        selectedDevice.value = { ...device }
      }
    }
  }

  // 控制设备
  const controlDevice = async (deviceId: string, command: string, value?: any) => {
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const device = devices.value.find(d => d.id === deviceId)
      if (device) {
        // 模拟控制结果
        console.log(`控制设备 ${device.name}: ${command} = ${value}`)
        return { success: true, message: '控制指令发送成功' }
      }
      return { success: false, message: '设备不存在' }
    } catch (error) {
      return { success: false, message: '控制失败' }
    }
  }

  // 计算属性
  const onlineDevices = computed(() => 
    devices.value.filter(device => device.status === 'online')
  )
  
  const warningDevices = computed(() => 
    devices.value.filter(device => device.status === 'warning')
  )
  
  const errorDevices = computed(() => 
    devices.value.filter(device => device.status === 'error')
  )

  return {
    stations,
    devices,
    selectedDevice,
    selectedStation,
    loading,
    onlineDevices,
    warningDevices,
    errorDevices,
    fetchStations,
    selectDevice,
    selectStation,
    updateDeviceData,
    controlDevice
  }
})
