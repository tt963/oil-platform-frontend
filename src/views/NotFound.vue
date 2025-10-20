<template>
  <div class="not-found">
    <div class="not-found-content">
      <h1>404</h1>
      <h2>页面未找到</h2>
      <p>抱歉，您访问的页面不存在</p>
      <el-button type="primary" @click="goHome">返回首页</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
  router.push('/')
}
</script>

<style lang="scss" scoped>
.not-found {
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-bg-color-page);
  
  .not-found-content {
    text-align: center;
    
    h1 {
      font-size: 120px;
      color: var(--el-color-primary);
      margin: 0;
      font-weight: 300;
    }
    
    h2 {
      font-size: 32px;
      color: var(--el-text-color-primary);
      margin: 16px 0;
    }
    
    p {
      color: var(--el-text-color-secondary);
      margin-bottom: 32px;
    }
  }
}
</style>
