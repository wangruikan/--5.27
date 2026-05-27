/**
 * API使用示例
 * 展示如何在Vue组件中使用封装的API请求
 */

import api from '../api/index.js'
import request from './request.js'

/**
 * 在Vue组件中的使用示例
 */
export default {
  data() {
    return {
      userInfo: {},
      gameList: [],
      loading: false
    }
  },
  
  async mounted() {
    // 页面加载时获取用户信息
    await this.loadUserInfo()
  },
  
  methods: {
    /**
     * 用户登录示例
     */
    async handleLogin() {
      try {
        const loginData = {
          username: 'testuser',
          password: '123456'
        }
        
        // 方式一：使用API服务层
        const result = await api.user.login(loginData)
        
        // 保存token
        uni.setStorageSync('token', result.token)
        
        uni.showToast({
          title: '登录成功',
          icon: 'success'
        })
        
        // 跳转到首页
        uni.switchTab({
          url: '/pages/index/index'
        })
        
      } catch (error) {
        console.error('登录失败:', error.message)
        // 错误已经在request.js中统一处理了，这里可以做额外处理
      }
    },
    
    /**
     * 获取用户信息示例
     */
    async loadUserInfo() {
      try {
        // 方式一：使用API服务层
        this.userInfo = await api.user.getUserInfo()
        
        // 方式二：直接使用request工具
        // this.userInfo = await request.get('/user/info')
        
      } catch (error) {
        console.error('获取用户信息失败:', error.message)
      }
    },
    
    /**
     * 获取游戏列表示例
     */
    async loadGameList() {
      try {
        this.loading = true
        
        const params = {
          page: 1,
          limit: 20,
          category: 'poker'
        }
        
        this.gameList = await api.game.getGameList(params)
        
      } catch (error) {
        console.error('获取游戏列表失败:', error.message)
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 文件上传示例
     */
    async uploadAvatar() {
      try {
        // 选择图片
        const chooseImageRes = await new Promise((resolve, reject) => {
          uni.chooseImage({
            count: 1,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: resolve,
            fail: reject
          })
        })
        
        const filePath = chooseImageRes.tempFilePaths[0]
        
        // 上传头像
        const result = await api.user.uploadAvatar(filePath)
        
        // 更新用户信息
        this.userInfo.avatar = result.url
        
        uni.showToast({
          title: '头像上传成功',
          icon: 'success'
        })
        
      } catch (error) {
        console.error('头像上传失败:', error.message)
      }
    },
    
    /**
     * 批量请求示例
     */
    async loadPageData() {
      try {
        // 并发请求多个接口
        const [userInfo, gameList, goldBalance] = await Promise.all([
          api.user.getUserInfo(),
          api.game.getGameList({ limit: 10 }),
          api.gold.getBalance()
        ])
        
        this.userInfo = userInfo
        this.gameList = gameList
        this.goldBalance = goldBalance
        
      } catch (error) {
        console.error('加载页面数据失败:', error.message)
      }
    },
    
    /**
     * 自定义请求示例
     */
    async customRequest() {
      try {
        // 使用自定义配置
        const result = await request.post('/custom/api', {
          data: 'test'
        }, {
          timeout: 5000,
          loadingText: '处理中...',
          header: {
            'Custom-Header': 'value'
          }
        })
        
        console.log('自定义请求结果:', result)
        
      } catch (error) {
        console.error('自定义请求失败:', error.message)
      }
    },
    
    /**
     * 配置API基础URL示例
     */
    initApiConfig() {
      // 根据环境设置不同的API地址
      const isDev = process.env.NODE_ENV === 'development'
      
      request.setConfig({
        baseURL: isDev ? 'http://localhost:3000/api' : 'https://prod-api.example.com/api',
        timeout: 15000,
        showLoading: true
      })
    }
  }
}