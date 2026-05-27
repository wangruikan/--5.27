/**
 * API接口测试工具
 * 用于测试云开发接口调用
 */

import { userApi, gameApi, pointsApi, backpackApi, drinkApi, rechargeApi } from '../api/index.js'

/**
 * 测试用户登录
 */
export async function testLogin() {
  try {
    console.log('开始测试登录...');
    
    // 先获取微信登录code
    const loginResult = await new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      });
    });
    
    console.log('微信登录成功，code:', loginResult.code);
    
    // 调用登录接口
    const result = await userApi.login({ code: loginResult.code });
    console.log('登录接口调用成功:', result);
    
    return result;
  } catch (error) {
    console.error('登录测试失败:', error);
    throw error;
  }
}

/**
 * 测试获取用户信息
 */
export async function testGetUserInfo() {
  try {
    console.log('开始测试获取用户信息...');
    const result = await userApi.getUserInfo();
    console.log('获取用户信息成功:', result);
    return result;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    throw error;
  }
}

/**
 * 测试创建用户
 */
export async function testCreateUser() {
  try {
    console.log('开始测试创建用户...');
    const userData = {
      username: '测试用户' + Date.now(),
      avatarUrl: 'https://thirdwx.qlogo.cn/mmopen/vi_32/POgEwh4mIHO4nibH0KlMECNjjGxQUq24ZEaGT4poC6icRiccVGKSyXwibcPq4BWmiaIGuG1icwxaQX6grC9VemZoJ8rg/132',
      gender: 1,
      faction: '黑桃',
      address: '测试地址'
    };
    
    const result = await userApi.createUser(userData);
    console.log('创建用户成功:', result);
    return result;
  } catch (error) {
    console.error('创建用户失败:', error);
    throw error;
  }
}

/**
 * 测试获取活动列表
 */
export async function testGetActivityList() {
  try {
    console.log('开始测试获取活动列表...');
    const result = await gameApi.getActivityList();
    console.log('获取活动列表成功:', result);
    return result;
  } catch (error) {
    console.error('获取活动列表失败:', error);
    throw error;
  }
}

/**
 * 测试获取积分商城列表
 */
export async function testGetPointsShopList() {
  try {
    console.log('开始测试获取积分商城列表...');
    const result = await pointsApi.getShopList();
    console.log('获取积分商城列表成功:', result);
    return result;
  } catch (error) {
    console.error('获取积分商城列表失败:', error);
    throw error;
  }
}

/**
 * 测试获取用户背包
 */
export async function testGetUserBackpack() {
  try {
    console.log('开始测试获取用户背包...');
    const result = await backpackApi.getUserBackpack();
    console.log('获取用户背包成功:', result);
    return result;
  } catch (error) {
    console.error('获取用户背包失败:', error);
    throw error;
  }
}

/**
 * 测试获取饮品列表
 */
export async function testGetDrinksList() {
  try {
    console.log('开始测试获取饮品列表...');
    const result = await drinkApi.getDrinksList();
    console.log('获取饮品列表成功:', result);
    return result;
  } catch (error) {
    console.error('获取饮品列表失败:', error);
    throw error;
  }
}

/**
 * 测试获取充值规格列表
 */
export async function testGetRechargeSpecs() {
  try {
    console.log('开始测试获取充值规格列表...');
    const result = await rechargeApi.getRechargeSpecs();
    console.log('获取充值规格列表成功:', result);
    return result;
  } catch (error) {
    console.error('获取充值规格列表失败:', error);
    throw error;
  }
}

/**
 * 运行所有测试
 */
export async function runAllTests() {
  const tests = [
    { name: '用户登录', fn: testLogin },
    { name: '获取用户信息', fn: testGetUserInfo },
    { name: '获取活动列表', fn: testGetActivityList },
    { name: '获取积分商城列表', fn: testGetPointsShopList },
    { name: '获取用户背包', fn: testGetUserBackpack },
    { name: '获取饮品列表', fn: testGetDrinksList },
    { name: '获取充值规格列表', fn: testGetRechargeSpecs }
  ];
  
  const results = [];
  
  for (const test of tests) {
    try {
      console.log(`\n=== 开始测试: ${test.name} ===`);
      const result = await test.fn();
      results.push({
        name: test.name,
        success: true,
        result: result
      });
      console.log(`✅ ${test.name} 测试成功`);
    } catch (error) {
      results.push({
        name: test.name,
        success: false,
        error: error.message
      });
      console.log(`❌ ${test.name} 测试失败:`, error.message);
    }
  }
  
  console.log('\n=== 测试结果汇总 ===');
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} ${result.name}`);
  });
  
  return results;
}

// 默认导出
export default {
  testLogin,
  testGetUserInfo,
  testCreateUser,
  testGetActivityList,
  testGetPointsShopList,
  testGetUserBackpack,
  testGetDrinksList,
  testGetRechargeSpecs,
  runAllTests
}

