<template>
  <div class="three-scene">
    <div ref="containerRef" class="scene-container"></div>
    
    <!-- 场景控制面板 -->
    <div class="scene-controls">
      <el-card class="control-panel">
        <template #header>
          <div class="panel-header">
            <span>场景控制</span>
            <el-button 
              type="text" 
              size="small" 
              :icon="FullScreen"
              @click="toggleFullscreen"
            />
          </div>
        </template>
        
        <div class="control-buttons">
          <el-button-group>
            <el-button 
              :type="viewMode === 'overview' ? 'primary' : 'default'"
              @click="setViewMode('overview')"
            >
              总览
            </el-button>
            <el-button 
              :type="viewMode === 'station' ? 'primary' : 'default'"
              @click="setViewMode('station')"
            >
              站场
            </el-button>
            <el-button 
              :type="viewMode === 'device' ? 'primary' : 'default'"
              @click="setViewMode('device')"
            >
              设备
            </el-button>
          </el-button-group>
        </div>
        
        <div class="camera-controls">
          <el-button 
            :icon="RefreshLeft"
            @click="resetCamera"
            title="重置视角"
          />
          <el-button 
            :icon="ZoomIn"
            @click="zoomIn"
            title="放大"
          />
          <el-button 
            :icon="ZoomOut"
            @click="zoomOut"
            title="缩小"
          />
        </div>
        
        <div class="scene-info">
          <div class="info-item">
            <span class="info-label">设备总数:</span>
            <span class="info-value">{{ deviceCount }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">在线设备:</span>
            <span class="info-value online">{{ onlineDeviceCount }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">报警设备:</span>
            <span class="info-value warning">{{ alarmDeviceCount }}</span>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <el-loading 
        element-loading-text="正在加载3D场景..."
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.8)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import * as THREE from 'three'
import { 
  FullScreen, 
  RefreshLeft, 
  ZoomIn, 
  ZoomOut 
} from '@element-plus/icons-vue'
import { useDeviceStore } from '@/stores/device'
import type { Device } from '@/stores/device'

const deviceStore = useDeviceStore()

// 响应式数据
const containerRef = ref<HTMLElement>()
const loading = ref(true)
const viewMode = ref<'overview' | 'station' | 'device'>('overview')

// Three.js 相关
let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let controls: any
let animationId: number

// 设备模型
const deviceMeshes = ref<Map<string, THREE.Mesh>>(new Map())
const selectedMesh = ref<THREE.Mesh | null>(null)

// 计算属性
const deviceCount = computed(() => deviceStore.devices.length)
const onlineDeviceCount = computed(() => deviceStore.onlineDevices.length)
const alarmDeviceCount = computed(() => deviceStore.warningDevices.length + deviceStore.errorDevices.length)

// 初始化3D场景
const initScene = () => {
  if (!containerRef.value) return

  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a0a)
  scene.fog = new THREE.Fog(0x0a0a0a, 50, 200)

  // 创建相机
  camera = new THREE.PerspectiveCamera(
    75,
    containerRef.value.clientWidth / containerRef.value.clientHeight,
    0.1,
    1000
  )
  camera.position.set(20, 20, 20)
  camera.lookAt(0, 0, 0)

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ 
    antialias: true,
    alpha: true
  })
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  containerRef.value.appendChild(renderer.domElement)

  // 添加灯光
  setupLighting()

  // 添加地面
  createGround()

  // 创建设备模型
  createDeviceModels()

  // 添加控制器
  setupControls()

  // 开始渲染循环
  animate()

  loading.value = false
}

// 设置灯光
const setupLighting = () => {
  // 环境光
  const ambientLight = new THREE.AmbientLight(0x404040, 0.6)
  scene.add(ambientLight)

  // 主光源
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
  directionalLight.position.set(50, 50, 50)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.width = 2048
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5
  directionalLight.shadow.camera.far = 500
  directionalLight.shadow.camera.left = -50
  directionalLight.shadow.camera.right = 50
  directionalLight.shadow.camera.top = 50
  directionalLight.shadow.camera.bottom = -50
  scene.add(directionalLight)

  // 点光源
  const pointLight = new THREE.PointLight(0x409eff, 0.8, 100)
  pointLight.position.set(0, 20, 0)
  scene.add(pointLight)
}

