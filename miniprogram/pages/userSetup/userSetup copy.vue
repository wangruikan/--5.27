<template>
  <view class="user-setup">
    <!-- 背景图片 -->
    <image
      src="../../static/background.png"
      mode="aspectFill"
      class="bg-image"></image>

    <!-- 主要内容 -->
    <view class="content">
      <!-- 标题 -->
      <view class="title">个人信息</view>

      <!-- 头像选择区域 -->
      <view class="avatar-section">
        <view class="avatar-container" @click="chooseAvatar">
          <image
            :src="userInfo.avatar || '../../static/character/spade_king.png'"
            mode="aspectFill"
            class="avatar"></image>
          <view class="avatar-border"></view>
        </view>
        <view class="avatar-text">点击更换头像</view>
      </view>

      <!-- 昵称输入 -->
      <view class="input-section">
        <view class="input-label">昵称</view>
        <input
          class="nickname-input"
          v-model="userInfo.nickname"
          type="text"
          placeholder="请输入昵称"
          maxlength="12"
          @input="onNicknameInput" />
        <view class="char-count">{{ userInfo.nickname.length }}/12</view>
      </view>

      <!-- 性别选择 -->
      <view class="gender-section">
        <view class="section-title">性别</view>
        <view class="gender-options">
          <view
            class="gender-option"
            :class="{ active: userInfo.gender === 'male' }"
            @click="selectGender('male')">
            <image
              :src="userInfo.gender === 'male' ? '../../static/sex/male_white.png' : '../../static/sex/male_gray.png'"
              class="gender-icon"></image>
            <text>男</text>
          </view>
          <view
            class="gender-option"
            :class="{ active: userInfo.gender === 'female' }"
            @click="selectGender('female')">
            <image
              :src="userInfo.gender === 'female' ? '../../static/sex/female_white.png' : '../../static/sex/female_gray.png'"
              class="gender-icon"></image>
            <text>女</text>
          </view>
        </view>
      </view>

      <!-- 阵营选择 -->
      <view class="faction-section">
        <view class="section-title">阵营</view>
        <view class="faction-grid">
          <view
            v-for="faction in factions"
            :key="faction.value"
            class="faction-card"
            :class="{ active: userInfo.faction === faction.value }"
            @click="selectFaction(faction.value)">
            <image :src="faction.icon" class="faction-icon"></image>
            <text class="faction-name">{{ faction.name }}</text>
          </view>
        </view>
      </view>

      <!-- 确认按钮 -->
      <view class="confirm-section">
        <button 
          class="confirm-btn" 
          :class="{ disabled: !isFormValid }"
          :disabled="!isFormValid"
          @click="confirmSetup">
          确认
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { 
  saveUserInfo, 
  getUserInfo, 
  isUserInfoComplete, 
  getDefaultAvatarByFaction 
} from '../../utils/userStorage.js';

// 响应式数据
const userInfo = ref({
  avatar: '',
  nickname: '',
  gender: '',
  faction: ''
});

// 阵营数据
const factions = ref([
  { value: 'spade', name: '黑桃', icon: '../../static/poker/spade.png' },
  { value: 'heart', name: '红桃', icon: '../../static/poker/heart.png' },
  { value: 'club', name: '梅花', icon: '../../static/poker/club.png' },
  { value: 'diamond', name: '方块', icon: '../../static/poker/diamond.png' }
]);

// 计算属性：表单是否有效
const isFormValid = computed(() => {
  return userInfo.value.nickname.trim().length > 0 && 
         userInfo.value.gender && 
         userInfo.value.faction;
});

// 页面加载时检查是否已有用户信息
onMounted(() => {
  checkExistingUserInfo();
});

// 检查本地存储中是否已有用户信息
function checkExistingUserInfo() {
  try {
    const savedUserInfo = getUserInfo();
    if (isUserInfoComplete(savedUserInfo)) {
      // 如果已有完整用户信息，跳转到首页
      uni.reLaunch({
        url: '/pages/index/index'
      });
    } else if (savedUserInfo) {
      // 如果有部分信息，预填充表单
      userInfo.value = { ...userInfo.value, ...savedUserInfo };
    }
  } catch (error) {
    console.log('获取用户信息失败:', error);
  }
}

// 选择头像
function chooseAvatar() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      userInfo.value.avatar = res.tempFilePaths[0];
    },
    fail: (error) => {
      console.log('选择头像失败:', error);
      uni.showToast({
        title: '选择头像失败',
        icon: 'none'
      });
    }
  });
}

// 昵称输入处理
function onNicknameInput(e) {
  userInfo.value.nickname = e.detail.value.trim();
}

// 选择性别
function selectGender(gender) {
  userInfo.value.gender = gender;
}

