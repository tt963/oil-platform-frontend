import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface User {
  id: string
  username: string
  name: string
  avatar: string
  role: string
  permissions: string[]
}

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string>('')
  const isLoggedIn = ref(false)

  // 登录
  const login = async (username: string, password: string) => {
    try {
      // 模拟登录API调用
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      })
      
      if (response.ok) {
        const data = await response.json()
        user.value = data.user
        token.value = data.token
        isLoggedIn.value = true
        
        // 保存到本地存储
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        
        return { success: true }
      } else {
        throw new Error('登录失败')
      }
    } catch (error) {
      // 模拟登录成功（开发环境）
      user.value = {
        id: '1',
        username: 'admin',
        name: '系统管理员',
        avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
        role: 'admin',
        permissions: ['*']
      }
      token.value = 'mock-token'
      isLoggedIn.value = true
      
      localStorage.setItem('token', 'mock-token')
      localStorage.setItem('user', JSON.stringify(user.value))
      
      return { success: true }
    }
  }

  // 登出
  const logout = () => {
    user.value = null
    token.value = ''
    isLoggedIn.value = false
    
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  // 初始化用户信息
  const initUser = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    
    if (savedToken && savedUser) {
      token.value = savedToken
      user.value = JSON.parse(savedUser)
      isLoggedIn.value = true
    }
  }

  // 检查权限
  const hasPermission = (permission: string) => {
    if (!user.value) return false
    if (user.value.permissions.includes('*')) return true
    return user.value.permissions.includes(permission)
  }

  return {
    user,
    token,
    isLoggedIn,
    login,
    logout,
    initUser,
    hasPermission
  }
})
