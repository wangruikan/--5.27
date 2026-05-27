/**
 * 云开发环境调试工具
 * 用于检查和调试云开发配置
 */

import { API_CONFIG } from '../config/index.js'

/**
 * 检查云开发环境状态
 */
export function checkCloudEnvironment() {
  const checks = {
    wxAPI: false,
    cloudAPI: false,
    envConfig: false,
    initialized: false
  }
  
  const results = []
  
  // 检查微信API
  if (typeof wx !== 'undefined') {
    checks.wxAPI = true
    results.push('✅ 微信API可用')
  } else {
    results.push('❌ 微信API不可用')
  }
  
  // 检查云开发API
  if (typeof wx !== 'undefined' && wx.cloud) {
    checks.cloudAPI = true
    results.push('✅ 云开发API可用')
  } else {
    results.push('❌ 云开发API不可用')
  }
  
  // 检查环境配置
  if (API_CONFIG.CLOUD_ENV_ID) {
    checks.envConfig = true
    results.push(`✅ 环境ID配置: ${API_CONFIG.CLOUD_ENV_ID}`)
  } else {
    results.push('❌ 环境ID未配置')
  }
  
  // 检查云函数名称
  if (API_CONFIG.CLOUD_FUNCTION_NAME) {
    results.push(`✅ 云函数名称: ${API_CONFIG.CLOUD_FUNCTION_NAME}`)
  } else {
    results.push('❌ 云函数名称未配置')
  }
  
  // 尝试检查初始化状态（通过简单调用测试）
  if (checks.cloudAPI) {
    try {
      // 这里我们不真正调用，只是检查方法是否存在
      if (typeof wx.cloud.callFunction === 'function') {
        checks.initialized = true
        results.push('✅ 云开发方法可用')
      }
    } catch (error) {
      results.push(`❌ 云开发初始化可能有问题: ${error.message}`)
    }
  }
  
  return {
    checks,
    results,
    summary: `${Object.values(checks).filter(Boolean).length}/${Object.keys(checks).length} 项检查通过`
  }
}

/**
 * 显示云开发环境检查结果
 */
export function showCloudEnvironmentStatus() {
  const status = checkCloudEnvironment()
  
  console.log('=== 云开发环境检查 ===')
  status.results.forEach(result => {
    console.log(result)
  })
  console.log(`总结: ${status.summary}`)
  
  // 在小程序中显示
  const content = status.results.join('\n') + '\n\n' + status.summary
  
  uni.showModal({
    title: '云开发环境检查',
    content: content,
    showCancel: false,
    confirmText: '知道了'
  })
  
  return status
}

/**
 * 测试云函数调用
 */
export async function testCloudFunction() {
  try {
    console.log('开始测试云函数调用...')
    
    if (!wx.cloud) {
      throw new Error('云开发API不可用')
    }
    
    // 调用一个简单的测试接口
    const result = await wx.cloud.callFunction({
      name: API_CONFIG.CLOUD_FUNCTION_NAME,
      data: {
        type: 'getUserInfo'
      },
      config: { env: API_CONFIG.CLOUD_ENV_ID }
    })
    
    console.log('云函数测试成功:', result)
    
    uni.showToast({
      title: '云函数调用成功',
      icon: 'success',
      duration: 2000
    })
    
    return result
  } catch (error) {
    console.error('云函数测试失败:', error)
    
    let errorMsg = '云函数调用失败'
    let suggestions = []
    
    if (error.errMsg) {
      if (error.errMsg.includes('isn\'t enabled')) {
        errorMsg = '云开发未初始化'
        suggestions.push('请检查 wx.cloud.init() 是否正确调用')
      } else if (error.errMsg.includes('function not found')) {
        errorMsg = '云函数不存在'
        suggestions.push('请检查云函数 "' + API_CONFIG.CLOUD_FUNCTION_NAME + '" 是否已部署')
      } else if (error.errMsg.includes('invalid credential')) {
        errorMsg = '凭证验证失败'
        suggestions.push('1. 检查小程序 AppID 是否正确')
        suggestions.push('2. 检查云开发环境ID是否属于当前小程序')
        suggestions.push('3. 重新登录微信开发者工具')
        suggestions.push('4. 检查云开发权限设置')
      } else if (error.errMsg.includes('access_token')) {
        errorMsg = 'access_token 无效'
        suggestions.push('1. 重新登录微信开发者工具')
        suggestions.push('2. 检查项目配置中的 AppID')
        suggestions.push('3. 确认云开发环境归属正确')
      } else {
        errorMsg = error.errMsg
      }
    }
    
    const content = errorMsg + (suggestions.length > 0 ? '\n\n建议:\n' + suggestions.join('\n') : '')
    
    uni.showModal({
      title: '云函数测试失败',
      content: content,
      showCancel: false
    })
    
    throw error
  }
}

/**
 * 尝试重新初始化云开发
 */
export function reinitializeCloud() {
  try {
    if (!wx.cloud) {
      throw new Error('云开发API不可用')
    }
    
    wx.cloud.init({
      env: API_CONFIG.CLOUD_ENV_ID,
      traceUser: true
    })
    
    console.log('云开发重新初始化成功')
    
    uni.showToast({
      title: '重新初始化成功',
      icon: 'success',
      duration: 2000
    })
    
    return true
  } catch (error) {
    console.error('云开发重新初始化失败:', error)
    
    uni.showToast({
      title: '重新初始化失败',
      icon: 'none',
      duration: 2000
    })
    
    return false
  }
}

/**
 * 完整的调试工具
 */
export function runFullDiagnostic() {
  console.log('=== 开始完整诊断 ===')
  
  // 1. 检查环境
  const envStatus = checkCloudEnvironment()
  console.log('环境检查完成:', envStatus)
  
  // 2. 尝试重新初始化
  if (envStatus.checks.cloudAPI) {
    console.log('尝试重新初始化云开发...')
    reinitializeCloud()
    
    // 3. 测试云函数
    setTimeout(() => {
      console.log('测试云函数调用...')
      testCloudFunction().catch(error => {
        console.error('云函数测试失败:', error)
      })
    }, 1000)
  }
  
  return envStatus
}

// 导出调试工具
export default {
  checkCloudEnvironment,
  showCloudEnvironmentStatus,
  testCloudFunction,
  reinitializeCloud,
  runFullDiagnostic
}
