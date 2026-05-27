<template>
  <view class="page">
    <view class="header">
     
      <view class="subtitle">管理员工信息和权限</view>
    </view>

    <view class="content">
      <view class="section">
        <view class="section-header">
          <text class="section-title">管理员列表</text>
          <view class="header-actions">
            <text class="tag-count">共 {{ managers.length }} 人</text>
            <button v-if="managers.length > 0" class="clear-btn" @tap="clearAll">清空</button>
          </view>
        </view>
        
        <view class="manager-cards">
          <view v-for="(manager, index) in managers" :key="index" class="manager-card">
            <view class="manager-info">
              <text class="manager-name">{{ manager.name }}</text>
              <text class="manager-phone">{{ manager.phone }}</text>
              <text class="manager-no">{{ manager.no }}</text>
            </view>
            <button 
              v-if="manager.canDelete" 
              class="delete-btn" 
              @tap="deleteManager(index)"
            >
              删除
            </button>
          </view>
          
          <view v-if="managers.length === 0" class="empty-managers">
            <text class="empty-text">暂无管理员，请点击下方按钮添加</text>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">添加管理员</text>
        </view>
        
        <view class="add-manager-item">
          <view class="item-content" @tap="showAddModal = true">
            <view class="item-icon">👤</view>
            <view class="item-info">
              <text class="item-title">新增管理员</text>
              <text class="item-desc">添加新的管理员账户</text>
            </view>
          </view>
          <button class="add-btn" @tap="showAddModal = true">
            <text class="btn-icon">+</text>
          </button>
        </view>
      </view>
    </view>

    <!-- 添加管理员模态框 -->
    <view v-if="showAddModal" class="modal-overlay" @tap="closeModal">
      <view class="modal-dialog" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">添加管理员</text>
          <button class="modal-close" @tap="closeModal">×</button>
        </view>
        <view class="modal-body">
          <view class="form-group">
            <text class="form-label">用户名</text>
            <input class="form-input" v-model="newManager.name" placeholder="请输入用户名" />
          </view>
          <view class="form-group">
            <text class="form-label">联系方式</text>
            <input class="form-input" v-model="newManager.phone" placeholder="请输入联系方式" />
          </view>
          <view class="form-group">
            <text class="form-label">店铺编号</text>
            <input class="form-input" v-model="newManager.storeNo" placeholder="请输入店铺编号（可选）" />
          </view>
          <view class="form-group">
            <text class="form-label">银行卡号</text>
            <input class="form-input" v-model="newManager.bankCard" placeholder="请输入银行卡号（可选）" />
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn cancel-btn" @tap="closeModal">取消</button>
          <button class="modal-btn confirm-btn" @tap="addManager">确认添加</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

// 管理员列表数据
const managers = ref([
  { 
    name: '管理员A', 
    phone: '1523xxxxxxxx', 
    no: 'NO.1',
    canDelete: false
  },
  { 
    name: '管理员B', 
    phone: '1523xxxxxxxx', 
    no: 'NO.1',
    canDelete: false
  },
  { 
    name: '管理员C', 
    phone: '1523xxxxxxxx', 
    no: 'NO.2',
    canDelete: false
  },
  { 
    name: '管理员C', 
    phone: '1523xxxxxxxx', 
    no: 'NO.2',
    canDelete: true // 最后一个可以删除
  }
])

// 模态框显示状态
const showAddModal = ref(false)

// 新管理员数据
const newManager = ref({
  name: '',
  phone: '',
  storeNo: '',
  bankCard: ''
})

// 检查是否可以添加
const canAdd = computed(() => {
  return newManager.value.name.trim() && newManager.value.phone.trim()
})

