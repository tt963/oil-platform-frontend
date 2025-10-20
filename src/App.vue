<template>
  <div id="app">
    <el-container style="height: 100vh;">
      <!-- 顶部Header -->
      <el-header style="background: #409EFF; color: white; display: flex; align-items: center; justify-content: space-between; padding: 0 20px;">
        <div style="display: flex; align-items: center;">
          <h1 style="margin: 0; font-size: 20px;">🏭 采油站场一体化管理云平台</h1>
        </div>
        <div style="display: flex; align-items: center; gap: 15px;">
          <el-badge :value="alarmCount" class="item">
            <el-icon><Bell /></el-icon>
          </el-badge>
          <el-avatar :size="32" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <span>管理员</span>
        </div>
      </el-header>

      <el-container>
        <!-- 左侧Aside - 站点地图导航 -->
        <el-aside width="300px" style="background: #f5f7fa; border-right: 1px solid #e4e7ed;">
          <!-- 站点地图导航树 -->
          <el-card header="站点地图导航" style="margin: 10px;">
            <el-tree
              :data="stationTree"
              :props="treeProps"
              @node-click="handleNodeClick"
              default-expand-all
              highlight-current
            />
          </el-card>
          
          <!-- 实时报警列表 -->
          <el-card header="实时报警" style="margin: 10px;">
            <el-timeline>
              <el-timeline-item
                v-for="alarm in alarmList"
                :key="alarm.id"
                :timestamp="alarm.time"
                :type="alarm.level"
                :color="alarm.color"
              >
                <div @click="handleAlarmClick(alarm)" style="cursor: pointer;">
                  {{ alarm.message }}
                </div>
              </el-timeline-item>
            </el-timeline>
          </el-card>
        </el-aside>

        <!-- 中央Main区域 -->
        <el-main style="padding: 20px; background: #fff;">
          <!-- KPI看板 -->
          <el-row :gutter="20" style="margin-bottom: 20px;">
            <el-col :span="6" v-for="kpi in kpiData" :key="kpi.name">
              <el-card shadow="hover">
                <template #header>
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <span>{{ kpi.name }}</span>
                    <el-tag :type="kpi.status" size="small">{{ kpi.trend }}</el-tag>
                  </div>
                </template>
                <div style="font-size: 24px; font-weight: bold; color: #409EFF; text-align: center;">
                  {{ kpi.value }}
                </div>
                <div style="color: #909399; text-align: center; margin-top: 8px;">
                  {{ kpi.unit }}
                </div>
              </el-card>
            </el-col>
          </el-row>

          <!-- 设备详情面板 -->
          <el-card :header="selectedDevice ? '设备详情 - ' + selectedDevice.name : '设备详情'" style="margin-bottom: 20px;">
            <div v-if="selectedDevice" style="padding: 20px;">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="设备名称">{{ selectedDevice.name }}</el-descriptions-item>
                <el-descriptions-item label="设备状态">
                  <el-tag :type="selectedDevice.statusType">{{ selectedDevice.status }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="实时压力">{{ selectedDevice.pressure }} MPa</el-descriptions-item>
                <el-descriptions-item label="实时温度">{{ selectedDevice.temperature }} °C</el-descriptions-item>
                <el-descriptions-item label="流量">{{ selectedDevice.flowRate }} m³/h</el-descriptions-item>
                <el-descriptions-item label="最后更新">{{ selectedDevice.lastUpdate }}</el-descriptions-item>
              </el-descriptions>
              
              <!-- 远程控制面板 -->
              <el-divider>远程控制</el-divider>
              <el-row :gutter="20" style="margin-top: 20px;">
                <el-col :span="12">
                  <el-card header="参数设置">
                    <el-form label-width="100px">
                      <el-form-item label="目标压力">
                        <el-input-number v-model="controlParams.pressure" :min="0" :max="20" :step="0.1" />
                      </el-form-item>
                      <el-form-item label="目标流量">
                        <el-input-number v-model="controlParams.flowRate" :min="0" :max="100" :step="1" />
                      </el-form-item>
                      <el-form-item>
                        <el-button type="primary" @click="executeControl">执行控制</el-button>
                        <el-button @click="resetControl">重置</el-button>
                      </el-form-item>
                    </el-form>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card header="设备操作">
                    <el-space direction="vertical" style="width: 100%;">
                      <el-button type="success" style="width: 100%;">启动设备</el-button>
                      <el-button type="warning" style="width: 100%;">停止设备</el-button>
                      <el-button type="info" style="width: 100%;">设备巡检</el-button>
                    </el-space>
                  </el-card>
                </el-col>
              </el-row>
            </div>
            <div v-else style="height: 300px; display: flex; align-items: center; justify-content: center; color: #909399;">
              <div style="text-align: center;">
                <el-icon size="48"><InfoFilled /></el-icon>
                <p>请从左侧站点地图选择设备查看详情</p>
              </div>
            </div>
          </el-card>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Bell, InfoFilled } from '@element-plus/icons-vue'

