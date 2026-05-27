/**
 * 登录接口联调调试工具
 * 系统性地测试和调试登录流程
 */

import { API_CONFIG } from '../config/index.js'
import { userApi } from '../api/index.js'

/**
 * 步骤1：检查基础环境
 */
export function step1_checkEnvironment() {
  console.log('=== 步骤1：检查基础环境 ===')
  
  const checks = {
    wx: typeof wx !== 'undefined',
    wxCloud: typeof wx !== 'undefined' && !!wx.cloud,
    wxLogin: typeof wx !== 'undefined' && !!wx.login,
    config: !!API_CONFIG.CLOUD_ENV_ID
  }
  
  console.log('环境检查结果:')
  console.log('- 微信API:', checks.wx ? '✅' : '❌')
  console.log('- 云开发API:', checks.wxCloud ? '✅' : '❌')
  console.log('- 登录API:', checks.wxLogin ? '✅' : '❌')
  console.log('- 配置文件:', checks.config ? '✅' : '❌')
  console.log('- 环境ID:', API_CONFIG.CLOUD_ENV_ID)
  console.log('- 云函数名:', API_CONFIG.CLOUD_FUNCTION_NAME)
  
  const allPassed = Object.values(checks).every(Boolean)
  
  uni.showToast({
    title: allPassed ? '环境检查通过' : '环境检查失败',
    icon: allPassed ? 'success' : 'none',
    duration: 2000
  })
  
  return { checks, allPassed }
}

/**
 * 步骤2：测试微信登录
 */
export function step2_testWxLogin() {
  console.log('=== 步骤2：测试微信登录 ===')
  
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        console.log('微信登录成功:')
        console.log('- code:', res.code)
        console.log('- errMsg:', res.errMsg)
        
        uni.showToast({
          title: '微信登录成功',
          icon: 'success',
          duration: 1500
        })
        
        resolve(res)
      },
      fail: (error) => {
        console.error('微信登录失败:', error)
        
        uni.showToast({
          title: '微信登录失败',
          icon: 'none',
          duration: 2000
        })
        
        reject(error)
      }
    })
  })
}

/**
 * 步骤3：测试云开发初始化
 */
export function step3_testCloudInit() {
  console.log('=== 步骤3：测试云开发初始化 ===')
  
  try {
    // 重新初始化云开发
    wx.cloud.init({
      env: API_CONFIG.CLOUD_ENV_ID,
      traceUser: true
    })
    
    console.log('云开发初始化成功')
    console.log('- 环境ID:', API_CONFIG.CLOUD_ENV_ID)
    
    uni.showToast({
      title: '云开发初始化成功',
      icon: 'success',
      duration: 1500
    })
    
    return true
  } catch (error) {
    console.error('云开发初始化失败:', error)
    
    uni.showToast({
      title: '云开发初始化失败',
      icon: 'none',
      duration: 2000
    })
    
    return false
  }
}

/**
 * 步骤4：测试云函数连接
 */
export function step4_testCloudFunction() {
  console.log('=== 步骤4：测试云函数连接 ===')
  
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name: API_CONFIG.CLOUD_FUNCTION_NAME,
      data: {
        type: 'test',
        message: 'connection test'
      },
      config: { env: API_CONFIG.CLOUD_ENV_ID },
      success: (res) => {
        console.log('云函数连接成功:')
        console.log('- 函数名:', API_CONFIG.CLOUD_FUNCTION_NAME)
        console.log('- 返回结果:', res)
        
        uni.showToast({
          title: '云函数连接成功',
          icon: 'success',
          duration: 1500
        })
        
        resolve(res)
      },
      fail: (error) => {
        console.error('云函数连接失败:', error)
        
        let errorMsg = '云函数连接失败'
        if (error.errMsg) {
          if (error.errMsg.includes('invalid credential')) {
            errorMsg = '凭证验证失败'
          } else if (error.errMsg.includes('function not found')) {
            errorMsg = '云函数不存在'
          } else if (error.errMsg.includes('access_token')) {
            errorMsg = 'Token无效'
          }
        }
        
        uni.showModal({
          title: '云函数测试失败',
          content: `${errorMsg}\n\n原始错误: ${error.errMsg || error.message}`,
          showCancel: false
        })
        
        reject(error)
      }
    })
  })
}

