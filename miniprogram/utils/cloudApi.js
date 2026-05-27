/**
 * 微信云开发API调用工具
 * 基于云函数的接口调用封装
 */

import { API_CONFIG } from '../config/index.js'

/**
 * 显示loading
 */
function showLoading(text = '加载中...') {
  uni.showLoading({
    title: text,
    mask: true
  })
}

/**
 * 隐藏loading
 */
function hideLoading() {
  uni.hideLoading()
}

/**
 * 显示错误提示
 */
function showError(message) {
  uni.showToast({
    title: message,
    icon: 'none',
    duration: 2000
  })
}

/**
 * 检查云开发是否已初始化
 */
function checkCloudInit() {
  if (typeof wx === 'undefined') {
    throw new Error('当前环境不支持微信API')
  }
  
  if (!wx.cloud) {
    throw new Error('微信云开发未启用')
  }
  
  // 简单检查云开发是否已初始化
  // 注意：这里没有直接的API来检查，但我们可以通过尝试调用来判断
  return true
}

/**
 * 云函数调用封装
 * @param {Object} data - 请求参数
 * @param {Object} options - 可选配置
 * @returns {Promise}
 */
function callCloudFunction(data, options = {}) {
  return new Promise((resolve, reject) => {
    try {
      // 检查云开发环境
      checkCloudInit()
      
      // 显示loading
      if (options.showLoading !== false) {
        showLoading(options.loadingText)
      }
      
      console.log('调用云函数:', API_CONFIG.CLOUD_FUNCTION_NAME, '参数:', data)
      
      // 调用云函数
      wx.cloud.callFunction({
        name: API_CONFIG.CLOUD_FUNCTION_NAME,
        data: data,
        config: { env: API_CONFIG.CLOUD_ENV_ID },
        success: (res) => {
          try {
            console.log('云函数调用成功:', res)
            const result = res.result
            
            // 检查返回结果
            if (result.success === true) {
              resolve(result.data)
            } else {
              const errorMsg = result.errMsg || result.message || '请求失败'
              console.error('云函数业务失败:', errorMsg)
              if (options.showError !== false) {
                showError(errorMsg)
              }
              reject(new Error(errorMsg))
            }
          } catch (error) {
            console.error('云函数调用解析失败:', error)
            if (options.showError !== false) {
              showError('数据解析失败')
            }
            reject(error)
          }
        },
        fail: (error) => {
          console.error('云函数调用失败:', error)
          
          let errorMsg = '网络请求失败'
          
          // 处理特定错误
          if (error.errMsg) {
            if (error.errMsg.includes('isn\'t enabled')) {
              errorMsg = '云开发未初始化，请先调用 wx.cloud.init()'
            } else if (error.errMsg.includes('permission denied')) {
              errorMsg = '云函数调用权限不足'
            } else if (error.errMsg.includes('function not found')) {
              errorMsg = '云函数不存在'
            } else {
              errorMsg = error.errMsg
            }
          }
          
          if (options.showError !== false) {
            showError(errorMsg)
          }
          reject(new Error(errorMsg))
        },
        complete: () => {
          // 隐藏loading
          if (options.showLoading !== false) {
            hideLoading()
          }
        }
      })
    } catch (error) {
      // 隐藏loading
      if (options.showLoading !== false) {
        hideLoading()
      }
      
      console.error('云函数调用前检查失败:', error)
      if (options.showError !== false) {
        showError(error.message)
      }
      reject(error)
    }
  })
}

/**
 * 获取用户信息（登录）
 * @param {string} code - 微信登录code（可选）
 * @returns {Promise}
 */
export function getUserInfo(code = null) {
  return callCloudFunction({
    type: 'getUserInfo',
    code: code
  })
}

/**
 * 创建用户
 * @param {Object} userData - 用户数据
 * @returns {Promise}
 */
export function createUser(userData) {
  return callCloudFunction({
    type: 'createUser',
    ...userData
  })
}

/**
 * 获取活动列表
 * @returns {Promise}
 */
export function getActivityList() {
  return callCloudFunction({
    type: 'getActivityList'
  })
}

/**
 * 领取活动奖励
 * @param {Array} activityIds - 活动ID数组
 * @returns {Promise}
 */
