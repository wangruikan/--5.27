<template>
  <view class="page">
    <!-- <view class="title">操作页面</view> -->
    <view class="grid">
      <view class="card" @click="go('booking')">
        预约列表
       
      </view>
      <view class="card" @click="go('shop')">
        商城管理
       
      </view>
      <view class="card" @click="go('menu')">
        酒单管理
        
      </view>
      <view class="card" @click="go('activity')">
        活动管理
        
      </view>
      <!-- <view class="card" @click="go('activityList')">
        活动列表
       
      </view> -->
      <!-- <view class="card" @click="go('userList')">
        用户列表
       
      </view> -->
      <!-- <view class="card" @click="go('staff')">
        人员管理
       
      </view> -->
      <view class="card" @click="go('review')">
        积分审核
       
      </view>
    </view>
  </view>
</template>

<script setup>
import { onLoad, onShow, onReady } from '@dcloudio/uni-app'

onLoad(() => {
  console.log('Admin index loaded')
})

onShow(() => {
  console.log('Admin index show')
})

onReady(() => {
  console.log('Admin index ready')
})
const go = (name) => {
  console.log('点击导航:', name)
  
  const map = {
    booking: '/pages/admin/booking',
    shop: '/pages/admin/shop',
    menu: '/pages/admin/menu', // 暂时指向商城管理，或者可以创建专门的酒单管理页面
    activity: '/pages/admin/activity',
    activityList: '/pages/admin/activityList',
    userList: '/pages/admin/userList',
    staff: '/pages/admin/staff',
    review: '/pages/admin/review',
  }
  
  const url = map[name]
  console.log('跳转路径:', url)
  
  if (url) {
    // 先尝试 navigateTo，如果失败再尝试 redirectTo
    uni.navigateTo({ 
      url,
      success: (res) => {
        console.log('跳转成功:', res)
      },
      fail: (err) => {
        console.error('navigateTo 失败，尝试 redirectTo:', err)
        // 如果页面栈太深，尝试用 redirectTo
        uni.redirectTo({
          url,
          success: (res) => {
            console.log('redirectTo 成功:', res)
          },
          fail: (redirectErr) => {
            console.error('redirectTo 也失败:', redirectErr)
            uni.showToast({
              title: `跳转失败: ${redirectErr.errMsg || '页面无法打开'}`,
              icon: 'none',
              duration: 3000
            })
          }
        })
      }
    })
  } else {
    console.log('未找到页面路径')
    uni.showToast({
      title: '页面暂未开发',
      icon: 'none'
    })
  }
}
</script>

<style scoped>
.page { 
  padding: 16rpx; 
  background-color: #1a1a1a;
  min-height: 100vh;
}
.title { 
  text-align: center; 
  color: #f5e2b3; 
  margin: 20rpx 0; 
  font-size: 36rpx;
  font-weight: bold;
}
.grid { 
  display: grid; 
  grid-template-columns: 1fr 1fr; 
  gap: 20rpx; 
  margin-top: 40rpx;
}
.card { 
  background: #e5e5e5; 
  border-radius: 12rpx; 
  padding: 36rpx 20rpx; 
  text-align: center;
  font-size: 28rpx;
  color: #333;
  box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.1);
  transition: all 0.3s;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.card:active {
  transform: scale(0.98);
}
.card.active { 
  border: 4rpx solid #4a90e2; 
  color: #4a90e2; 
  background: #f8f8f8; 
}
.status {
  position: absolute;
  top: 8rpx;
  right: 12rpx;
  font-size: 20rpx;
  color: #4a90e2;
  font-weight: bold;
}
</style>

