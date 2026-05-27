<template>
  <view class="container">
    <!-- 标题 -->
    <text class="title">个人信息</text>

    <!-- 头像区域 -->
    <view class="avatar-box">
      <view class="avatar-frame"></view>
      <image
        v-if="avatarUrl"
        :src="avatarUrl"
        class="avatar"
        mode="aspectFill"
      />
      <view v-else class="avatar avatar-placeholder"></view>

      <!-- 更换照片按钮 -->
      <view class="camera-btn" @click="chooseAvatar">
        <image class="camera-img" src="/static/camera.webp" mode="aspectFit" />
      </view>
    </view>

    <!-- 昵称输入 -->
    <input
      class="nickname"
      type="text"
      v-model="nickname"
      maxlength="12"
      placeholder="请输入昵称"
    />
    <text class="count">{{ nickname.length }}/12</text>

    <!-- 性别选择 -->
    <view class="gender-box">
      <view
        v-for="g in genders"
        :key="g.value"
        :class="['gender-btn', { active: gender === g.value }]"
        @click="gender = g.value"
      >
        <image
          class="gender-icon"
          :src="gender === g.value ? g.iconActive : g.icon"
          mode="aspectFit"
        />
      </view>
    </view>

    <!-- 阵营选择 -->
    <view class="camp-box">
      <view
        v-for="camp in camps"
        :key="camp.value"
        :class="['camp-btn', { active: selectedCamp === camp.value }]"
        @click="selectedCamp = camp.value"
      >
        <image class="camp-icon" :src="camp.icon" mode="aspectFit" />
        <text>{{ camp.label }}</text>
      </view>
    </view>

    <!-- 确认按钮 -->
    <button class="confirm-btn" @click="submitForm">确认</button>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const nickname = ref('')
const gender = ref('')
const avatarUrl = ref('')
const selectedCamp = ref('')

const genders = [
  { value: 'male', icon: '/static/sex/male_gray.png', iconActive: '/static/sex/male_white.png' },
  { value: 'female', icon: '/static/sex/female_gray.png', iconActive: '/static/sex/female_white.png' },
]

const camps = [
  { label: '黑桃', value: 'spade', icon: '/static/poker/spade.png' },
  { label: '红桃', value: 'heart', icon: '/static/poker/heart.png' },
  { label: '梅花', value: 'club', icon: '/static/poker/club.png' },
  { label: '方片', value: 'diamond', icon: '/static/poker/diamond.png' },
]

function chooseAvatar() {
  uni.chooseImage({
    count: 1,
    success: res => {
      avatarUrl.value = res.tempFilePaths[0]
    }
  })
}

function submitForm() {
  if (!nickname.value) {
    return uni.showToast({ title: '请输入昵称', icon: 'none' })
  }
  if (!gender.value) {
    return uni.showToast({ title: '请选择性别', icon: 'none' })
  }
  if (!selectedCamp.value) {
    return uni.showToast({ title: '请选择阵营', icon: 'none' })
  }
  
  // 模拟提交数据
  const formData = {
    nickname: nickname.value,
    gender: gender.value,
    camp: selectedCamp.value,
    avatar: avatarUrl.value
  }

  console.log('提交数据：', formData)
  uni.showToast({ title: '提交成功', icon: 'success' })
}
</script>

<style scoped>
.container {
  background: linear-gradient(135deg, #0A0A0A, #1B1B1B);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: calc(var(--status-bar-height) + 36rpx);
  box-sizing: border-box;
}

.title {
  color: #D9B06C;
  font-size: 43rpx;
  margin-bottom: 40rpx;
  font-weight: bold;
}

/* 头像部分 */
.avatar-box {
  position: relative;
  width: 204rpx;
  height: 204rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-frame {
  position: absolute;
  width: 204rpx;
  height: 204rpx;
  border-radius: 50%;
  padding: 5rpx;
  background: linear-gradient(135deg, #C0A060, #7D5A2F);
  box-shadow: 0 0 30rpx rgba(192, 160, 96, 0.8);
  pointer-events: none;
}

.avatar-frame::after {
  content: '';
  position: absolute;
  top: 5rpx;
  left: 5rpx;
  width: calc(100% - 10rpx);
  height: calc(100% - 10rpx);
  background: #0A0A0A;
  border-radius: 50%;
}

.avatar {
  width: 192rpx;
  height: 192rpx;
  border-radius: 50%;
}

.avatar-placeholder {
  background-color: #2A2A2A;
}

/* 相机按钮 */
.camera-btn {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 58rpx;
  height: 58rpx;
  border-radius: 50%;
  background-color: rgba(217, 176, 108, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
}

.camera-img {
  width: 42rpx;
  height: 42rpx;
}

.nickname {
  margin-top: 26rpx;
  background-color: transparent;
  border: none;
  border-bottom: 1px solid #C0A060;
  text-align: center;
  color: #EAEAEA;
  font-size: 34rpx;
}

.count {
  font-size: 24rpx;
  color: #C0A060;
  margin-top: 8rpx;
}

.gender-box {
  display: flex;
  gap: 72rpx;
  margin-top: 50rpx;
}

.gender-btn {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background-color: #2B2B2B;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gender-btn.active {
  background: linear-gradient(135deg, #C0A060, #7D5A2F);
  box-shadow: 0 0 18rpx rgba(217, 176, 108, 0.8);
}

.gender-icon {
  width: 60rpx;
  height: 60rpx;
}

.camp-box {
  display: flex;
  gap: 30rpx;
  margin-top: 50rpx;
}

.camp-btn {
  background-color: #2B2B2B;
  padding: 36rpx;
  border-radius: 14rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #CCC;
  box-shadow: 0 0 10rpx rgba(0, 0, 0, 0.5);
}

.camp-btn.active {
  background: linear-gradient(135deg, #C0A060, #7D5A2F);
  box-shadow: 0 0 24rpx rgba(192, 160, 96, 0.8);
  color: white;
}

.camp-icon {
  width: 60rpx;
  height: 60rpx;
  margin-bottom: 8rpx;
}

/* 确认按钮 */
.confirm-btn {
  margin-top: 72rpx;
  width: 480rpx;
  height: 96rpx;
  background: linear-gradient(90deg, #C0A060, #7D5A2F);
  color: white;
  font-size: 36rpx;
  font-weight: bold;
  border-radius: 48rpx;
  box-shadow: 0 0 24rpx rgba(217, 176, 108, 0.8);
}
</style>
