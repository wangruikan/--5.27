<template>
  <view class="test-page">
    <view class="header">用户信息测试页面</view>
    
    <view class="section">
      <view class="section-title">当前用户信息：</view>
      <view v-if="currentUserInfo" class="user-info">
        <view class="info-item">昵称: {{ currentUserInfo.nickname }}</view>
        <view class="info-item">性别: {{ getGenderName(currentUserInfo.gender) }}</view>
        <view class="info-item">阵营: {{ getFactionName(currentUserInfo.faction) }}</view>
        <view class="info-item">头像: {{ currentUserInfo.avatar ? '已设置' : '未设置' }}</view>
        <view class="info-item">更新时间: {{ formatTime(currentUserInfo.updatedAt) }}</view>
      </view>
      <view v-else class="no-info">暂无用户信息</view>
    </view>

    <view class="section">
      <view class="section-title">操作按钮：</view>
      <view class="btn-group">
        <button class="test-btn primary" @click="refreshUserInfo">刷新信息</button>
        <button class="test-btn warning" @click="clearUserInfo">清除信息</button>
        <button class="test-btn success" @click="goToSetup">去设置页面</button>
        <button class="test-btn info" @click="goToHome">回到首页</button>
      </view>
    </view>

    <view class="section">
      <view class="section-title">信息状态：</view>
      <view class="status-info">
        <view class="status-item" :class="{ complete: isComplete }">
          信息完整性: {{ isComplete ? '完整' : '不完整' }}
        </view>
        <view class="status-item" :class="{ show: shouldShow }">
          需要设置: {{ shouldShow ? '是' : '否' }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { 
  getUserInfo, 
  clearUserInfo as clearStorage, 
  isUserInfoComplete, 
  shouldShowUserSetup,
  getFactionName,
  getGenderName 
} from '../../utils/userStorage.js';

const currentUserInfo = ref(null);
const isComplete = ref(false);
const shouldShow = ref(false);

onMounted(() => {
  refreshUserInfo();
});

function refreshUserInfo() {
  currentUserInfo.value = getUserInfo();
  isComplete.value = isUserInfoComplete(currentUserInfo.value);
  shouldShow.value = shouldShowUserSetup();
}

function clearUserInfo() {
  uni.showModal({
    title: '确认清除',
    content: '确定要清除所有用户信息吗？',
    success: (res) => {
      if (res.confirm) {
        const success = clearStorage();
        if (success) {
          uni.showToast({
            title: '清除成功',
            icon: 'success'
          });
          refreshUserInfo();
        } else {
          uni.showToast({
            title: '清除失败',
            icon: 'none'
          });
        }
      }
    }
  });
}

function goToSetup() {
  uni.navigateTo({
    url: '/pages/userSetup/userSetup'
  });
}

function goToHome() {
  uni.reLaunch({
    url: '/pages/index/index'
  });
}

function formatTime(timestamp) {
  if (!timestamp) return '未知';
  const date = new Date(timestamp);
  return date.toLocaleString();
}
</script>

<style scoped>
.test-page {
  padding:80rpx  30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.header {
  font-size: 36rpx;
  font-weight: bold;
  text-align: center;
  color: #333;
  margin-bottom: 40rpx;
}

.section {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.user-info {
  background: #f8f9fa;
  border-radius: 12rpx;
  padding: 20rpx;
}

.info-item {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
  line-height: 1.5;
}

.no-info {
  color: #999;
  font-size: 26rpx;
  text-align: center;
  padding: 40rpx 0;
}

.btn-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
}

.test-btn {
  height: 80rpx;
  border-radius: 40rpx;
  border: none;
  font-size: 28rpx;
  font-weight: bold;
  color: white;
}

.test-btn.primary {
  background: #007aff;
}

.test-btn.warning {
  background: #ff9500;
}

.test-btn.success {
  background: #34c759;
}

.test-btn.info {
  background: #5ac8fa;
}

.status-info {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.status-item {
  padding: 20rpx;
  border-radius: 12rpx;
  font-size: 26rpx;
  font-weight: bold;
  background: #f8f9fa;
  color: #666;
}

.status-item.complete {
  background: #d1f2eb;
  color: #27ae60;
}

.status-item.show {
  background: #fadbd8;
  color: #e74c3c;
}
</style>