// 删除管理员
const deleteManager = (index) => {
  const manager = managers.value[index]
  
  uni.showModal({
    title: '确认删除',
    content: `确定要删除管理员"${manager.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        managers.value.splice(index, 1)
        
        uni.showToast({
          title: '删除成功',
          icon: 'success',
          duration: 1500
        })
        
        // 震动反馈
        // uni.vibrateShort && uni.vibrateShort()
      }
    }
  })
}

// 添加管理员
const addManager = () => {
  // 验证必填字段
  if (!newManager.value.name.trim()) {
    uni.showToast({
      title: '请输入用户名',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  if (!newManager.value.phone.trim()) {
    uni.showToast({
      title: '请输入联系方式',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  // 检查重复用户名
  const isDuplicate = managers.value.some(manager => 
    manager.name === newManager.value.name.trim()
  )
  
  if (isDuplicate) {
    uni.showToast({
      title: '用户名已存在',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  // 生成店铺编号
  const storeNo = newManager.value.storeNo.trim() || `NO.${managers.value.length + 1}`
  
  // 添加新管理员
  managers.value.push({
    name: newManager.value.name.trim(),
    phone: newManager.value.phone.trim(),
    no: storeNo,
    canDelete: true
  })
  
  // 重置表单
//   resetForm()
  
  uni.showToast({
    title: `添加成功！共${managers.value.length}人`,
    icon: 'success',
    duration: 1500
  })
  
  showAddModal.value = false;
  // 成功震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 清空所有管理员
const clearAll = () => {
  if (managers.value.length === 0) return
  
  uni.showModal({
    title: '确认清空',
    content: `确定要清空所有 ${managers.value.length} 位管理员吗？`,
    success: (res) => {
      if (res.confirm) {
        managers.value = []
        uni.showToast({
          title: '已清空所有管理员',
          icon: 'success',
          duration: 1500
        })
        
        // 成功震动反馈
        // uni.vibrateShort && uni.vibrateShort()
      }
    }
  })
}

// 关闭模态框
const closeModal = () => {
  showAddModal.value = false
  newManager.value = {
    name: '',
    phone: '',
    storeNo: '',
    bankCard: ''
  }
}

// 验证手机号格式
const validatePhone = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

// 验证银行卡号格式
const validateBankCard = (bankCard) => {
  const cardRegex = /^\d{16,19}$/
  return cardRegex.test(bankCard)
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

.section {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.06);
  border: 1rpx solid rgba(0,0,0,0.04);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 2rpx solid #f1f5f9;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #2d3748;
}

.tag-count {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  padding: 6rpx 12rpx;
  border-radius: 16rpx;
  font-size: 20rpx;
  font-weight: 600;
}

.clear-btn {
  background: #e53e3e;
  color: #ffffff;
  padding: 6rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  font-weight: 600;
  border: none;
  transition: all 0.2s ease;
}

.clear-btn:active {
  background: #c53030;
  transform: scale(0.95);
}

/* 管理员卡片 */
.manager-cards {
  min-height: 120rpx;
  padding: 16rpx;
  background: #f8fafc;
  border-radius: 12rpx;
  border: 2rpx dashed #cbd5e0;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  align-items: flex-start;
  align-content: flex-start;

}

.manager-card {
  background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
  border: 1rpx solid #38b2ac;
  border-radius: 20rpx;
  padding: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  animation: tagAppear 0.3s ease-out;
  position: relative;
  box-sizing:border-box
}

@keyframes tagAppear {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.manager-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  flex: 1;
}

.manager-name {
  color: #2d3748;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.3;
}

.manager-phone {
  color: #4a5568;
  font-size: 22rpx;
  font-weight: 400;
}

.manager-no {
  color: #4a5568;
  font-size: 20rpx;
  font-weight: 400;
}

.delete-btn {
  background: #e53e3e;
  color: #ffffff;
  padding: 8rpx 16rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  font-weight: 600;
  border: none;
  transition: all 0.2s ease;
}

.delete-btn:active {
  background: #c53030;
  transform: scale(0.95);
}

.empty-managers {
  width: 100%;
  padding: 40rpx 20rpx;
  text-align: center;
  border: 2rpx dashed #cbd5e0;
  border-radius: 12rpx;
  background: rgba(203, 213, 224, 0.1);
}

.empty-text {
  color: #a0aec0;
  font-size: 24rpx;
  font-weight: 500;
}

/* 添加管理员项目 */
.add-manager-item {
  background: #ffffff;
  border: 2rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.3s ease;
}

.add-manager-item:active {
  background: #f7fafc;
  border-color: #cbd5e0;
}

.item-content {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex: 1;
}

.item-icon {
  font-size: 40rpx;
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
  border-radius: 50%;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.item-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #2d3748;
}

.item-desc {
  font-size: 22rpx;
  color: #718096;
  line-height: 1.3;
}

.add-btn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: #ffffff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(72, 187, 120, 0.3);
  transition: all 0.2s ease;
}

.add-btn:active {
  transform: scale(0.95);
  box-shadow: 0 2rpx 6rpx rgba(72, 187, 120, 0.4);
}

.btn-icon {
  font-size: 24rpx;
  font-weight: 700;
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
  margin:0;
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
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #667eea;
  background: #ffffff;
  box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
  outline: none;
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
  
  .section {
    padding: 20rpx;
  }
  
  .section-title {
    font-size: 28rpx;
  }
  
  .manager-info {
    gap: 2rpx;
  }
  
  .manager-name {
    font-size: 24rpx;
  }
  
  .manager-phone,
  .manager-no {
    font-size: 20rpx;
  }
}
</style>

