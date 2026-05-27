<template>
  <view class="container">
    <view class="header">
      <button @click="goBack">返回</button>
      <text>个人详情页</text>
    </view>
    
    <view class="content">
      <text>这是个人详情页面</text>
      <text>页面正常显示</text>
      <text>用户: {{ userName }}</text>
      <text>等级: {{ userLevel }}</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userName: '一个自信的人',
      userLevel: 54
    }
  },
  onLoad() {
    console.log('个人详情页面加载完成')
  },
  methods: {
    goBack() {
      console.log('返回上一页')
      uni.navigateBack()
    }
  }
}
</script>

<style>
.container {
  padding: 40rpx;
  min-height: 100vh;
  background: #0a1628;
}

.header {
  display: flex;
  align-items: center;
  margin-bottom: 40rpx;
}

.header button {
  background: #fff;
  color: #000;
  border: none;
  padding: 20rpx;
  border-radius: 10rpx;
  margin-right: 20rpx;
}

.header text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.content {
  background: rgba(255, 255, 255, 0.1);
  padding: 40rpx;
  border-radius: 20rpx;
}

.content text {
  display: block;
  color: #fff;
  font-size: 28rpx;
  margin-bottom: 20rpx;
}
</style>