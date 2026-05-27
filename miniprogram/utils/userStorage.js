/**
 * 用户信息存储管理工具
 */

import { CLOUD_IMAGES } from '../config/index.js';

const USER_INFO_KEY = 'userInfo';

/**
 * 保存用户信息
 * @param {Object} userInfo - 用户信息对象
 * @param {string} userInfo.avatar - 头像地址
 * @param {string} userInfo.nickname - 昵称
 * @param {string} userInfo.gender - 性别 ('male' | 'female')
 * @param {string} userInfo.faction - 阵营 ('spade' | 'heart' | 'club' | 'diamond')
 */
export function saveUserInfo(userInfo) {
  try {
    const dataToSave = {
      ...userInfo,
      updatedAt: Date.now(),
      version: '1.0.0'
    };
    uni.setStorageSync(USER_INFO_KEY, dataToSave);
    console.log('用户信息保存成功:', dataToSave);
    return true;
  } catch (error) {
    console.error('保存用户信息失败:', error);
    return false;
  }
}

/**
 * 获取用户信息
 * @returns {Object|null} 用户信息对象或null
 */
export function getUserInfo() {
  try {
    const userInfo = uni.getStorageSync(USER_INFO_KEY);
    if (userInfo && typeof userInfo === 'object') {
      console.log('获取用户信息成功:', userInfo);
      return userInfo;
    }
    return null;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
}

/**
 * 检查用户信息是否完整
 * @param {Object} userInfo - 用户信息对象
 * @returns {boolean} 是否完整
 */
export function isUserInfoComplete(userInfo) {
  if (!userInfo || typeof userInfo !== 'object') {
    return false;
  }
  
  const requiredFields = ['nickname', 'gender', 'faction'];
  return requiredFields.every(field => {
    const value = userInfo[field];
    return value && typeof value === 'string' && value.trim().length > 0;
  });
}

/**
 * 检查是否需要显示用户设置页面
 * @returns {boolean} 是否需要显示
 */
export function shouldShowUserSetup() {
  const userInfo = getUserInfo();
  return !isUserInfoComplete(userInfo);
}

/**
 * 清除用户信息
 */
export function clearUserInfo() {
  try {
    uni.removeStorageSync(USER_INFO_KEY);
    console.log('用户信息清除成功');
    return true;
  } catch (error) {
    console.error('清除用户信息失败:', error);
    return false;
  }
}

/**
 * 更新用户信息的某个字段
 * @param {string} field - 字段名
 * @param {any} value - 字段值
 */
export function updateUserInfoField(field, value) {
  try {
    const userInfo = getUserInfo() || {};
    userInfo[field] = value;
    userInfo.updatedAt = Date.now();
    return saveUserInfo(userInfo);
  } catch (error) {
    console.error('更新用户信息字段失败:', error);
    return false;
  }
}

/**
 * 根据性别和阵营获取对应的角色图片（使用云端图片）
 * @param {string} gender - 性别 (1=男, 2=女 或 'male', 'female')
 * @param {string} faction - 阵营 ('黑桃', '红桃', '梅花', '方片' 或 'spade', 'heart', 'club', 'diamond')
 * @returns {string} 角色图片路径
 */
export function getCharacterImageByGenderAndFaction(gender, faction) {
  // 阵营映射：中文 -> 英文
  const factionMap = {
    '黑桃': 'spade',
    '红桃': 'heart',
    '梅花': 'club',
    '方片': 'diamond',
    'spade': 'spade',
    'heart': 'heart',
    'club': 'club',
    'diamond': 'diamond'
  };
  
  // 性别映射：统一转换为 1=男, 2=女
  let genderCode = gender;
  if (gender === 'male') genderCode = 1;
  if (gender === 'female') genderCode = 2;
  
  // 获取英文阵营名
  const factionEn = factionMap[faction] || 'spade';
  
  // 根据性别选择国王或皇后
  const suffix = (genderCode === 1 || genderCode === '1') ? 'king' : 'queen';
  
  // 角色图片键名映射
  const characterKey = `${factionEn.toUpperCase()}_${suffix.toUpperCase()}`;
  
  // 返回云端图片路径
  return CLOUD_IMAGES.CHARACTER[characterKey] || CLOUD_IMAGES.CHARACTER.DIAMOND_KING;
}

/**
 * 获取阵营对应的默认头像（保留兼容性）
 * @param {string} faction - 阵营
 * @returns {string} 头像路径
 */
export function getDefaultAvatarByFaction(faction) {
  // 默认使用男性角色（国王）
  return getCharacterImageByGenderAndFaction(1, faction);
}

/**
 * 获取阵营中文名
 * @param {string} faction - 阵营英文名
 * @returns {string} 阵营中文名
 */
export function getFactionName(faction) {
  const nameMap = {
    'spade': '黑桃',
    'heart': '红桃',
    'club': '梅花', 
    'diamond': '方块'
  };
  return nameMap[faction] || '未知';
}

/**
 * 获取性别中文名
 * @param {string} gender - 性别英文名
 * @returns {string} 性别中文名
 */
export function getGenderName(gender) {
  const nameMap = {
    'male': '男',
    'female': '女'
  };
  return nameMap[gender] || '未知';
}

