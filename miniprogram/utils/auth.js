/**
 * 用户认证相关工具函数
 */

/**
 * 检查用户是否已登录
 * @returns {boolean} 是否已登录
 */
export function isLoggedIn() {
  const loginStatus = uni.getStorageSync('isLogin');
  const token = uni.getStorageSync('token');
  return !!(loginStatus && token);
}

/**
 * 获取用户信息
 * @returns {object|null} 用户信息对象或null
 */
export function getUserInfo() {
  try {
    const userInfo = uni.getStorageSync('userInfo');
    return userInfo ? userInfo : null;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
}

/**
 * 清除登录状态
 */
export function logout() {
  try {
    uni.removeStorageSync('token');
    uni.removeStorageSync('userInfo');
    uni.removeStorageSync('phone');
    uni.removeStorageSync('isLogin');
    
    uni.showToast({
      title: '已退出登录',
      icon: 'none',
      duration: 1500,
    });
  } catch (error) {
    console.error('退出登录失败:', error);
  }
}

/**
 * 获取token
 * @returns {string|null} token或null
 */
export function getToken() {
  try {
    return uni.getStorageSync('token') || null;
  } catch (error) {
    console.error('获取token失败:', error);
    return null;
  }
}