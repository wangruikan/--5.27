/**
 * 登录接口使用示例
 * 演示如何使用新的云开发登录接口
 */

import { userApi } from '../api/index.js'

/**
 * 示例1: 基本登录流程
 */
export async function basicLoginExample() {
  try {
    // 1. 首先获取微信登录code
    const loginResult = await new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      });
    });
    
    console.log('微信登录code:', loginResult.code);
    
    // 2. 调用云开发登录接口
    const userData = await userApi.login({ code: loginResult.code });
    
    if (userData && userData.user) {
      console.log('登录成功，用户信息:', userData.user);
      console.log('角色信息:', userData.character);
      
      // 3. 保存用户信息到本地存储
      uni.setStorageSync("userInfo", userData.user);
      uni.setStorageSync("character", userData.character);
      uni.setStorageSync("isLogin", true);
      
      return userData;
    } else {
      throw new Error('用户不存在或登录失败');
    }
  } catch (error) {
    console.error('登录失败:', error);
    throw error;
  }
}

/**
 * 示例2: 带手机号授权的登录流程
 */
export async function loginWithPhoneExample() {
  return new Promise((resolve, reject) => {
    // 1. 先获取手机号授权
    // 注意：这通常在页面的button组件中使用 open-type="getPhoneNumber"
    wx.login({
      success: async (loginRes) => {
        try {
          // 假设已经通过getPhoneNumber获取到了phoneCode
          // const phoneCode = e.detail.code; // 来自getPhoneNumber事件
          
          const userData = await userApi.login({ 
            code: loginRes.code,
            // phoneCode: phoneCode  // 如果有手机号授权
          });
          
          if (userData && userData.user) {
            // 保存用户信息
            uni.setStorageSync("userInfo", userData.user);
            uni.setStorageSync("character", userData.character);
            uni.setStorageSync("isLogin", true);
            
            resolve(userData);
          } else {
            reject(new Error('用户不存在'));
          }
        } catch (error) {
          reject(error);
        }
      },
      fail: reject
    });
  });
}

/**
 * 示例3: 创建新用户
 */
export async function createUserExample() {
  try {
    const userData = {
      username: '新用户' + Date.now(),
      avatarUrl: 'https://example.com/avatar.jpg',
      gender: 1, // 1=男，2=女，0=未知
      faction: '黑桃', // 阵营：黑桃、红桃、梅花、方块
      address: '北京市朝阳区'
    };
    
    const result = await userApi.createUser(userData);
    console.log('用户创建成功:', result);
    
    return result;
  } catch (error) {
    console.error('创建用户失败:', error);
    throw error;
  }
}

/**
 * 示例4: 完整的登录流程（推荐使用）
 */
export async function completeLoginFlow() {
  try {
    uni.showLoading({ title: '登录中...', mask: true });
    
    // 1. 获取微信登录凭证
    const loginResult = await new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: (error) => {
          console.error('wx.login失败:', error);
          reject(new Error('获取登录凭证失败'));
        }
      });
    });
    
    // 2. 调用登录接口
    const userData = await userApi.login({ code: loginResult.code });
    
    if (userData && userData.user) {
      // 登录成功
      uni.setStorageSync("userInfo", userData.user);
      uni.setStorageSync("character", userData.character);
      uni.setStorageSync("isLogin", true);
      
      uni.hideLoading();
      uni.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });
      
      return userData;
    } else {
      // 用户不存在，提示注册
      uni.hideLoading();
      
      const modalResult = await new Promise((resolve) => {
        uni.showModal({
          title: '提示',
          content: '用户不存在，是否前往创建用户信息？',
          success: resolve,
          fail: () => resolve({ confirm: false })
        });
      });
      
      if (modalResult.confirm) {
        // 跳转到注册页面
        uni.navigateTo({
          url: '/pages/register/register?code=' + loginResult.code
        });
      }
      
      throw new Error('用户不存在');
    }
  } catch (error) {
    uni.hideLoading();
    
    const errorMsg = error.message || '登录失败';
    uni.showToast({
      title: errorMsg,
      icon: 'none',
      duration: 2000
    });
    
    throw error;
  }
}

/**
 * 示例5: 检查登录状态
 */
export function checkLoginStatus() {
  const isLogin = uni.getStorageSync('isLogin');
  const userInfo = uni.getStorageSync('userInfo');
  
  if (isLogin && userInfo) {
    console.log('用户已登录:', userInfo);
    return true;
  } else {
    console.log('用户未登录');
    return false;
  }
}

/**
 * 示例6: 退出登录
 */
export function logout() {
  try {
    // 清除本地存储
    uni.removeStorageSync('userInfo');
    uni.removeStorageSync('character');
    uni.removeStorageSync('isLogin');
    uni.removeStorageSync('phone');
    
    uni.showToast({
      title: '已退出登录',
      icon: 'none',
      duration: 1500
    });
    
    // 跳转到登录页面
    uni.reLaunch({
      url: '/pages/index/index'
    });
  } catch (error) {
    console.error('退出登录失败:', error);
  }
}

// 导出所有示例方法
export default {
  basicLoginExample,
  loginWithPhoneExample,
  createUserExample,
  completeLoginFlow,
  checkLoginStatus,
  logout
}

