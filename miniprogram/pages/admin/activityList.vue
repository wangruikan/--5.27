<template>
    <view class="page">
      <view class="header">
        <view class="subtitle">管理活动信息和权限</view>
      </view>
      
      <view class="content">
        <!-- 员工列表 -->
        <view class="staff-list">
          <view class="section-header">
            <text class="section-title">活动列表</text>
            <text class="total-count">共 {{ staffList.length }} 个</text>
          </view>
          
          <view class="staff-cards">
            <view v-for="(staff, index) in staffList" :key="index" class="staff-card">
              <view class="staff-info">
                <view class="staff-name">{{ staff.name }}</view>
                <view class="staff-details">
                  <text class="detail-item">{{ staff.date }}</text>
                  <text class="detail-item">{{ staff.period }}</text>
                </view>
              </view>
              
              <view class="staff-actions">
                <view class="input-group">
                  <input 
                    class="score-input" 
                    v-model="staff.score" 
                    placeholder="积分"
                    type="number"
                  />
                  <input 
                    class="people-input" 
                    v-model="staff.people" 
                    placeholder="猜茶人数"
                    type="number"
                  />
                </view>
                <button class="send-btn" @tap="sendData(index)">发送</button>
              </view>
            </view>
          </view>

          <!-- <view class="add-staff-btn" @tap="showAddModal = true">
            <text class="add-icon">+</text>
            <text class="add-text">添加活动</text>
          </view> -->
        </view>
      </view>
  
      <!-- 添加员工模态框 -->
      <view v-if="showAddModal" class="modal-overlay" @tap="closeModal">
        <view class="modal-dialog" @tap.stop>
          <view class="modal-header">
            <text class="modal-title">添加新员工</text>
            <button class="modal-close" @tap="closeModal">×</button>
          </view>
          <view class="modal-body">
            <view class="form-group">
              <text class="form-label">员工姓名</text>
              <input class="form-input" v-model="newStaff.name" placeholder="请输入员工姓名" />
            </view>
            <view class="form-group">
              <text class="form-label">工作日期</text>
              <input class="form-input" v-model="newStaff.date" placeholder="如：2025年12月12日" />
            </view>
            <view class="form-group">
              <text class="form-label">工作时段</text>
              <picker mode="selector" :range="periodOptions" @change="onPeriodChange">
                <view class="picker-view">{{ newStaff.period || '请选择时段' }}</view>
              </picker>
            </view>
          </view>
          <view class="modal-footer">
            <button class="modal-btn cancel-btn" @tap="closeModal">取消</button>
            <button class="modal-btn confirm-btn" @tap="addStaff">确认添加</button>
          </view>
        </view>
      </view>
    </view>
  </template>
  
  <script setup>
  import { ref } from 'vue'
  
  // 员工列表数据
  const staffList = ref([
    { 
      name: '某某A', 
      date: '2025年12月12日', 
      period: '下午场', 
      score: '', 
      people: '' 
    },
    { 
      name: '某某A', 
      date: '2025年12月12日', 
      period: '下午场', 
      score: '', 
      people: '' 
    },
    { 
      name: '某某A', 
      date: '2025年12月12日', 
      period: '下午场', 
      score: '', 
      people: '' 
    },
    { 
      name: '某某A', 
      date: '2025年12月12日', 
      period: '下午场', 
      score: '', 
      people: '' 
    }
  ])
  
  // 模态框状态
  const showAddModal = ref(false)
  
  // 新员工数据
  const newStaff = ref({
    name: '',
    date: '',
    period: '',
    score: '',
    people: ''
  })
  
  // 时段选项
  const periodOptions = ['上午场', '下午场', '晚场', '全天']
  
  // 时段选择处理
  const onPeriodChange = (e) => {
    newStaff.value.period = periodOptions[e.detail.value]
  }
  
  // 发送数据
  const sendData = (index) => {
    const staff = staffList.value[index]
    
    if (!staff.score || !staff.people) {
      uni.showToast({
        title: '请填写完整信息',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    uni.showLoading({
      title: '发送中...'
    })
    
    // 模拟发送过程
    setTimeout(() => {
      uni.hideLoading()
      uni.showToast({
        title: '发送成功',
        icon: 'success',
        duration: 1500
      })
      
      // 发送成功后清空输入
      staff.score = ''
      staff.people = ''
      
      // 震动反馈
      // uni.vibrateShort && uni.vibrateShort()
    }, 1000)
  }
  
  // 添加员工
  const addStaff = () => {
    if (!newStaff.value.name || !newStaff.value.date || !newStaff.value.period) {
      uni.showToast({
        title: '请填写完整信息',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 检查重复姓名
    const isDuplicate = staffList.value.some(staff => 
      staff.name === newStaff.value.name && 
      staff.date === newStaff.value.date && 
      staff.period === newStaff.value.period
    )
    
    if (isDuplicate) {
      uni.showToast({
        title: '该员工已存在',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 添加新员工
    staffList.value.push({
      name: newStaff.value.name,
      date: newStaff.value.date,
      period: newStaff.value.period,
      score: '',
      people: ''
    })
    
    // 重置表单
    newStaff.value = {
      name: '',
      date: '',
      period: '',
      score: '',
      people: ''
    }
    
    showAddModal.value = false
    
    uni.showToast({
      title: `添加成功！共${staffList.value.length}人`,
      icon: 'success',
      duration: 1500
    })
    
    // 成功震动反馈
    // uni.vibrateShort && uni.vibrateShort()
  }
  
  // 关闭模态框
  const closeModal = () => {
    showAddModal.value = false
    newStaff.value = {
      name: '',
      date: '',
      period: '',
      score: '',
      people: ''
    }
  }
  </script>
  
  <style scoped>
  .page { 
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    position: relative;
  }
  
  /* 头部区域 */
  .header {
    padding: 60rpx 32rpx 40rpx;
    text-align: center;
  }
  
  .title { 
    color: #ffffff; 
    margin-bottom: 12rpx; 
    font-size: 42rpx; 
    font-weight: 700; 
    text-shadow: 0 2rpx 4rpx rgba(0,0,0,0.1);
  }
  
  .subtitle {
    color: rgba(255,255,255,0.8);
    font-size: 26rpx;
    font-weight: 400;
  }
  
  /* 内容区域 */
  .content {
    background: #f8fafc;
    border-radius: 32rpx 32rpx 0 0;
    padding: 32rpx 24rpx 60rpx;
    margin-top: -16rpx;
    position: relative;
    min-height: 70vh;
  }
  
  .staff-list {
    background: #ffffff;
    border-radius: 20rpx;
    padding: 24rpx;
    box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.06);
    border: 1rpx solid rgba(0,0,0,0.04);
  }
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24rpx;
    padding-bottom: 16rpx;
    border-bottom: 2rpx solid #f1f5f9;
  }
  
  .section-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #2d3748;
  }
  
  .total-count {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    padding: 8rpx 16rpx;
    border-radius: 20rpx;
    font-size: 22rpx;
    font-weight: 600;
  }
  
  /* 员工卡片 */
  .staff-cards {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }
  
  .staff-card {
    background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
    border: 2rpx solid #e2e8f0;
    border-radius: 16rpx;
    padding: 20rpx;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  
  .staff-card:hover {
    transform: translateY(-2rpx);
    box-shadow: 0 12rpx 40rpx rgba(0,0,0,0.1);
  }
  
  .staff-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 6rpx;
    height: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }
  
  .staff-info {
    margin-bottom: 16rpx;
  }
  
  .staff-name {
    font-size: 28rpx;
    font-weight: 600;
    color: #2d3748;
    margin-bottom: 8rpx;
  }
  
  .staff-details {
    display: flex;
    gap: 16rpx;
  }
  
  .detail-item {
    font-size: 22rpx;
    color: #4a5568;
    background: #edf2f7;
    padding: 4rpx 12rpx;
    border-radius: 12rpx;
    font-weight: 500;
  }
  
  .staff-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
  }
  
  .input-group {
    display: flex;
    gap: 12rpx;
    flex: 1;
  }
  
  .score-input,
  .people-input {
    flex: 1;
    height: 64rpx;
    background: #f7fafc;
    border: 2rpx solid #e2e8f0;
    border-radius: 12rpx;
    padding: 0 16rpx;
    font-size: 24rpx;
    color: #2d3748;
    transition: all 0.2s ease;
  }
  
  .score-input:focus,
  .people-input:focus {
    border-color: #667eea;
    background: #ffffff;
    box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
  }
  
  .send-btn {
    background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
    color: #ffffff;
    padding: 12rpx 24rpx;
    border-radius: 12rpx;
    font-size: 24rpx;
    font-weight: 600;
    border: none;
    box-shadow: 0 4rpx 12rpx rgba(66, 153, 225, 0.3);
    transition: all 0.2s ease;
    white-space: nowrap;
  }
  
  .send-btn:active {
    transform: scale(0.95);
    box-shadow: 0 2rpx 6rpx rgba(66, 153, 225, 0.4);
  }
  
  /* 添加员工按钮 */
  .add-staff-btn {
    margin-top: 24rpx;
    background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
    color: #ffffff;
    padding: 20rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    box-shadow: 0 6rpx 20rpx rgba(72, 187, 120, 0.3);
    transition: all 0.2s ease;
  }
  
  .add-staff-btn:active {
    transform: scale(0.98);
    box-shadow: 0 3rpx 12rpx rgba(72, 187, 120, 0.4);
  }
  
  .add-icon {
    font-size: 32rpx;
    font-weight: 700;
  }
  
  .add-text {
    font-size: 28rpx;
    font-weight: 600;
  }
  
  /* 模态框样式 */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4rpx);
  }
  
  .modal-dialog {
    background: #ffffff;
    border-radius: 20rpx;
    width: 85%;
    max-width: 600rpx;
    max-height: 80vh;
    overflow: hidden;
    box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
    animation: modalAppear 0.3s ease-out;
  }
  
  @keyframes modalAppear {
    from {
      opacity: 0;
      transform: scale(0.8) translateY(-50rpx);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
  
  .modal-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    padding: 24rpx 32rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .modal-title {
    font-size: 32rpx;
    font-weight: 600;
  }
  
  .modal-close {
    background: rgba(255, 255, 255, 0.2);
    color: #ffffff;
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    font-weight: 700;
    transition: all 0.2s ease;
    margin:0
  }
  
  .modal-close:active {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(0.9);
  }
  
  .modal-body {
    padding: 32rpx;
  }
  
  .form-group {
    margin-bottom: 24rpx;
  }
  
  .form-label {
    display: block;
    font-size: 26rpx;
    font-weight: 600;
    color: #2d3748;
    margin-bottom: 12rpx;
  }
  
  .form-input {
    width: 100%;
    height: 72rpx;
    background: #f7fafc;
    border: 2rpx solid #e2e8f0;
    border-radius: 12rpx;
    padding: 0 20rpx;
    font-size: 26rpx;
    color: #2d3748;
    transition: all 0.2s ease;
  }
  
  .form-input:focus {
    border-color: #667eea;
    background: #ffffff;
    box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
  }
  
  .picker-view {
    width: 100%;
    height: 72rpx;
    background: #f7fafc;
    border: 2rpx solid #e2e8f0;
    border-radius: 12rpx;
    padding: 0 20rpx;
    font-size: 26rpx;
    color: #2d3748;
    display: flex;
    align-items: center;
    transition: all 0.2s ease;
  }
  
  .picker-view:active {
    border-color: #667eea;
    background: #ffffff;
  }
  
  .modal-footer {
    padding: 24rpx 32rpx 32rpx;
    display: flex;
    gap: 16rpx;
  }
  
  .modal-btn {
    flex: 1;
    height: 72rpx;
    border-radius: 16rpx;
    font-size: 28rpx;
    font-weight: 600;
    border: none;
    transition: all 0.2s ease;
  }
  
  .cancel-btn {
    background: #e2e8f0;
    color: #4a5568;
  }
  
  .cancel-btn:active {
    background: #cbd5e0;
    transform: scale(0.98);
  }
  
  .confirm-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);
  }
  
  .confirm-btn:active {
    transform: scale(0.98);
    box-shadow: 0 2rpx 8rpx rgba(102, 126, 234, 0.4);
  }
  
  /* 响应式调整 */
  @media (max-width: 400px) {
    .content {
      padding: 24rpx 16rpx 60rpx;
    }
    
    .staff-list {
      padding: 20rpx;
    }
    
    .section-title {
      font-size: 28rpx;
    }
    
    .staff-actions {
      flex-direction: column;
      gap: 12rpx;
    }
    
    .input-group {
      width: 100%;
    }
    
    .send-btn {
      width: 100%;
    }
  }
  </style>
  
  