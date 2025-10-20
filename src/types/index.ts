// KPI数据类型
export interface KpiData {
  name: string
  value: number | string
  unit: string
  trend?: 'up' | 'down' | 'stable'
  change?: number
  color?: string
}

// 设备状态类型
export type DeviceStatus = 'online' | 'offline' | 'warning' | 'error'

// 报警级别类型
export type AlarmLevel = 'low' | 'medium' | 'high' | 'critical'
export type AlarmType = 'warning' | 'error' | 'critical'

// 3D场景相关类型
export interface Vector3 {
  x: number
  y: number
  z: number
}

export interface DeviceModel {
  id: string
  name: string
  type: string
  position: Vector3
  rotation: Vector3
  scale: Vector3
  status: DeviceStatus
  mesh?: any // Three.js mesh对象
}

// WebSocket消息类型
export interface WebSocketMessage {
  type: 'alarm' | 'device_update' | 'kpi_update' | 'system_status'
  data: any
  timestamp: string
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  code?: number
}

// 分页参数类型
export interface PaginationParams {
  page: number
  pageSize: number
  total?: number
}

// 查询参数类型
export interface QueryParams {
  keyword?: string
  status?: string
  type?: string
  startTime?: string
  endTime?: string
  [key: string]: any
}

// 图表数据类型
export interface ChartData {
  name: string
  value: number
  timestamp?: string
  [key: string]: any
}

// 时间序列数据类型
export interface TimeSeriesData {
  timestamp: string
  value: number
  deviceId: string
  metric: string
}

// 控制指令类型
export interface ControlCommand {
  deviceId: string
  command: string
  value?: any
  parameters?: Record<string, any>
}

// 用户权限类型
export interface Permission {
  id: string
  name: string
  code: string
  description?: string
}

// 菜单项类型
export interface MenuItem {
  id: string
  title: string
  icon?: string
  path?: string
  children?: MenuItem[]
  permissions?: string[]
}
