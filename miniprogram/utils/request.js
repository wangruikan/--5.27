/**
 * API请求封装工具类
 * 支持uni-app的网络请求，包含拦截器、错误处理、loading等功能
 */

import { API_CONFIG, APP_CONFIG } from '../config/index.js'

// API配置
const config = {
  baseURL: API_CONFIG.BASE_URL, // 从配置文件读取API地址
  timeout: API_CONFIG.TIMEOUT, // 请求超时时间（毫秒）
  showLoading: API_CONFIG.SHOW_LOADING, // 是否显示loading
  loadingText: API_CONFIG.LOADING_TEXT, // loading文字
  showErrorToast: API_CONFIG.SHOW_ERROR_TOAST // 是否显示错误提示
}

/**
 * 显示loading
 */
function showLoading(text = config.loadingText) {
  if (config.showLoading) {
    uni.showLoading({
      title: text,
      mask: true
    })
  }
}

/**
 * 隐藏loading
 */
function hideLoading() {
  if (config.showLoading) {
    uni.hideLoading()
  }
}

/**
 * 显示错误提示
 */
function showError(message) {
  if (config.showErrorToast) {
    uni.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  }
}

/**
 * 获取完整的URL
 */
function getFullUrl(url) {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return config.baseURL + url
}

/**
 * 请求拦截器 - 处理请求前的逻辑
 */
function requestInterceptor(options) {
  // 添加token
  const token = uni.getStorageSync('token')
  if (token) {
    options.header = options.header || {}
    options.header.Authorization = `Bearer ${token}`
  }
  
  // 添加公共请求头
  options.header = {
    'Content-Type': 'application/json',
    ...options.header
  }
  
  return options
}

/**
 * 响应拦截器 - 处理响应数据
 */
function responseInterceptor(response, reject) {
  const { data, statusCode } = response
  
  // HTTP状态码处理
  if (statusCode >= 200 && statusCode < 300) {
    // 业务状态码处理
    if (data.code === 200 || data.success === true) {
      return data.data || data
    } else if (data.code === 401) {
      // token过期，跳转登录
      uni.removeStorageSync('token')
      uni.showModal({
        title: '提示',
        content: '登录已过期，请重新登录',
        showCancel: false,
        success: () => {
          uni.reLaunch({
            url: APP_CONFIG.LOGIN_PAGE
          })
        }
      })
      return reject(new Error('登录已过期'))
    } else {
      const errorMsg = data.message || data.msg || '请求失败'
      showError(errorMsg)
      return reject(new Error(errorMsg))
    }
  } else {
    let errorMsg = '网络请求失败'
    switch (statusCode) {
      case 400:
        errorMsg = '请求参数错误'
        break
      case 401:
        errorMsg = '未授权访问'
        break
      case 403:
        errorMsg = '禁止访问'
        break
      case 404:
        errorMsg = '请求地址不存在'
        break
      case 500:
        errorMsg = '服务器内部错误'
        break
      case 502:
        errorMsg = '网关错误'
        break
      case 503:
        errorMsg = '服务不可用'
        break
    }
    showError(errorMsg)
    return reject(new Error(errorMsg))
  }
}

/**
 * 核心请求方法
 */
function request(options) {
  return new Promise((resolve, reject) => {
    // 显示loading
    showLoading(options.loadingText)
    
    // 请求拦截器处理
    options = requestInterceptor(options)
    
    // 设置完整URL
    options.url = getFullUrl(options.url)
    
    // 设置超时时间
    options.timeout = options.timeout || config.timeout
    
    // 发起请求
    uni.request({
      ...options,
      success: (response) => {
        try {
          const result = responseInterceptor(response, reject)
          resolve(result)
        } catch (error) {
          reject(error)
        }
      },
      fail: (error) => {
        console.error('请求失败:', error)
        const errorMsg = error.errMsg || '网络连接失败'
        showError(errorMsg)
        reject(new Error(errorMsg))
      },
      complete: () => {
        // 隐藏loading
        hideLoading()
      }
    })
  })
}

/**
 * GET请求
 */
function get(url, params = {}, options = {}) {
  return request({
    url,
    method: 'GET',
    data: params,
    ...options
  })
}

/**
 * POST请求
 */
function post(url, data = {}, options = {}) {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  })
}

/**
 * PUT请求
 */
function put(url, data = {}, options = {}) {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  })
}

/**
 * DELETE请求
 */
function del(url, params = {}, options = {}) {
  return request({
    url,
    method: 'DELETE',
    data: params,
    ...options
  })
}

/**
 * 文件上传
 */
function upload(url, filePath, options = {}) {
  return new Promise((resolve, reject) => {
    showLoading('上传中...')
    
    // 获取token
    const token = uni.getStorageSync('token')
    const header = {
      ...options.header
    }
    if (token) {
      header.Authorization = `Bearer ${token}`
    }
    
    uni.uploadFile({
      url: getFullUrl(url),
      filePath,
      name: options.name || 'file',
      formData: options.formData || {},
      header,
      success: (response) => {
        try {
          const data = JSON.parse(response.data)
          if (data.code === 200 || data.success === true) {
            resolve(data.data || data)
          } else {
            const errorMsg = data.message || data.msg || '上传失败'
            showError(errorMsg)
            reject(new Error(errorMsg))
          }
        } catch (error) {
          showError('上传失败')
          reject(new Error('上传失败'))
        }
      },
      fail: (error) => {
        console.error('上传失败:', error)
        showError('上传失败')
        reject(new Error('上传失败'))
      },
      complete: () => {
        hideLoading()
      }
    })
  })
}

/**
 * 设置全局配置
 */
function setConfig(newConfig) {
  Object.assign(config, newConfig)
}

/**
 * 获取当前配置
 */
function getConfig() {
  return { ...config }
}

// 导出API
export default {
  request,
  get,
  post,
  put,
  delete: del,
  upload,
  setConfig,
  getConfig
}

// 也可以单独导出各个方法
export {
  request,
  get,
  post,
  put,
  del as delete,
  upload,
  setConfig,
  getConfig
}