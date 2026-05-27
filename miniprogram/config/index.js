/**
 * 应用配置文件
 * 统一管理API地址、环境配置等
 */

// 环境判断
const isDevelopment = process.env.NODE_ENV === 'development'
const isProduction = process.env.NODE_ENV === 'production'

// API配置
export const API_CONFIG = {
  // 微信云开发环境ID
  CLOUD_ENV_ID: 'cloud1-7g99gvjq5b86fa16',
  
  // 云函数名称
  CLOUD_FUNCTION_NAME: 'quickstartFunctions',
  
  // 开发环境API地址
  DEV_BASE_URL: 'http://localhost:3000/api',
  
  // 生产环境API地址
  PROD_BASE_URL: 'https://your-production-api.com/api',
  
  // 当前使用的API地址（保留原有功能以备后用）
  BASE_URL: isDevelopment 
    ? 'http://localhost:3000/api' 
    : 'https://your-production-api.com/api',
  
  // 请求超时时间
  TIMEOUT: 10000,
  
  // 是否显示loading
  SHOW_LOADING: true,
  
  // 是否显示错误提示
  SHOW_ERROR_TOAST: true,
  
  // loading文字
  LOADING_TEXT: '加载中...'
}

// 应用配置
export const APP_CONFIG = {
  // 应用名称
  APP_NAME: 'Muna游戏',
  
  // 版本号
  VERSION: '1.0.0',
  
  // 登录页面路径
  LOGIN_PAGE: '/pages/login/login',
  
  // 首页路径
  HOME_PAGE: '/pages/index/index',
  
  // 是否开启调试模式
  DEBUG_MODE: isDevelopment,
  
  // token在本地存储的key
  TOKEN_KEY: 'access_token',
  
  // 用户信息在本地存储的key
  USER_INFO_KEY: 'user_info'
}

// 页面配置
export const PAGE_CONFIG = {
  // 每页显示数量
  PAGE_SIZE: 20,
  
  // 游戏列表每页数量
  GAME_LIST_SIZE: 10,
  
  // 排行榜显示数量
  RANK_LIST_SIZE: 50,
  
  // 最大上传文件大小 (MB)
  MAX_UPLOAD_SIZE: 10
}

// 云端图片基础路径
const CLOUD_IMAGE_BASE = 'cloud://cloud1-7g99gvjq5b86fa16.636c-cloud1-7g99gvjq5b86fa16-1318574281/icon/static'

// 云端图片配置
export const CLOUD_IMAGES = {
  // 基础路径
  BASE: CLOUD_IMAGE_BASE,
  
  // 通用图片
  BACKGROUND: `${CLOUD_IMAGE_BASE}/background.png`,
  ACTIVITY_CENTER: `${CLOUD_IMAGE_BASE}/activity_center.png`,
  BOOKING: `${CLOUD_IMAGE_BASE}/booking.png`,
  CHARACTER_BOX: `${CLOUD_IMAGE_BASE}/character_box.png`,
  CLOSE: `${CLOUD_IMAGE_BASE}/close.png`,
  GOLD: `${CLOUD_IMAGE_BASE}/gold.png`,
  KNAPSACK: `${CLOUD_IMAGE_BASE}/knapsack.png`,
  PERSONAL_DETAILS: `${CLOUD_IMAGE_BASE}/personal_details.png`,
  POINTS_MALL: `${CLOUD_IMAGE_BASE}/points_mall.png`,
  RECHARGE: `${CLOUD_IMAGE_BASE}/recharge.png`,
  SCROLL_BG: `${CLOUD_IMAGE_BASE}/scroll-bg.png`,
  WINE: `${CLOUD_IMAGE_BASE}/wine.png`,
  
  // 角色图片
  CHARACTER: {
    CLUB_KING: `${CLOUD_IMAGE_BASE}/character/club_king.png`,
    CLUB_QUEEN: `${CLOUD_IMAGE_BASE}/character/club_queen.png`,
    DIAMOND_KING: `${CLOUD_IMAGE_BASE}/character/diamond_king.png`,
    DIAMOND_QUEEN: `${CLOUD_IMAGE_BASE}/character/diamond_queen.png`,
    HEART_KING: `${CLOUD_IMAGE_BASE}/character/heart_king.png`,
    HEART_QUEEN: `${CLOUD_IMAGE_BASE}/character/heart_queen.png`,
    SPADE_KING: `${CLOUD_IMAGE_BASE}/character/spade_king.png`,
    SPADE_QUEEN: `${CLOUD_IMAGE_BASE}/character/spade_queen.png`
  },
  
  // 性别图标
  SEX: {
    MALE_GRAY: `${CLOUD_IMAGE_BASE}/sex/male_gray.png`,
    MALE_WHITE: `${CLOUD_IMAGE_BASE}/sex/male_white.png`,
    FEMALE_GRAY: `${CLOUD_IMAGE_BASE}/sex/female_gray.png`,
    FEMALE_WHITE: `${CLOUD_IMAGE_BASE}/sex/female_white.png`
  },
  
  // 阵营图标
  POKER: {
    SPADE: `${CLOUD_IMAGE_BASE}/poker/spade.png`,
    HEART: `${CLOUD_IMAGE_BASE}/poker/heart.png`,
    CLUB: `${CLOUD_IMAGE_BASE}/poker/club.png`,
    DIAMOND: `${CLOUD_IMAGE_BASE}/poker/diamond.png`
  }
}

// 游戏配置
export const GAME_CONFIG = {
  // 默认角色映射（使用云端图片）
  CHARACTER_MAP: {
    1: CLOUD_IMAGES.CHARACTER.CLUB_KING,
    2: CLOUD_IMAGES.CHARACTER.CLUB_QUEEN, 
    3: CLOUD_IMAGES.CHARACTER.DIAMOND_KING,
    4: CLOUD_IMAGES.CHARACTER.DIAMOND_QUEEN,
    5: CLOUD_IMAGES.CHARACTER.HEART_KING,
    6: CLOUD_IMAGES.CHARACTER.HEART_QUEEN,
    7: CLOUD_IMAGES.CHARACTER.SPADE_KING,
    8: CLOUD_IMAGES.CHARACTER.SPADE_QUEEN
  },
  
  // 默认角色（使用云端图片）
  DEFAULT_CHARACTER: CLOUD_IMAGES.CHARACTER.DIAMOND_KING,
  
  // 默认用户名
  DEFAULT_USERNAME: "游客用户"
}

// 导出所有配置
export default {
  API_CONFIG,
  APP_CONFIG,
  PAGE_CONFIG,
  GAME_CONFIG,
  CLOUD_IMAGES
}

// 获取当前API地址
export const getCurrentApiUrl = () => {
  return API_CONFIG.BASE_URL
}

// 设置API地址
export const setApiUrl = (url) => {
  API_CONFIG.BASE_URL = url
}

// 获取完整的API地址
export const getFullApiUrl = (path = '') => {
  return `${API_CONFIG.BASE_URL}${path}`
}