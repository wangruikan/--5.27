<template>
  <view class="page">
    <view class="header">
      <text class="title">积分审核</text>
      <text class="subtitle">审核用户积分存放申请</text>
    </view>
    
    <view class="record-header">
      <text class="record-title">待审核记录</text>
      <button class="refresh-btn" @click="loadRecords">刷新</button>
    </view>
    
    <view class="record-list" v-if="records.length > 0">
      <view class="record-item" v-for="(item, index) in records" :key="index">
        <view class="user-info">
          <image class="avatar" :src="item.avatarUrl || '/static/default-avatar.png'" mode="aspectFill" />
          <view class="user-detail">
            <text class="username">{{ item.username || '未知用户' }}</text>
            <text class="user-id">ID: {{ item.userId || item.userOpenid || '-' }}</text>
          </view>
        </view>
        
        <view class="apply-info">
          <view class="info-row">
            <text class="label">申请积分：</text>
            <text class="value">{{ item.points || 0 }}</text>
          </view>
          <view class="info-row">
            <text class="label">申请猎杀数：</text>
            <text class="value">{{ item.kills || 0 }}</text>
          </view>
          <view class="info-row">
            <text class="label">申请时间：</text>
            <text class="value">{{ formatTime(item.createdAt) }}</text>
          </view>
        </view>
        
        <view class="action-btn" @click="showReviewModal(item)">
          <text class="action-text">点击审核</text>
        </view>
      </view>
    </view>
    
    <view class="empty" v-else>
      <text class="empty-text">暂无待审核记录</text>
    </view>
    
    <!-- 审核弹窗 -->
    <view class="modal-overlay" v-if="showModal" @click="closeModal">
      <view class="modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">审核操作</text>
          <view class="modal-close" @click="closeModal">×</view>
        </view>
        
        <view class="modal-content">
          <!-- 用户信息卡片 -->
          <view class="user-card">
            <image class="user-card-avatar" :src="currentRecord.avatarUrl || '/static/default-avatar.png'" />
            <view class="user-card-info">
              <text class="user-card-name">{{ currentRecord.username }}</text>
              <text class="user-card-id">ID: {{ currentRecord.userId }}</text>
            </view>
          </view>
          
          <!-- 申请信息 -->
          <view class="apply-card">
            <view class="apply-row">
              <text class="apply-label">申请积分</text>
              <text class="apply-value">{{ currentRecord.points || 0 }}</text>
            </view>
            <view class="apply-row">
              <text class="apply-label">申请猎杀数</text>
              <text class="apply-value">{{ currentRecord.kills || 0 }}</text>
            </view>
          </view>
          
          <!-- 审批输入 -->
          <view class="approve-section">
            <view class="approve-title">审批内容</view>
            
            <view class="input-row">
              <text class="input-label">批准积分</text>
              <input type="number" v-model="approvedPoints" placeholder="输入批准积分" class="input-field" />
            </view>
            
            <view class="input-row">
              <text class="input-label">批准猎杀</text>
              <input type="number" v-model="approvedKills" placeholder="输入批准猎杀数" class="input-field" />
            </view>
            
            <view class="input-row">
              <text class="input-label">游戏时长</text>
              <view class="input-with-unit">
                <input type="number" v-model="playTime" placeholder="输入时长" class="input-field" />
                <text class="input-unit">小时</text>
              </view>
            </view>
          </view>
        </view>
        
        <view class="modal-actions">
          <button class="btn-reject" @click="handleReview('reject')">拒绝</button>
          <button class="btn-approve" @click="handleReview('approve')">通过</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { pointsApi } from '../../api/index.js'

const records = ref([])
const showModal = ref(false)
const currentRecord = ref({})
const approvedPoints = ref('')
const approvedKills = ref('')
const playTime = ref('')

onMounted(() => {
  loadRecords()
})