// 选择阵营
function selectFaction(faction) {
  userInfo.value.faction = faction;
}

// 确认设置
function confirmSetup() {
  if (!isFormValid.value) {
    uni.showToast({
      title: '请完善所有信息',
      icon: 'none'
    });
    return;
  }

  // 如果没有选择头像，使用默认头像
  if (!userInfo.value.avatar) {
    userInfo.value.avatar = getDefaultAvatarByFaction(userInfo.value.faction);
  }

  // 使用存储工具保存用户信息
  const success = saveUserInfo(userInfo.value);
  
  if (success) {
    // 显示成功提示
    uni.showToast({
      title: '设置成功',
      icon: 'success'
    });

    // 延迟跳转到首页
    setTimeout(() => {
      uni.reLaunch({
        url: '/pages/index/index'
      });
    }, 1500);
  } else {
    uni.showToast({
      title: '保存失败，请重试',
      icon: 'none'
    });
  }
}
</script>

<style scoped>
.user-setup {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
}

.bg-image {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
}

.content {
  position: relative;
  z-index: 1;
  padding:150rpx 60rpx 200rpx;
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.title {
  color: #f5e2b3;
  font-size: 48rpx;
  font-weight: bold;
  text-align: center;
  margin-bottom: 80rpx;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

/* 头像选择区域 */
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 60rpx;
}

.avatar-container {
  position: relative;
  margin-bottom: 20rpx;
}

.avatar {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
}

.avatar-border {
  position: absolute;
  top: -6rpx;
  left: -6rpx;
  width: 152rpx;
  height: 152rpx;
  border: 3rpx solid #f5e2b3;
  border-radius: 50%;
  box-shadow: 0 0 20rpx rgba(245, 226, 179, 0.3);
}

.avatar-text {
  color: #cfd3dc;
  font-size: 24rpx;
}

/* 昵称输入 */
.input-section {
  position: relative;
  margin-bottom: 60rpx;
}

.input-label {
  color: #f5e2b3;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.nickname-input {
  width: 100%;
  height: 80rpx;
  background: rgba(20, 35, 61, 0.8);
  border: 2rpx solid #f5e2b3;
  border-radius: 40rpx;
  padding: 0 30rpx;
  color: #f9f9f7;
  font-size: 28rpx;
  box-sizing: border-box;
}

.nickname-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.char-count {
  position: absolute;
  right: 30rpx;
  bottom: -40rpx;
  color: #cfd3dc;
  font-size: 24rpx;
}

/* 性别选择 */
.gender-section {
  margin-bottom: 60rpx;
}

.section-title {
  color: #f5e2b3;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 30rpx;
}

.gender-options {
  display: flex;
  justify-content: center;
  gap: 80rpx;
}

.gender-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30rpx;
  border-radius: 20rpx;
  background: rgba(20, 35, 61, 0.6);
  border: 2rpx solid transparent;
  transition: all 0.3s;
  min-width: 120rpx;
}

.gender-option.active {
  border-color: #f5e2b3;
  background: rgba(245, 226, 179, 0.1);
  box-shadow: 0 0 20rpx rgba(245, 226, 179, 0.3);
}

.gender-icon {
  width: 60rpx;
  height: 60rpx;
  margin-bottom: 15rpx;
}

.gender-option text {
  color: #f9f9f7;
  font-size: 28rpx;
}

/* 阵营选择 */
.faction-section {
  flex: 1;
  margin-bottom: 60rpx;
}

.faction-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 30rpx;
}

.faction-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 20rpx;
  background: rgba(20, 35, 61, 0.6);
  border: 2rpx solid transparent;
  border-radius: 20rpx;
  transition: all 0.3s;
}

.faction-card.active {
  border-color: #f5e2b3;
  background: rgba(245, 226, 179, 0.1);
  box-shadow: 0 0 20rpx rgba(245, 226, 179, 0.3);
}

.faction-icon {
  width: 60rpx;
  height: 60rpx;
  margin-bottom: 20rpx;
}

.faction-name {
  color: #f9f9f7;
  font-size: 28rpx;
  font-weight: bold;
}

/* 确认按钮 */
.confirm-section {
  margin-top: auto;
}

.confirm-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(to bottom, #f5e2b3, #d4a84e);
  border: none;
  border-radius: 44rpx;
  color: #1a1a1a;
  font-size: 32rpx;
  font-weight: bold;
  box-shadow: 0 8rpx 16rpx rgba(0, 0, 0, 0.3);
  transition: all 0.3s;
}

.confirm-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.3);
}

.confirm-btn.disabled {
  background: rgba(100, 100, 100, 0.5);
  color: rgba(255, 255, 255, 0.3);
  box-shadow: none;
}
</style>