export function claimActivityReward(activityIds) {
  return callCloudFunction({
    type: 'claimActivityReward',
    activityIds: activityIds
  })
}

/**
 * 获取积分商城列表
 * @returns {Promise}
 */
export function getPointsShopList() {
  return callCloudFunction({
    type: 'getPointsShopList'
  })
}

/**
 * 管理员：获取积分商城商品列表
 * @param {string} shopId - 店铺ID（可选，超级管理员用）
 * @returns {Promise}
 */
export function getPointsShopItemsForAdmin(shopId = null) {
  const data = { type: 'getPointsShopItemsForAdmin' }
  if (shopId) data.shopId = shopId
  return callCloudFunction(data)
}

/**
 * 管理员：添加积分商城商品
 * @param {object} params - 商品参数
 * @returns {Promise}
 */
export function addPointsShopItem(params) {
  return callCloudFunction({
    type: 'addPointsShopItem',
    ...params
  })
}

/**
 * 管理员：更新积分商城商品
 * @param {string} itemId - 商品ID
 * @param {object} params - 更新参数
 * @returns {Promise}
 */
export function updatePointsShopItem(itemId, params) {
  return callCloudFunction({
    type: 'updatePointsShopItem',
    itemId: itemId,
    ...params
  })
}

/**
 * 管理员：删除积分商城商品
 * @param {string} itemId - 商品ID
 * @param {string} shopId - 店铺ID（可选）
 * @returns {Promise}
 */
export function deletePointsShopItem(itemId, shopId = null) {
  const data = { type: 'deletePointsShopItem', itemId: itemId }
  if (shopId) data.shopId = shopId
  return callCloudFunction(data)
}

// ==================== 酒单/饮品管理 API ====================

/**
 * 管理员：获取饮品列表
 * @returns {Promise}
 */
export function getDrinksForAdmin() {
  return callCloudFunction({ type: 'getDrinksForAdmin' })
}

/**
 * 管理员：添加饮品
 * @param {Object} params - 饮品信息
 * @returns {Promise}
 */
export function addDrink(params) {
  return callCloudFunction({
    type: 'addDrink',
    ...params
  })
}

/**
 * 管理员：更新饮品
 * @param {string} drinkId - 饮品ID
 * @param {Object} params - 更新参数
 * @returns {Promise}
 */
export function updateDrink(drinkId, params) {
  return callCloudFunction({
    type: 'updateDrink',
    drinkId: drinkId,
    ...params
  })
}

/**
 * 管理员：删除饮品
 * @param {string} drinkId - 饮品ID
 * @returns {Promise}
 */
export function deleteDrink(drinkId) {
  return callCloudFunction({
    type: 'deleteDrink',
    drinkId: drinkId
  })
}

/**
 * 购买商城商品
 * @param {string} itemId - 商城商品ID
 * @param {number} quantity - 购买数量（默认1）
 * @returns {Promise}
 */
export function purchaseShopItem(itemId, quantity = 1) {
  return callCloudFunction({
    type: 'purchaseShopItem',
    itemId: itemId,
    quantity: quantity
  })
}

/**
 * 获取用户背包
 * @param {number} goodsType - 物品类型（可选）
 * @returns {Promise}
 */
export function getUserBackpack(goodsType = null) {
  const data = {
    type: 'getUserBackpack'
  }
  if (goodsType !== null) {
    data.goodsType = goodsType
  }
  return callCloudFunction(data)
}

/**
 * 使用背包物品
 * @param {string} backpackId - 背包物品ID
 * @param {number} quantity - 使用数量（默认1）
 * @returns {Promise}
 */
export function useBackpackItem(backpackId, quantity = 1) {
  return callCloudFunction({
    type: 'useBackpackItem',
    backpackId,
    quantity
  })
}

/**
 * 获取用户背包积分
 * @returns {Promise}
 */
export function getBackpackPoints() {
  return callCloudFunction({
    type: 'getBackpackPoints'
  })
}

/**
 * 获取饮品列表
 * @returns {Promise}
 */
export function getDrinksList() {
  return callCloudFunction({
    type: 'getDrinksList'
  })
}

/**
 * 购买饮品
 * @param {string} drinkId - 饮品ID
 * @param {string} paymentType - 支付方式: points=积分支付, coupon=饮品券支付
 * @returns {Promise}
 */