// 创建地面
const createGround = () => {
  const groundGeometry = new THREE.PlaneGeometry(100, 100)
  const groundMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x2a2a2a,
    transparent: true,
    opacity: 0.8
  })
  const ground = new THREE.Mesh(groundGeometry, groundMaterial)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // 添加网格
  const gridHelper = new THREE.GridHelper(100, 50, 0x444444, 0x444444)
  scene.add(gridHelper)
}

// 创建设备模型
const createDeviceModels = () => {
  deviceStore.devices.forEach(device => {
    const mesh = createDeviceMesh(device)
    if (mesh) {
      deviceMeshes.value.set(device.id, mesh)
      scene.add(mesh)
    }
  })
}

// 创建设备网格
const createDeviceMesh = (device: Device): THREE.Mesh | null => {
  let geometry: THREE.BufferGeometry
  let material: THREE.Material

  // 根据设备类型创建不同的几何体
  switch (device.type) {
    case 'separator':
      geometry = new THREE.CylinderGeometry(1, 1, 3, 8)
      material = new THREE.MeshLambertMaterial({ 
        color: getDeviceColor(device.status),
        transparent: true,
        opacity: 0.8
      })
      break
    case 'pump':
      geometry = new THREE.BoxGeometry(2, 1.5, 1)
      material = new THREE.MeshLambertMaterial({ 
        color: getDeviceColor(device.status),
        transparent: true,
        opacity: 0.8
      })
      break
    case 'compressor':
      geometry = new THREE.SphereGeometry(1, 8, 6)
      material = new THREE.MeshLambertMaterial({ 
        color: getDeviceColor(device.status),
        transparent: true,
        opacity: 0.8
      })
      break
    default:
      geometry = new THREE.BoxGeometry(1, 1, 1)
      material = new THREE.MeshLambertMaterial({ 
        color: getDeviceColor(device.status),
        transparent: true,
        opacity: 0.8
      })
  }

  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(device.position.x, device.position.y, device.position.z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.userData = { device }

  // 添加设备标签
  addDeviceLabel(mesh, device)

  return mesh
}

// 获取设备颜色
const getDeviceColor = (status: string): number => {
  switch (status) {
    case 'online': return 0x67c23a
    case 'warning': return 0xe6a23c
    case 'error': return 0xf56c6c
    case 'offline': return 0x909399
    default: return 0x409eff
  }
}

// 添加设备标签
const addDeviceLabel = (mesh: THREE.Mesh, device: Device) => {
  // 创建文本标签（简化版，实际项目中可以使用CSS2DRenderer）
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  canvas.width = 128
  canvas.height = 32
  
  context.fillStyle = 'rgba(0, 0, 0, 0.8)'
  context.fillRect(0, 0, canvas.width, canvas.height)
  
  context.fillStyle = 'white'
  context.font = '12px Arial'
  context.textAlign = 'center'
  context.fillText(device.name, canvas.width / 2, canvas.height / 2 + 4)
  
  const texture = new THREE.CanvasTexture(canvas)
  const labelMaterial = new THREE.SpriteMaterial({ map: texture })
  const label = new THREE.Sprite(labelMaterial)
  label.position.set(0, 2, 0)
  label.scale.set(4, 1, 1)
  
  mesh.add(label)
}

// 设置控制器
const setupControls = () => {
  // 鼠标交互
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()

  const onMouseClick = (event: MouseEvent) => {
    if (!containerRef.value) return

    const rect = containerRef.value.getBoundingClientRect()
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObjects(Array.from(deviceMeshes.value.values()))

    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh
      selectDevice(mesh)
    } else {
      clearSelection()
    }
  }

  containerRef.value.addEventListener('click', onMouseClick)
}

// 选择设备
const selectDevice = (mesh: THREE.Mesh) => {
  // 清除之前的选择
  clearSelection()

  // 高亮选中的设备
  selectedMesh.value = mesh
  const device = mesh.userData.device as Device
  
  // 添加高亮效果
  const highlightMaterial = new THREE.MeshBasicMaterial({ 
    color: 0xffff00,
    transparent: true,
    opacity: 0.5
  })
  const highlightGeometry = mesh.geometry.clone()
  const highlightMesh = new THREE.Mesh(highlightGeometry, highlightMaterial)
  highlightMesh.position.copy(mesh.position)
  highlightMesh.scale.multiplyScalar(1.1)
  highlightMesh.name = 'highlight'
  scene.add(highlightMesh)

  // 通知store选择设备
  deviceStore.selectDevice(device)
}