// 加载待审核记录
const loadRecords = async () => {
  try {
    uni.showLoading({ title: '加载中...' })
    const data = await pointsApi.getDepositRecords()
    console.log('审核记录:', data)
    // 只显示待审核的记录
    records.value = (data || []).filter(item => item.status === 'pending')
    uni.hideLoading()
  } catch (error) {
    console.error('获取审核记录失败:', error)
    uni.hideLoading()
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 格式化时间
const formatTime = (time) => {
  if (!time) return '-'
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 显示审核弹窗
const showReviewModal = (item) => {
  currentRecord.value = item
  approvedPoints.value = String(item.points || 0)
  approvedKills.value = String(item.kills || 0)
  playTime.value = ''
  showModal.value = true
}

// 关闭弹窗
const closeModal = () => {
  showModal.value = false
}

// 处理审核
const handleReview = async (action) => {
  try {
    uni.showLoading({ title: '处理中...' })
    
    const depositId = currentRecord.value._id
    const points = action === 'approve' ? Number(approvedPoints.value) : null
    const kills = action === 'approve' ? Number(approvedKills.value) : null
    const time = action === 'approve' ? Number(playTime.value) : null
    
    await pointsApi.reviewDeposit(depositId, action, points, kills, time)
    
    uni.hideLoading()
    uni.showToast({ 
      title: action === 'approve' ? '审核通过' : '已拒绝', 
      icon: 'success' 
    })
    
    closeModal()
    loadRecords() // 刷新列表
  } catch (error) {
    console.error('审核失败:', error)
    uni.hideLoading()
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}
</script>

<style scoped>
.page {
  padding: 20rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.header {
  text-align: center;
  padding: 30rpx 0;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.subtitle {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
  display: block;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.record-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.refresh-btn {
  background: #4a90e2;
  color: #fff;
  font-size: 24rpx;
  padding: 10rpx 30rpx;
  border-radius: 8rpx;
  border: none;
}

.record-list {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}

.record-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
}

.record-item:last-child {
  border-bottom: none;
}

.user-info {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #ddd;
  margin-right: 20rpx;
}

.user-detail {
  display: flex;
  flex-direction: column;
}

.username {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.user-id {
  font-size: 22rpx;
  color: #999;
  margin-top: 6rpx;
}

.apply-info {
  margin-bottom: 20rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8rpx 0;
}

.label {
  font-size: 26rpx;
  color: #666;
}

.value {
  font-size: 26rpx;
  color: #333;
}

.action-btn {
  text-align: right;
}

.action-text {
  color: #4a90e2;
  font-size: 26rpx;
}

.empty {
  text-align: center;
  padding: 100rpx 0;
}

.empty-text {
  color: #999;
  font-size: 28rpx;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.modal {
  width: 85%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  background: linear-gradient(135deg, #4a90e2, #357abd);
}

.modal-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #fff;
}

.modal-close {
  width: 50rpx;
  height: 50rpx;
  line-height: 46rpx;
  text-align: center;
  font-size: 40rpx;
  color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
}

.modal-content {
  padding: 30rpx;
}

/* 用户卡片 */
.user-card {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  border-radius: 16rpx;
  margin-bottom: 24rpx;
}

.user-card-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  margin-right: 20rpx;
  border: 3rpx solid #fff;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.user-card-info {
  display: flex;
  flex-direction: column;
}

.user-card-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.user-card-id {
  font-size: 22rpx;
  color: #999;
  margin-top: 6rpx;
}

/* 申请信息卡片 */
.apply-card {
  background: #fff;
  border: 1rpx solid #e9ecef;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 24rpx;
}

.apply-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 10rpx;
}

.apply-row:not(:last-child) {
  border-bottom: 1rpx solid #f0f0f0;
}

.apply-label {
  font-size: 26rpx;
  color: #666;
}

.apply-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #4a90e2;
}

/* 审批输入区域 */
.approve-section {
  background: #f8f9fa;
  border-radius: 16rpx;
  padding: 24rpx;
}

.approve-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #e9ecef;
}

.input-row {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.input-row:last-child {
  margin-bottom: 0;
}

.input-row .input-label {
  width: 140rpx;
  font-size: 26rpx;
  color: #666;
  flex-shrink: 0;
}

.input-field {
  flex: 1;
  height: 72rpx;
  background: #fff;
  border: 1rpx solid #ddd;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: #333;
}

.input-with-unit {
  flex: 1;
  display: flex;
  align-items: center;
}

.input-with-unit .input-field {
  border-radius: 12rpx 0 0 12rpx;
  border-right: none;
}

.input-unit {
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 20rpx;
  background: #e9ecef;
  color: #666;
  font-size: 24rpx;
  border-radius: 0 12rpx 12rpx 0;
  border: 1rpx solid #ddd;
  border-left: none;
}

/* 按钮 */
.modal-actions {
  display: flex;
  padding: 20rpx 30rpx 30rpx;
  gap: 20rpx;
}

.btn-reject, .btn-approve {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  font-size: 30rpx;
  font-weight: bold;
  border-radius: 44rpx;
  border: none;
}

.btn-reject {
  background: #f5f5f5;
  color: #666;
}

.btn-approve {
  background: linear-gradient(135deg, #4a90e2, #357abd);
  color: #fff;
  box-shadow: 0 8rpx 20rpx rgba(74, 144, 226, 0.3);
}
</style>
