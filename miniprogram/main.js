import App from './App'
import { API_CONFIG } from './config/index.js'

// 初始化微信云开发
// #ifdef MP-WEIXIN
if (typeof wx !== 'undefined' && wx.cloud) {
  try {
    wx.cloud.init({
      env: API_CONFIG.CLOUD_ENV_ID,
      traceUser: true
    })
    console.log('微信云开发初始化成功')
    console.log('- 环境ID:', API_CONFIG.CLOUD_ENV_ID)
    console.log('- 云函数名:', API_CONFIG.CLOUD_FUNCTION_NAME)
    
    // 延迟测试云开发连接
    setTimeout(() => {
      console.log('开始测试云开发连接...')
    }, 1000)
  } catch (error) {
    console.error('微信云开发初始化失败:', error)
  }
} else {
  console.warn('当前环境不支持微信云开发')
}
// #endif

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp, ref, reactive } from 'vue' // 保证 ref/reactive 被引入
export function createApp() {
  const app = createSSRApp(App)

  // 防止 HBuilderX 构建时优化掉 Vue API
  console.log('保活 Vue API:', ref, reactive)
  
  // 初始化微信云开发 (Vue3)
  // #ifdef MP-WEIXIN
  if (typeof wx !== 'undefined' && wx.cloud) {
    try {
      wx.cloud.init({
        env: API_CONFIG.CLOUD_ENV_ID,
        traceUser: true
      })
      console.log('微信云开发初始化成功 (Vue3)')
      console.log('- 环境ID:', API_CONFIG.CLOUD_ENV_ID)
      console.log('- 云函数名:', API_CONFIG.CLOUD_FUNCTION_NAME)
    } catch (error) {
      console.error('微信云开发初始化失败 (Vue3):', error)
    }
  } else {
    console.warn('当前环境不支持微信云开发 (Vue3)')
  }
  // #endif

  return {
    app
  }
}
// #endif