export function purchaseDrink(drinkId, paymentType) {
  return callCloudFunction({
    type: 'purchaseDrink',
    drinkId: drinkId,
    paymentType: paymentType
  }, {
    showLoading: false,  // 不显示自动loading，由调用方控制
    showError: false     // 不显示自动错误提示，由调用方控制
  })
}

/**
 * 购买门票
 * @param {boolean} usePoints - 支付方式：true=积分购买, false=微信支付
 * @param {number} value - 积分数或金额
 * @returns {Promise}
 */
export function purchaseTicket(usePoints, value) {
  return callCloudFunction({
    type: 'purchaseTicket',
    usePoints: usePoints,
    value: value
  })
}

/**
 * 门票预约
 * @param {string} date - 预约日期
 * @param {string} session - 场次：14:00 或 21:00
 * @returns {Promise}
 */
export function bookWithTicket(date, session) {
  return callCloudFunction({
    type: 'bookWithTicket',
    bookingTime: date,
    session: session
  })
}
/**
 * 用户预约记录
 * @returns {Promise}
 */
export function getUserBookings() {
  return callCloudFunction({
    type: 'getUserBookings',
  })
}

/**
 * 取消预约
 * @param {string} bookingId - 预约ID
 * @returns {Promise}
 */
export function cancelBooking(bookingId) {
  return callCloudFunction({
    type: 'cancelBooking',
    bookingId
  })
}

/**
 * 修改预约
 * @param {string} bookingId - 预约ID
 * @param {string} newTime - 新预约时间
 * @param {string} newSession - 新预约时段
 * @returns {Promise}
 */
export function updateBooking(bookingId, newTime, newSession) {
  return callCloudFunction({
    type: 'updateBooking',
    bookingId,
    newTime,
    newSession
  })
}

/**
 * 批量删除预约（管理员功能）
 * @param {Array<string>} bookingIds - 预约ID列表
 * @returns {Promise}
 */
export function batchDeleteBookings(bookingIds) {
  return callCloudFunction({
    type: 'batchDeleteBookings',
    bookingIds
  })
}

/**
 * 积分存放申请
 * @param {number} points - 积分数
 * @param {number} kills - 猎杀数（可选）
 * @returns {Promise}
 */
export function depositPoints(points, kills = null) {
  const data = {
    type: 'depositPoints',
    points: points
  }
  if (kills !== null) {
    data.kills = kills
  }
  return callCloudFunction(data)
}

/**
 * 积分取出
 * @param {number} points - 取出积分数
 * @returns {Promise}
 */
export function withdrawPoints(points) {
  return callCloudFunction({
    type: 'withdrawPoints',
    points: points
  })
}

/**
 * 获取审核记录列表
 * @returns {Promise}
 */
export function getDepositRecords() {
  return callCloudFunction({
    type: 'getDepositRecords'
  })
}

/**
 * 审核积分申请
 * @param {string} depositId - 申请ID
 * @param {string} action - 操作：approve=通过, reject=拒绝
 * @param {number} approvedPoints - 审核后的积分数（可选）
 * @param {number} approvedKills - 审核后的猎杀数（可选）
 * @param {number} playTime - 添加的游戏时长（可选）
 * @returns {Promise}
 */
export function reviewDeposit(depositId, action, approvedPoints = null, approvedKills = null, playTime = null) {
  const data = {
    type: 'reviewDeposit',
    depositId: depositId,
    action: action
  }
  if (approvedPoints !== null) data.approvedPoints = approvedPoints
  if (approvedKills !== null) data.approvedKills = approvedKills
  if (playTime !== null) data.playTime = playTime
  return callCloudFunction(data)
}

/**
 * 检查审核员权限
 * @returns {Promise}
 */
export function checkIsReviewer() {
  return callCloudFunction({
    type: 'checkIsReviewer'
  })
}

/**
 * 获取充值规格列表
 * @param {string} filterType - 筛选类型：recharge=充值类型, ticket=门票类型（可选）
 * @returns {Promise}
 */
export function getRechargeSpecs(filterType = null) {
  const data = {
    type: 'getRechargeSpecs'
  }
  if (filterType) {
    data.filterType = filterType
  }
  return callCloudFunction(data)
}

/**
 * 创建充值订单
 * @param {number} amount - 充值金额（元）
 * @param {number} points - 充值积分
 * @returns {Promise}
 */