/**
 * 步骤5：测试登录接口
 */
export async function step5_testLoginAPI() {
  console.log('=== 步骤5：测试登录接口 ===')
  
  try {
    // 先获取微信登录code
    const loginRes = await step2_testWxLogin()
    
    console.log('开始调用登录接口...')
    
    // 调用登录API
    const result = await userApi.login({
      code: loginRes.code,
      isApp: 1
    })
    
    console.log('登录接口调用成功:')
    console.log('- 返回数据:', result)
    
    if (result && result.user) {
      console.log('- 用户信息:', result.user)
      console.log('- 角色信息:', result.character)
      
      uni.showModal({
        title: '登录测试成功',
        content: `用户名: ${result.user.username}\nID: ${result.user._id}`,
        showCancel: false
      })
      
      return result
    } else {
      console.log('用户不存在，需要注册')
      
      uni.showModal({
        title: '登录测试结果',
        content: '用户不存在，需要先注册',
        showCancel: false
      })
      
      return null
    }
  } catch (error) {
    console.error('登录接口测试失败:', error)
    
    uni.showModal({
      title: '登录测试失败',
      content: error.message || '未知错误',
      showCancel: false
    })
    
    throw error
  }
}

/**
 * 完整的联调流程
 */
export async function runFullLoginTest() {
  console.log('🚀 开始完整登录接口联调测试...')
  
  try {
    // 步骤1：检查环境
    const envResult = step1_checkEnvironment()
    if (!envResult.allPassed) {
      throw new Error('环境检查未通过')
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 步骤2：测试云开发初始化
    const initResult = step3_testCloudInit()
    if (!initResult) {
      throw new Error('云开发初始化失败')
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 步骤3：测试云函数连接
    await step4_testCloudFunction()
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 步骤4：测试完整登录流程
    const loginResult = await step5_testLoginAPI()
    
    console.log('🎉 完整联调测试成功!')
    
    uni.showModal({
      title: '联调测试完成',
      content: '所有测试步骤都通过了！登录接口已经联调成功。',
      showCancel: false
    })
    
    return loginResult
    
  } catch (error) {
    console.error('❌ 联调测试失败:', error)
    
    uni.showModal({
      title: '联调测试失败',
      content: `测试在某个步骤失败了:\n${error.message}`,
      showCancel: false
    })
    
    throw error
  }
}

/**
 * 快速诊断问题
 */
export function quickDiagnose() {
  console.log('🔍 快速诊断开始...')
  
  const issues = []
  
  // 检查基础环境
  if (typeof wx === 'undefined') {
    issues.push('微信API不可用')
  }
  
  if (!wx.cloud) {
    issues.push('云开发API不可用')
  }
  
  if (!API_CONFIG.CLOUD_ENV_ID) {
    issues.push('云开发环境ID未配置')
  }
  
  if (!API_CONFIG.CLOUD_FUNCTION_NAME) {
    issues.push('云函数名称未配置')
  }
  
  // 检查配置正确性
  if (API_CONFIG.CLOUD_ENV_ID && !API_CONFIG.CLOUD_ENV_ID.startsWith('cloud')) {
    issues.push('云开发环境ID格式可能不正确')
  }
  
  console.log('诊断结果:')
  if (issues.length === 0) {
    console.log('✅ 未发现明显问题')
    uni.showToast({
      title: '诊断通过',
      icon: 'success',
      duration: 2000
    })
  } else {
    console.log('❌ 发现问题:')
    issues.forEach(issue => console.log(`  - ${issue}`))
    
    uni.showModal({
      title: '诊断发现问题',
      content: issues.join('\n'),
      showCancel: false
    })
  }
  
  return issues
}

// 导出所有工具函数
export default {
  step1_checkEnvironment,
  step2_testWxLogin,
  step3_testCloudInit,
  step4_testCloudFunction,
  step5_testLoginAPI,
  runFullLoginTest,
  quickDiagnose
}
