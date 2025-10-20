import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { WebSocketMessage } from '@/types'

class WebSocketService {
  private ws: WebSocket | null = null
  private url: string
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectInterval = 3000
  private heartbeatInterval: NodeJS.Timeout | null = null
  private isConnected = ref(false)
  private isConnecting = ref(false)

  constructor(url: string) {
    this.url = url
  }

  // 连接WebSocket
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting.value || this.isConnected.value) {
        resolve()
        return
      }

      this.isConnecting.value = true

      try {
        this.ws = new WebSocket(this.url)

        this.ws.onopen = () => {
          console.log('WebSocket连接已建立')
          this.isConnected.value = true
          this.isConnecting.value = false
          this.reconnectAttempts = 0
          this.startHeartbeat()
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data)
            this.handleMessage(message)
          } catch (error) {
            console.error('解析WebSocket消息失败:', error)
          }
        }

        this.ws.onclose = (event) => {
          console.log('WebSocket连接已关闭:', event.code, event.reason)
          this.isConnected.value = false
          this.isConnecting.value = false
          this.stopHeartbeat()
          
          if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnect()
          }
        }

        this.ws.onerror = (error) => {
          console.error('WebSocket错误:', error)
          this.isConnecting.value = false
          reject(error)
        }
      } catch (error) {
        this.isConnecting.value = false
        reject(error)
      }
    })
  }

  // 断开连接
  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, '主动断开连接')
      this.ws = null
    }
    this.isConnected.value = false
    this.stopHeartbeat()
  }

  // 发送消息
  send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket未连接，无法发送消息')
    }
  }

  // 重连
  private reconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('WebSocket重连次数已达上限')
      ElMessage.error('WebSocket连接失败，请刷新页面重试')
      return
    }

    this.reconnectAttempts++
    console.log(`WebSocket重连中... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

    setTimeout(() => {
      this.connect().catch(() => {
        // 重连失败，继续尝试
      })
    }, this.reconnectInterval)
  }

  // 心跳检测
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping', timestamp: Date.now() })
      }
    }, 30000) // 每30秒发送一次心跳
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  // 处理消息
  private handleMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'pong':
        // 心跳响应
        break
      case 'alarm':
        this.handleAlarmMessage(message.data)
        break
      case 'device_update':
        this.handleDeviceUpdateMessage(message.data)
        break
      case 'kpi_update':
        this.handleKpiUpdateMessage(message.data)
        break
      case 'system_status':
        this.handleSystemStatusMessage(message.data)
        break
      default:
        console.log('未知消息类型:', message.type)
    }
  }

  // 处理报警消息
  private handleAlarmMessage(data: any): void {
    console.log('收到报警消息:', data)
    // 这里可以触发全局事件或更新store
  }

  // 处理设备更新消息
  private handleDeviceUpdateMessage(data: any): void {
    console.log('收到设备更新消息:', data)
    // 这里可以触发全局事件或更新store
  }

  // 处理KPI更新消息
  private handleKpiUpdateMessage(data: any): void {
    console.log('收到KPI更新消息:', data)
    // 这里可以触发全局事件或更新store
  }

  // 处理系统状态消息
  private handleSystemStatusMessage(data: any): void {
    console.log('收到系统状态消息:', data)
    // 这里可以触发全局事件或更新store
  }

  // 获取连接状态
  get connected() {
    return this.isConnected.value
  }

  get connecting() {
    return this.isConnecting.value
  }
}

// 创建WebSocket服务实例
const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws'
export const wsService = new WebSocketService(wsUrl)

// 导出WebSocket服务类
export { WebSocketService }