export function createRechargeOrder(amount, points) {
  return callCloudFunction({
    type: 'createRechargeOrder',
    amount: amount,
    points: points
  })
}

/**
 * 查询充值订单状态
 * @param {string} orderNo - 订单号
 * @returns {Promise}
 */
export function queryRechargeOrder(orderNo) {
  return callCloudFunction({
    type: 'queryRechargeOrder',
    orderNo: orderNo
  })
}

/**
 * 获取充值记录
 * @returns {Promise}
 */
export function getRechargeRecords() {
  return callCloudFunction({
    type: 'getRechargeRecords'
  })
}

/**
 * 插入测试数据
 * @returns {Promise}
 */
export function insertTestData() {
  return callCloudFunction({
    type: 'insertTestData'
  })
}

/**
 * 清空数据库
 * @returns {Promise}
 */
export function clearGamesDatabase() {
  return callCloudFunction({
    type: 'clearGamesDatabase'
  })
}

/**
 * 检查过期券
 * @returns {Promise}
 */
export function checkExpiredCoupons() {
  return callCloudFunction({
    type: 'checkExpiredCoupons'
  })
}
/**
 * 排行榜
 * @returns {Promise}
 */
export function getLeaderboard(params) {
  return callCloudFunction({
    type: "getLeaderboard",
    ...params
  })
}
/**
 * 签到
 * @returns {Promise}
 */
export function userSignIn() {
  return callCloudFunction({
    type: "userSignIn"
  })
}

/**
 * 获取物品列表（用于活动管理）
 * @returns {Promise}
 */
export function getGoodsList() {
  return callCloudFunction({
    type: "getGoodsList"
  })
}

/**
 * 获取用户列表（用于活动管理）
 * @param {String} shopId - 店铺ID（可选）
 * @returns {Promise}
 */
export function getUserList(shopId = null) {
  return callCloudFunction({
    type: "getUserList",
    shopId
  })
}

// 导出常用的云函数调用方法
export default {
  callCloudFunction,
  getUserInfo,
  createUser,
  getActivityList,
  claimActivityReward,
  getPointsShopList,
  getPointsShopItemsForAdmin,
  addPointsShopItem,
  updatePointsShopItem,
  deletePointsShopItem,
  purchaseShopItem,
  getUserBackpack,
  useBackpackItem,
  getBackpackPoints,
  getDrinksList,
  purchaseDrink,
  purchaseTicket,
  bookWithTicket,
  depositPoints,
  withdrawPoints,
  getDepositRecords,
  reviewDeposit,
  checkIsReviewer,
  getRechargeSpecs,
  createRechargeOrder,
  queryRechargeOrder,
  getRechargeRecords,
  insertTestData,
  clearGamesDatabase,
  checkExpiredCoupons,
  getLeaderboard,
  userSignIn,
  getUserBookings,
  cancelBooking,
  updateBooking,
  batchDeleteBookings,
  // 饮品管理
  getDrinksForAdmin,
  addDrink,
  updateDrink,
  deleteDrink,
  // 活动管理
  getGoodsList,
  getUserList,
  // 预约管理
  getAdminBookings,
  // 每日活动管理
  addDailyActivity,
  deleteClaimedActivities
}

/**
 * 管理员获取所有预约记录（按日期和时段分组）
 * @returns {Promise}
 */
export function getAdminBookings() {
  return callCloudFunction({
    type: "getAdminBookings"
  })
}

/**
 * 创建每日活动（管理员）
 * @param {Object} params - 活动参数
 * @param {String} params.title - 活动标题
 * @param {String} params.content - 活动内容
 * @param {String} params.goodsList - 物品ID列表，逗号分隔
 * @param {String} params.goodsSizeList - 物品数量列表，逗号分隔
 * @param {Array} params.targetUsers - 目标用户ID数组
 * @param {Number} params.shopId - 店铺ID
 * @returns {Promise}
 */
export function addDailyActivity(params) {
  return callCloudFunction({
    type: "addDailyActivity",
    ...params
  })
}

/**
 * 删除已领取的活动
 * @returns {Promise}
 */
export function deleteClaimedActivities() {
  return callCloudFunction({
    type: "deleteClaimedActivities"
  })
}