// 清除选择
const clearSelection = () => {
  if (selectedMesh.value) {
    // 移除高亮效果
    const highlightMesh = scene.getObjectByName('highlight')
    if (highlightMesh) {
      scene.remove(highlightMesh)
    }
    selectedMesh.value = null
  }
}

// 设置视角模式
const setViewMode = (mode: 'overview' | 'station' | 'device') => {
  viewMode.value = mode
  
  switch (mode) {
    case 'overview':
      camera.position.set(30, 30, 30)
      camera.lookAt(0, 0, 0)
      break
    case 'station':
      camera.position.set(15, 15, 15)
      camera.lookAt(0, 0, 0)
      break
    case 'device':
      if (selectedMesh.value) {
        camera.position.set(
          selectedMesh.value.position.x + 5,
          selectedMesh.value.position.y + 5,
          selectedMesh.value.position.z + 5
        )
        camera.lookAt(selectedMesh.value.position)
      }
      break
  }
}

// 重置相机
const resetCamera = () => {
  camera.position.set(20, 20, 20)
  camera.lookAt(0, 0, 0)
}

// 缩放控制
const zoomIn = () => {
  camera.position.multiplyScalar(0.9)
}

const zoomOut = () => {
  camera.position.multiplyScalar(1.1)
}

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    containerRef.value?.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

// 动画循环
const animate = () => {
  animationId = requestAnimationFrame(animate)
  
  // 旋转设备模型（可选）
  deviceMeshes.value.forEach(mesh => {
    if (mesh.userData.device.status === 'online') {
      mesh.rotation.y += 0.01
    }
  })
  
  renderer.render(scene, camera)
}

// 处理窗口大小变化
const handleResize = () => {
  if (!containerRef.value) return

  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

// 监听设备数据变化
watch(() => deviceStore.devices, (newDevices) => {
  // 更新设备模型状态
  newDevices.forEach(device => {
    const mesh = deviceMeshes.value.get(device.id)
    if (mesh) {
      const material = mesh.material as THREE.MeshLambertMaterial
      material.color.setHex(getDeviceColor(device.status))
    }
  })
}, { deep: true })

onMounted(async () => {
  // 等待设备数据加载
  if (deviceStore.devices.length === 0) {
    await deviceStore.fetchStations()
  }
  
  await nextTick()
  initScene()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // 清理资源
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  if (renderer) {
    renderer.dispose()
  }
  
  if (containerRef.value && renderer) {
    containerRef.value.removeChild(renderer.domElement)
  }
  
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.three-scene {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000;
  
  .scene-container {
    width: 100%;
    height: 100%;
    cursor: grab;
    
    &:active {
      cursor: grabbing;
    }
  }
  
  .scene-controls {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 100;
    
    .control-panel {
      width: 200px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      
      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 600;
      }
      
      .control-buttons {
        margin-bottom: 12px;
        
        .el-button-group {
          width: 100%;
          
          .el-button {
            flex: 1;
            font-size: 12px;
            padding: 6px 8px;
          }
        }
      }
      
      .camera-controls {
        display: flex;
        gap: 4px;
        margin-bottom: 12px;
        
        .el-button {
          flex: 1;
          font-size: 12px;
          padding: 6px;
        }
      }
      
      .scene-info {
        .info-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          font-size: 12px;
          
          .info-label {
            color: var(--el-text-color-secondary);
          }
          
          .info-value {
            font-weight: 600;
            
            &.online {
              color: var(--el-color-success);
            }
            
            &.warning {
              color: var(--el-color-warning);
            }
          }
        }
      }
    }
  }
  
  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .three-scene {
    .scene-controls {
      top: 8px;
      right: 8px;
      
      .control-panel {
        width: 160px;
        
        .control-buttons .el-button-group .el-button {
          font-size: 11px;
          padding: 4px 6px;
        }
        
        .camera-controls .el-button {
          font-size: 11px;
          padding: 4px;
        }
        
        .scene-info .info-item {
          font-size: 11px;
        }
      }
    }
  }
}
</style>
