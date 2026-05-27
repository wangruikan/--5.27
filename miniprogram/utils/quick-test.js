/**
 * 快速测试脚本
 * 用于测试接口功能是否正常工作
 */

import api from '../api/index.js'
import { setApiUrl } from '../config/index.js'

/**
 * 快速测试所有接口
 * @param {string} apiUrl - API基础地址
 */
export const quickTest = async (apiUrl = null) => {
  console.log('🚀 开始快速测试接口功能...')
  
  // 如果提供了API地址，则设置它
  if (apiUrl) {
    setApiUrl(apiUrl)
    console.log(`📡 设置API地址为: ${apiUrl}`)
  }
  
  const results = {
    success: [],
    failed: [],
    total: 0
  }
  
  // 测试项目列表
  const tests = [
    {
      name: '获取用户信息',
      fn: () => api.user.getUserInfo()
    },
    {
      name: '获取金币余额',
      fn: () => api.gold.getBalance()
    },
    {
      name: '获取游戏列表',
      fn: () => api.game.getGameList({ page: 1, limit: 5 })
    },
    {
      name: '获取排行榜',
      fn: () => api.rank.getRanking('points', 1, 10)
    },
    {
      name: '获取系统配置',
      fn: () => api.common.getSystemConfig()
    },
    {
      name: '获取公告列表',
      fn: () => api.common.getNoticeList({ page: 1, limit: 5 })
    }
  ]
  
  results.total = tests.length
  
  // 依次执行测试
  for (let i = 0; i < tests.length; i++) {
    const test = tests[i]
    console.log(`\n${i + 1}. 测试: ${test.name}`)
    
    try {
      const result = await test.fn()
      console.log(`✅ ${test.name} - 成功`)
      console.log('   返回数据:', result)
      results.success.push(test.name)
    } catch (error) {
      console.log(`❌ ${test.name} - 失败`)
      console.log('   错误信息:', error.message)
      results.failed.push({ name: test.name, error: error.message })
    }
  }
  
  // 输出测试结果
  console.log('\n📊 测试结果统计:')
  console.log(`总测试数: ${results.total}`)
  console.log(`成功: ${results.success.length}`)
  console.log(`失败: ${results.failed.length}`)
  console.log(`成功率: ${((results.success.length / results.total) * 100).toFixed(1)}%`)
  
  if (results.failed.length > 0) {
    console.log('\n❌ 失败的测试:')
    results.failed.forEach((item, index) => {
      console.log(`${index + 1}. ${item.name}: ${item.error}`)
    })
  }
  
  console.log('\n🎉 快速测试完成!')
  return results
}

/**
 * 测试单个接口
 * @param {string} moduleName - 模块名 (user, game, gold, rank, etc.)
 * @param {string} methodName - 方法名
 * @param {any} params - 参数
 */
export const testSingleApi = async (moduleName, methodName, params = {}) => {
  try {
    console.log(`🧪 测试接口: ${moduleName}.${methodName}`)
    console.log('参数:', params)
    
    const result = await api[moduleName][methodName](params)
    
    console.log('✅ 接口调用成功')
    console.log('返回结果:', result)
    return { success: true, data: result }
  } catch (error) {
    console.log('❌ 接口调用失败')
    console.log('错误信息:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * 检查网络连接
 */
export const checkNetwork = () => {
  return new Promise((resolve) => {
    uni.getNetworkType({
      success: (res) => {
        console.log('📶 网络状态:', res.networkType)
        resolve(res.networkType !== 'none')
      },
      fail: () => {
        console.log('❌ 无法获取网络状态')
        resolve(false)
      }
    })
  })
}

/**
 * 完整的环境检查和测试
 */
export const fullTest = async (apiUrl = null) => {
  console.log('🔍 开始完整测试...')
  
  // 1. 检查网络
  const hasNetwork = await checkNetwork()
  if (!hasNetwork) {
    console.log('❌ 网络连接不可用，请检查网络设置')
    return { success: false, reason: '网络不可用' }
  }
  
  // 2. 检查Token
  const token = uni.getStorageSync('token')
  if (!token) {
    console.log('⚠️ 未找到Token，某些接口可能会失败')
  } else {
    console.log('✅ Token存在:', token.substring(0, 20) + '...')
  }
  
  // 3. 执行接口测试
  const testResults = await quickTest(apiUrl)
  
  return {
    success: testResults.failed.length === 0,
    hasNetwork,
    hasToken: !!token,
    testResults
  }
}

// 导出默认测试函数
export default quickTest