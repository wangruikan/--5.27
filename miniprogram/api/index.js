/**
 * API服务层
 * 统一管理所有接口调用
 */

import request from '../utils/request.js'
import cloudApi from '../utils/cloudApi.js'

/**
 * 用户相关API
 */
export const userApi = {
  // 用户登录 - 使用云开发
  login() {
    // 调用云开发getUserInfo接口
    return cloudApi.getUserInfo(
      
    )
  },
  
  // 用户注册 - 使用云开发
  register(data) {
    return cloudApi.createUser(data)
  },
  
  // 获取用户信息 - 使用云开发
  getUserInfo(code = null) {
    return cloudApi.getUserInfo(code)
  },
  
  // 创建用户 - 使用云开发
  createUser(userData) {
    return cloudApi.createUser(userData)
  },
  
  // 更新用户信息（保留原有HTTP请求方式）
  updateUserInfo(data) {
    return request.put('/user/info', data)
  },
  
  // 修改密码（保留原有HTTP请求方式）
  changePassword(data) {
    return request.post('/user/change-password', data)
  },
  
  // 上传头像（保留原有HTTP请求方式）
  uploadAvatar(filePath) {
    return request.upload('/user/avatar', filePath, {
      name: 'avatar'
    })
  },
  // 用户签到
  userSignIn(data) {
    return cloudApi.userSignIn(data)
  },
}

/**
 * 游戏相关API
 */
export const gameApi = {
  // 获取活动列表 - 使用云开发
  getActivityList() {
    return cloudApi.getActivityList()
  },
  
  // 领取活动奖励 - 使用云开发
  claimActivityReward(activityIds) {
    return cloudApi.claimActivityReward(activityIds)
  },
  
  // 删除已领取的活动 - 使用云开发
  deleteClaimedActivities() {
    return cloudApi.deleteClaimedActivities()
  },
  
  // 获取游戏列表（保留原有HTTP请求方式）
  getGameList(params = {}) {
    return request.get('/game/list', params)
  },
  
  // 获取游戏详情（保留原有HTTP请求方式）
  getGameDetail(gameId) {
    return request.get(`/game/${gameId}`)
  },
  
  // 开始游戏（保留原有HTTP请求方式）
  startGame(data) {
    return request.post('/game/start', data)
  },
  
  // 结束游戏（保留原有HTTP请求方式）
  endGame(data) {
    return request.post('/game/end', data)
  }
}

/**
 * 积分相关API
 */
export const pointsApi = {
  // 获取积分商城列表 - 使用云开发
  getShopList() {
    return cloudApi.getPointsShopList()
  },
  
  // 购买商城商品 - 使用云开发
  purchaseShopItem(goodsId) {
    return cloudApi.purchaseShopItem(goodsId)
  },
  
  // 积分存放申请 - 使用云开发
  depositPoints(points, kills = null) {
    return cloudApi.depositPoints(points, kills)
  },
  
  // 积分取出 - 使用云开发
  withdrawPoints(points) {
    return cloudApi.withdrawPoints(points)
  },
  
  // 获取审核记录 - 使用云开发
  getDepositRecords() {
    return cloudApi.getDepositRecords()
  },
  
  // 审核积分申请 - 使用云开发
  reviewDeposit(depositId, action, approvedPoints = null, approvedKills = null, playTime = null) {
    return cloudApi.reviewDeposit(depositId, action, approvedPoints, approvedKills, playTime)
  },
  
  // 检查审核员权限 - 使用云开发
  checkIsReviewer() {
    return cloudApi.checkIsReviewer()
  }
}

/**
 * 背包相关API
 */
export const backpackApi = {
  // 获取背包物品 - 使用云开发
  getItems(goodsType = null) {
    return cloudApi.getUserBackpack(goodsType)
  },
  
  // 获取用户背包 - 使用云开发
  getUserBackpack(goodsType = null) {
    return cloudApi.getUserBackpack(goodsType)
  },
  // 获取用户背包积分 - 使用云开发
  getBackpackPoints(goodsType = null) {
    return cloudApi.getBackpackPoints(goodsType)
  },
  
  // 使用物品 - 使用云开发
  useItem(backpackId, quantity = 1) {
    return cloudApi.useBackpackItem(backpackId, quantity)
  },
  
  // 购买物品（保留原有HTTP请求方式）
  buyItem(data) {
    return request.post('/backpack/buy', data)
  }
}

/**
 * 排行榜相关API
 */
export const rankApi = {
  // 获取排行榜
  getRanking(type = 'points', page = 1, limit = 50) {
    return request.get('/rank/list', { type, page, limit })
  },

  // 获取排行榜
  getLeaderboard(data) {
    return cloudApi.getLeaderboard(data)
  },
  
  // 获取我的排名
  getMyRank(type = 'points') {
    return request.get('/rank/my', { type })
  }
}