// 站点地图数据
const stationTree = ref([
  {
    label: '中心处理站',
    children: [
      { 
        label: '分离器-A001',
        type: 'device',
        data: {
          name: '分离器-A001',
          status: '正常运行',
          statusType: 'success',
          pressure: '10.5',
          temperature: '85',
          flowRate: '45',
          lastUpdate: '2024-01-20 10:30:25'
        }
      },
      { 
        label: '输油泵-P201',
        type: 'device', 
        data: {
          name: '输油泵-P201',
          status: '正常运行',
          statusType: 'success',
          pressure: '8.2',
          temperature: '65',
          flowRate: '32',
          lastUpdate: '2024-01-20 10:28:15'
        }
      },
      { 
        label: '储罐-T301',
        type: 'device',
        data: {
          name: '储罐-T301',
          status: '液位正常',
          statusType: 'success',
          pressure: '0.5',
          temperature: '25',
          flowRate: '0',
          lastUpdate: '2024-01-20 10:25:40'
        }
      }
    ]
  },
  {
    label: '集输站',
    children: [
      { 
        label: '压缩机-C101',
        type: 'device',
        data: {
          name: '压缩机-C101',
          status: '维护中',
          statusType: 'warning',
          pressure: '15.8',
          temperature: '95',
          flowRate: '28',
          lastUpdate: '2024-01-20 09:45:10'
        }
      },
      { 
        label: '换热器-E201',
        type: 'device',
        data: {
          name: '换热器-E201',
          status: '正常运行',
          statusType: 'success',
          pressure: '6.5',
          temperature: '120',
          flowRate: '38',
          lastUpdate: '2024-01-20 10:15:30'
        }
      }
    ]
  }
])

// 树形配置
const treeProps = {
  children: 'children',
  label: 'label'
}

// KPI数据
const kpiData = ref([
  { name: '今日产油量', value: '1,500', unit: '吨', status: 'success', trend: '+2.5%' },
  { name: '运行效率', value: '98.5', unit: '%', status: 'success', trend: '+0.8%' },
  { name: '安全运行', value: '365', unit: '天', status: 'info', trend: '持续' },
  { name: '设备状态', value: '32/35', unit: '正常', status: 'success', trend: '91.4%' }
])

// 报警数据
const alarmList = ref([
  { id: 1, time: '10:00', level: 'warning', color: '#e6a23c', message: '分离器-A001压力偏高' },
  { id: 2, time: '09:45', level: 'success', color: '#67c23a', message: '输油泵-P201启停操作成功' },
  { id: 3, time: '09:30', level: 'info', color: '#909399', message: '系统自动巡检完成' },
  { id: 4, time: '09:15', level: 'warning', color: '#e6a23c', message: '压缩机-C101温度异常' }
])

// 计算报警数量
const alarmCount = computed(() => alarmList.value.filter(alarm => alarm.level === 'warning').length)

// 选中的设备
const selectedDevice = ref(null)

// 控制参数
const controlParams = ref({
  pressure: 10.0,
  flowRate: 40
})

// 节点点击事件
const handleNodeClick = (data) => {
  if (data.type === 'device' && data.data) {
    selectedDevice.value = data.data
    console.log('选中设备:', data.data.name)
  }
}

// 报警点击事件
const handleAlarmClick = (alarm) => {
  ElMessage.info(`处理报警: ${alarm.message}`)
}

// 执行控制
const executeControl = () => {
  ElMessage.success(`控制指令已发送: 压力=${controlParams.value.pressure}MPa, 流量=${controlParams.value.flowRate}m³/h`)
}

// 重置控制
const resetControl = () => {
  controlParams.value.pressure = 10.0
  controlParams.value.flowRate = 40
  ElMessage.info('控制参数已重置')
}
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}
</style>
