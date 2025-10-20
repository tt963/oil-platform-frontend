<template>
  <div class="kpi-dashboard">
    <div class="kpi-container">
      <div 
        v-for="kpi in kpiData" 
        :key="kpi.name"
        class="kpi-card"
        :class="{ 'kpi-card--trending': kpi.trend }"
      >
        <div class="kpi-header">
          <span class="kpi-name">{{ kpi.name }}</span>
          <el-icon 
            v-if="kpi.trend" 
            class="kpi-trend-icon"
            :class="`kpi-trend-icon--${kpi.trend}`"
          >
            <component :is="getTrendIcon(kpi.trend)" />
          </el-icon>
        </div>
        
        <div class="kpi-content">
          <div class="kpi-value" :style="{ color: kpi.color }">
            {{ formatValue(kpi.value) }}
            <span class="kpi-unit">{{ kpi.unit }}</span>
          </div>
          
          <div v-if="kpi.change !== undefined" class="kpi-change">
            <span 
              class="kpi-change-value"
              :class="`kpi-change-value--${kpi.trend}`"
            >
              {{ kpi.change > 0 ? '+' : '' }}{{ kpi.change }}%
            </span>
            <span class="kpi-change-text">较昨日</span>
          </div>
        </div>
        
        <!-- 迷你图表 -->
        <div class="kpi-chart">
          <div class="mini-chart" ref="chartRefs" :data-kpi="kpi.name"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { TrendingUp, TrendingDown, Minus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { KpiData } from '@/types'

// 响应式数据
const kpiData = ref<KpiData[]>([
  {
    name: '今日产油量',
    value: 1520,
    unit: '吨',
    trend: 'up',
    change: 2.3,
    color: '#67c23a'
  },
  {
    name: '平台运行效率',
    value: 98.5,
    unit: '%',
    trend: 'stable',
    change: 0.1,
    color: '#409eff'
  },
  {
    name: '安全运行天数',
    value: 365,
    unit: '天',
    trend: 'up',
    change: 0,
    color: '#e6a23c'
  },
  {
    name: '在线设备数',
    value: 156,
    unit: '台',
    trend: 'down',
    change: -1.2,
    color: '#f56c6c'
  },
  {
    name: '报警数量',
    value: 3,
    unit: '条',
    trend: 'down',
    change: -25,
    color: '#909399'
  }
])

const chartRefs = ref<HTMLElement[]>([])
const charts = ref<echarts.ECharts[]>([])

// 获取趋势图标
const getTrendIcon = (trend: string) => {
  switch (trend) {
    case 'up': return TrendingUp
    case 'down': return TrendingDown
    default: return Minus
  }
}

// 格式化数值
const formatValue = (value: number | string) => {
  if (typeof value === 'number') {
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K'
    }
    return value.toLocaleString()
  }
  return value
}

// 创建迷你图表
const createMiniChart = (container: HTMLElement, kpiName: string) => {
  const chart = echarts.init(container)
  
  // 生成模拟数据
  const data = generateMockData(kpiName)
  
  const option = {
    grid: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    },
    xAxis: {
      type: 'category',
      show: false,
      data: data.map((_, index) => index)
    },
    yAxis: {
      type: 'value',
      show: false
    },
    series: [{
      data: data,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: {
        width: 2,
        color: getKpiColor(kpiName)
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: getKpiColor(kpiName) + '40' },
            { offset: 1, color: getKpiColor(kpiName) + '10' }
          ]
        }
      }
    }]
  }
  
  chart.setOption(option)
  charts.value.push(chart)
  
  return chart
}

// 生成模拟数据
const generateMockData = (kpiName: string) => {
  const data = []
  const baseValue = getBaseValue(kpiName)
  
  for (let i = 0; i < 24; i++) {
    const variation = (Math.random() - 0.5) * 0.1
    data.push(baseValue * (1 + variation))
  }
  
  return data
}

// 获取基础值
const getBaseValue = (kpiName: string) => {
  const kpi = kpiData.value.find(k => k.name === kpiName)
  return typeof kpi?.value === 'number' ? kpi.value : 100
}

// 获取KPI颜色
const getKpiColor = (kpiName: string) => {
  const kpi = kpiData.value.find(k => k.name === kpiName)
  return kpi?.color || '#409eff'
}

// 更新KPI数据
const updateKpiData = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 模拟数据更新
    kpiData.value = kpiData.value.map(kpi => ({
      ...kpi,
      value: typeof kpi.value === 'number' 
        ? kpi.value + (Math.random() - 0.5) * kpi.value * 0.05
        : kpi.value,
      change: kpi.change !== undefined 
        ? kpi.change + (Math.random() - 0.5) * 2
        : kpi.change
    }))
    
    // 重新渲染图表
    await nextTick()
    renderCharts()
  } catch (error) {
    console.error('更新KPI数据失败:', error)
  }
}

// 渲染图表
const renderCharts = () => {
  chartRefs.value.forEach((ref, index) => {
    if (ref && !charts.value[index]) {
      const kpiName = ref.dataset.kpi
      if (kpiName) {
        createMiniChart(ref, kpiName)
      }
    }
  })
}

// 处理窗口大小变化
const handleResize = () => {
  charts.value.forEach(chart => {
    chart.resize()
  })
}

onMounted(async () => {
  await nextTick()
  renderCharts()
  
  // 定时更新数据
  const interval = setInterval(updateKpiData, 30000) // 30秒更新一次
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
  
  onUnmounted(() => {
    clearInterval(interval)
    window.removeEventListener('resize', handleResize)
    charts.value.forEach(chart => chart.dispose())
  })
})
</script>

<style lang="scss" scoped>
.kpi-dashboard {
  width: 100%;
  height: 100%;
  
  .kpi-container {
    display: flex;
    gap: 16px;
    height: 100%;
    align-items: center;
  }
  
  .kpi-card {
    flex: 1;
    min-width: 120px;
    height: 80px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    padding: 12px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    
    &:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    &--trending {
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, currentColor, transparent);
        animation: shimmer 2s infinite;
      }
    }
  }
  
  .kpi-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  
  .kpi-name {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.8);
    font-weight: 500;
  }
  
  .kpi-trend-icon {
    font-size: 14px;
    
    &--up { color: #67c23a; }
    &--down { color: #f56c6c; }
    &--stable { color: #909399; }
  }
  
  .kpi-content {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  
  .kpi-value {
    font-size: 20px;
    font-weight: 600;
    color: white;
    line-height: 1;
    
    .kpi-unit {
      font-size: 12px;
      margin-left: 4px;
      opacity: 0.8;
    }
  }
  
  .kpi-change {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }
  
  .kpi-change-value {
    font-size: 11px;
    font-weight: 600;
    
    &--up { color: #67c23a; }
    &--down { color: #f56c6c; }
    &--stable { color: #909399; }
  }
  
  .kpi-change-text {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.6);
  }
  
  .kpi-chart {
    height: 20px;
    
    .mini-chart {
      width: 100%;
      height: 100%;
    }
  }
}

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

// 响应式设计
@media (max-width: 1200px) {
  .kpi-dashboard .kpi-container {
    gap: 12px;
  }
  
  .kpi-card {
    min-width: 100px;
    height: 70px;
    padding: 10px;
    
    .kpi-value {
      font-size: 18px;
    }
  }
}

@media (max-width: 768px) {
  .kpi-dashboard .kpi-container {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .kpi-card {
    min-width: calc(50% - 4px);
    height: 60px;
    padding: 8px;
    
    .kpi-value {
      font-size: 16px;
    }
    
    .kpi-name {
      font-size: 11px;
    }
  }
}
</style>