/**
 * 预约相关API
 */
export const bookingApi = {
  // 门票预约 - 使用云开发
  bookWithTicket(date, session) {
    return cloudApi.bookWithTicket(date, session)
  },
  
  // 购买门票 - 使用云开发
  purchaseTicket(usePoints, value) {
    return cloudApi.purchaseTicket(usePoints, value)
  },
  
  // 获取可预约时间（保留原有HTTP请求方式）
  getAvailableSlots(date) {
    return request.get('/booking/slots', { date })
  },
  
  // 创建预约 - 使用云开发
  createBooking(data) {
    return cloudApi.createBooking(data)
  },
  
  // 获取我的预约 - 使用云开发
  getUserBookings() {
    return cloudApi.getUserBookings()
  },
  
  // 取消预约 - 使用云开发
  cancelBooking(bookingId) {
    return cloudApi.cancelBooking(bookingId)
  },
  
  // 修改预约 - 使用云开发
  updateBooking(bookingId, newTime, newSession) {
    return cloudApi.updateBooking(bookingId, newTime, newSession)
  }
}

/**
 * 饮品相关API
 */
export const drinkApi = {
  // 获取饮品列表 - 使用云开发
  getDrinksList() {
    return cloudApi.getDrinksList()
  },
  
  // 购买饮品 - 使用云开发
  purchaseDrink(drinkId, paymentType) {
    return cloudApi.purchaseDrink(drinkId, paymentType)
  }
}

/**
 * 充值相关API
 */
export const rechargeApi = {
  // 获取充值规格列表 - 使用云开发
  getRechargeSpecs(filterType = null) {
    return cloudApi.getRechargeSpecs(filterType)
  },
  
  // 创建充值订单 - 使用云开发
  createRechargeOrder(amount, points) {
    return cloudApi.createRechargeOrder(amount, points)
  },
  
  // 查询充值订单状态 - 使用云开发
  queryRechargeOrder(orderNo) {
    return cloudApi.queryRechargeOrder(orderNo)
  },
  
  // 获取充值记录 - 使用云开发
  getRechargeRecords() {
    return cloudApi.getRechargeRecords()
  }
}

/**
 * 通用API工具方法
 */
export const commonApi = {
  // 插入测试数据 - 使用云开发
  insertTestData() {
    return cloudApi.insertTestData()
  },
  
  // 清空数据库 - 使用云开发
  clearGamesDatabase() {
    return cloudApi.clearGamesDatabase()
  },
  
  // 检查过期券 - 使用云开发
  checkExpiredCoupons() {
    return cloudApi.checkExpiredCoupons()
  },
  
  // 获取系统配置（保留原有HTTP请求方式）
  getSystemConfig() {
    return request.get('/system/config')
  },
  
  // 获取公告列表（保留原有HTTP请求方式）
  getNoticeList(params = {}) {
    return request.get('/notice/list', params)
  },
  
  // 意见反馈（保留原有HTTP请求方式）
  feedback(data) {
    return request.post('/feedback', data)
  },
  
  // 检查更新（保留原有HTTP请求方式）
  checkUpdate() {
    return request.get('/system/check-update')
  }
}

/**
 * 商城管理API（管理员用）
 */
export const shopAdminApi = {
  // 获取商城商品列表（管理用）
  getShopList(shopId = null) {
    return cloudApi.getPointsShopItemsForAdmin(shopId)
  },
  
  // 添加商品
  addItem(params) {
    return cloudApi.addPointsShopItem(params)
  },
  
  // 更新商品
  updateItem(itemId, params) {
    return cloudApi.updatePointsShopItem(itemId, params)
  },
  
  // 删除商品
  deleteItem(itemId, shopId = null) {
    return cloudApi.deletePointsShopItem(itemId, shopId)
  }
}

/**
 * 酒单管理API（管理员用）
 */
export const menuAdminApi = {
  // 获取酒单列表
  getList() {
    return cloudApi.getDrinksForAdmin()
  },
  
  // 添加酒品
  addItem(params) {
    return cloudApi.addDrink(params)
  },
  
  // 更新酒品
  updateItem(drinkId, params) {
    return cloudApi.updateDrink(drinkId, params)
  },
  
  // 删除酒品
  deleteItem(drinkId) {
    return cloudApi.deleteDrink(drinkId)
  }
}

// 默认导出所有API
export default {
  user: userApi,
  game: gameApi,
  points: pointsApi,
  backpack: backpackApi,
  rank: rankApi,
  booking: bookingApi,
  drink: drinkApi,
  recharge: rechargeApi,
  common: commonApi,
  cloud: cloudApi,
  shopAdmin: shopAdminApi,
  menuAdmin: menuAdminApi
}