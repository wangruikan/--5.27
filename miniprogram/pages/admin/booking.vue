<template>
  <view class="page">
    <view class="header">
     
      <view class="subtitle">管理客户预约信息</view>
    </view>
    
    <view class="content">
      <view class="section">
        <view class="section-header">
          <text class="section-title">预约列表</text>
          <view class="header-actions">
            <text class="tag-count">共 {{ bookingSlots.length }} 个时段</text>
            <!-- <button class="add-slot-btn" @tap="addTimeSlot">
              <text class="btn-icon">+</text>
              <text>新增</text>
            </button> -->
          </view>
        </view>
        
        <view class="booking-list">
          <view 
            v-for="(slot, index) in bookingSlots" 
            :key="index" 
            class="booking-item"
            :class="{ expanded: slot.expanded }"
          >
            <view class="item-header" @tap="toggleSlot(index)">
              <view class="time-info">
                <text class="date">{{ slot.date }}</text>
                <text class="time">{{ slot.time }}</text>
              </view>
              <view class="slot-status">
                <text class="people-count">{{ slot.session }}</text>
                <text class="people-count">{{ slot.customers.length }}人</text>
                <view class="expand-btn" :class="{ rotated: slot.expanded }">
                  <text class="expand-icon">▼</text>
                </view>
              </view>
            </view>
            
            <view v-if="slot.expanded" class="item-content">
              <view class="customer-list" v-if="slot.customers.length > 0">
                <view 
                  v-for="(customer, customerIndex) in slot.customers" 
                  :key="customer.bookingId || customerIndex"
                  class="customer-item"
                >
                  <text class="customer-icon">👤</text>
                  <text class="customer-name">{{ customer.name }}</text>
                  <text class="customer-index">#{{ customerIndex + 1 }}</text>
                </view>
              </view>
              <view v-else class="empty-customers">
                <text class="empty-text">暂无预约客户</text>
              </view>
              
              <view class="slot-actions">
                <!-- <button class="action-btn add-customer-btn" @tap="addCustomer(index)">
                  <text class="btn-icon">👤</text>
                  <text>添加客户</text>
                </button>
                <button class="action-btn edit-slot-btn" @tap="editSlot(index)">
                  <text class="btn-icon">✏️</text>
                  <text>编辑时段</text>
                </button> -->
                <button class="action-btn delete-slot-btn" @tap="deleteSlot(index)">
        
                  <text>删除</text>
                </button>
              </view>
            </view>
          </view>
          
          <view v-if="bookingSlots.length === 0" class="empty-slots">
            <text class="empty-text">暂无预约记录</text>
      </view>
      </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import cloudApi from '../../utils/cloudApi.js'

// 预约时段数据
const bookingSlots = ref([])
const isLoading = ref(false)

// 加载预约数据
const loadBookings = async () => {
  isLoading.value = true
  try {
    const result = await cloudApi.getAdminBookings()
    if (result && Array.isArray(result)) {
      bookingSlots.value = result.map(slot => ({
        ...slot,
        expanded: false
      }))
    }
    console.log('预约数据:', bookingSlots.value)
  } catch (error) {
    console.error('获取预约列表失败:', error)
    uni.showToast({
      title: '获取预约列表失败',
      icon: 'none'
    })
  } finally {
    isLoading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadBookings()
})

const names = ref([])
const showAddInput = ref(false)
const newName = ref('')
const selectedNames = ref([])
const isEditMode = ref(false)

// 计算属性
const hasNames = computed(() => names.value.length > 0)
const canRemove = computed(() => names.value.length > 0)
const selectedCount = computed(() => selectedNames.value.length)

// 展开收缩时段
const toggleSlot = (index) => {
  bookingSlots.value[index].expanded = !bookingSlots.value[index].expanded
  
  // 震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 添加新时段
const addTimeSlot = () => {
  const newSlot = {
    id: Date.now(),
    date: '2025年9月1日',
    time: '15:00',
    customers: [],
    expanded: true
  }
  
  bookingSlots.value.push(newSlot)
  
  uni.showToast({
    title: '添加时段成功',
    icon: 'success',
    duration: 1500
  })
  
  // 震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 添加客户到指定时段
const addCustomer = (slotIndex) => {
  uni.showModal({
    title: '添加客户',
    content: '请输入客户姓名',
    editable: true,
    placeholderText: '客户姓名',
    success: (res) => {
      if (res.confirm && res.content) {
        const customerName = res.content.trim()
        if (customerName) {
          bookingSlots.value[slotIndex].customers.push(customerName)
          
          uni.showToast({
            title: '添加客户成功',
            icon: 'success',
            duration: 1500
          })
          
          // 震动反馈
          // uni.vibrateShort && uni.vibrateShort()
        }
      }
    }
  })
}

// 编辑时段
const editSlot = (index) => {
  uni.showToast({
    title: '编辑功能开发中',
    icon: 'none',
    duration: 1500
  })
}

// 删除时段
const deleteSlot = async (index) => {
  const slot = bookingSlots.value[index]
  
  uni.showModal({
    title: '确认删除',
    content: `确定要删除 ${slot.date} ${slot.time} 的预约时段吗？这将删除该时段的所有预约（共${slot.customers.length}人）`,
    success: async (res) => {
      if (res.confirm) {
        try {
          // 获取该时段所有客户的预约ID
          const bookingIds = slot.customers.map(customer => customer.bookingId)
          
          uni.showLoading({ title: '删除中...' })
          
          // 调用后端批量删除
          await cloudApi.batchDeleteBookings(bookingIds)
          
          uni.hideLoading()
          
          // 从列表中移除
          bookingSlots.value.splice(index, 1)
          
          uni.showToast({
            title: '删除成功',
            icon: 'success',
            duration: 1500
          })
          
          // 震动反馈
          // uni.vibrateShort && uni.vibrateShort()
        } catch (error) {
          uni.hideLoading()
          console.error('删除失败:', error)
          uni.showToast({
            title: error.errMsg || '删除失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

// 添加客户
const addName = () => {
  if (showAddInput.value) {
    // 如果已经显示输入框，聚焦到输入框
    return
  }
  showAddInput.value = true
  newName.value = ''
  // 轻微震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 确认添加
const confirmAdd = () => {
  const trimmedName = newName.value.trim()
  
  if (!trimmedName) {
    uni.showToast({
      title: '请输入客户姓名',
      icon: 'none',
      duration: 2000
    })
    return
  }

  // 检查重复姓名
  if (names.value.includes(trimmedName)) {
    uni.showToast({
      title: '客户已存在',
      icon: 'none',
      duration: 2000
    })
    return
  }

  // 添加客户
  names.value.push(trimmedName)
  showAddInput.value = false
  newName.value = ''
  
  uni.showToast({
    title: `添加成功！共${names.value.length}人`,
    icon: 'success',
    duration: 1500
  })
  
  // 成功震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 取消添加
const cancelAdd = () => {
  showAddInput.value = false
  newName.value = ''
  // 轻微震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 输入框失焦处理
const handleInputBlur = () => {
  setTimeout(() => {
    if (newName.value.trim() === '') {
      showAddInput.value = false
    }
  }, 150)
}

// 移除最后一个客户
const removeName = () => {
  if (!canRemove.value) {
    uni.showToast({
      title: '暂无客户可移除',
      icon: 'none',
      duration: 1500
    })
    return
  }

  const removedName = names.value.pop()
  uni.showToast({
    title: `已移除 ${removedName}`,
    icon: 'success',
    duration: 1500
  })
  
  // 成功震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 切换编辑模式
const toggleEditMode = () => {
  if (!hasNames.value) {
    uni.showToast({
      title: '暂无客户可编辑',
      icon: 'none',
      duration: 1500
    })
    return
  }

  isEditMode.value = !isEditMode.value
  selectedNames.value = []
  
  uni.showToast({
    title: isEditMode.value ? '进入编辑模式' : '退出编辑模式',
    icon: 'none',
    duration: 1000
  })
}

// 切换客户选择状态
const toggleNameSelection = (index) => {
  if (!isEditMode.value) return
  
  const selectedIndex = selectedNames.value.indexOf(index)
  if (selectedIndex > -1) {
    selectedNames.value.splice(selectedIndex, 1)
  } else {
    selectedNames.value.push(index)
  }
}

// 检查客户是否被选中
const isNameSelected = (index) => {
  return selectedNames.value.includes(index)
}

// 全选/取消全选
const toggleSelectAll = () => {
  if (selectedNames.value.length === names.value.length) {
    selectedNames.value = []
  } else {
    selectedNames.value = names.value.map((_, index) => index)
  }
}

// 批量删除选中的客户
const deleteSelected = () => {
  if (selectedCount.value === 0) {
    uni.showToast({
      title: '请选择要删除的客户',
      icon: 'none',
      duration: 1500
    })
    return
  }

  uni.showModal({
    title: '确认删除',
    content: `确定要删除选中的 ${selectedCount.value} 位客户吗？`,
    success: (res) => {
      if (res.confirm) {
        // 按索引从大到小排序，避免删除时索引错乱
        const sortedIndexes = [...selectedNames.value].sort((a, b) => b - a)
        
        sortedIndexes.forEach(index => {
          names.value.splice(index, 1)
        })
        
        selectedNames.value = []
        isEditMode.value = false
        
        uni.showToast({
          title: `已删除 ${selectedCount.value} 位客户`,
          icon: 'success',
          duration: 1500
        })
        
        // 成功震动反馈
        // uni.vibrateShort && uni.vibrateShort()
      }
    }
  })
}

// 清空所有客户
const clearAll = () => {
  if (!hasNames.value) {
    uni.showToast({
      title: '暂无客户可清空',
      icon: 'none',
      duration: 1500
    })
    return
  }

  uni.showModal({
    title: '确认清空',
    content: `确定要清空所有 ${names.value.length} 位客户吗？`,
    success: (res) => {
      if (res.confirm) {
        names.value = []
        selectedNames.value = []
        isEditMode.value = false
        
        uni.showToast({
          title: '已清空所有客户',
          icon: 'success',
          duration: 1500
        })
        
        // 成功震动反馈
        // uni.vibrateShort && uni.vibrateShort()
      }
    }
  })
}

// 快速添加预设客户
const quickAdd = (name) => {
  if (names.value.includes(name)) {
    uni.showToast({
      title: '客户已存在',
      icon: 'none',
      duration: 1000
    })
    return
  }

  names.value.push(name)
  uni.showToast({
    title: '快速添加成功',
    icon: 'success',
    duration: 1000
  })
  
  // 成功震动反馈
  // uni.vibrateShort && uni.vibrateShort()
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
  /* background: #f8fafc; */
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
  margin-bottom: 24rpx;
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

.add-slot-btn {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: #ffffff;
  padding: 8rpx 16rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  gap: 6rpx;
  transition: all 0.2s ease;
  box-shadow: 0 4rpx 12rpx rgba(72, 187, 120, 0.3);
}

.add-slot-btn:active {
  background: linear-gradient(135deg, #38a169 0%, #2f855a 100%);
  transform: scale(0.95);
}

/* 预约列表样式 */
.booking-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.booking-item {
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  border-radius: 16rpx;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}

.booking-item.expanded {
  box-shadow: 0 8rpx 25rpx rgba(0,0,0,0.1);
  border-color: #667eea;
}

.item-header {
  padding: 20rpx 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.item-header:active {
  background: #f8fafc;
}

.time-info {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.date {
  font-size: 22rpx;
  color: #718096;
  font-weight: 500;
}

.time {
  font-size: 28rpx;
  font-weight: 600;
  color: #2d3748;
}

.slot-status {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.people-count {
  background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
  color: #2d3748;
  padding: 6rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  font-weight: 600;
  border: 1rpx solid #38b2ac;
}

.expand-btn {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.expand-btn.rotated {
  transform: rotate(180deg);
}

.expand-icon {
  font-size: 20rpx;
  color: #4a5568;
  font-weight: 600;
}

/* 展开内容样式 */
.item-content {
  padding: 0 24rpx 20rpx;
  border-top: 1rpx solid #f1f5f9;
  background: #f8fafc;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.customer-list {
  margin: 16rpx 0;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.customer-item {
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  border-radius: 12rpx;
  padding: 12rpx 16rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.customer-icon {
  font-size: 20rpx;
}

.customer-name {
  flex: 1;
  font-size: 24rpx;
  color: #2d3748;
  font-weight: 500;
}

.customer-index {
  background: #edf2f7;
  color: #4a5568;
  padding: 4rpx 8rpx;
  border-radius: 8rpx;
  font-size: 18rpx;
  font-weight: 600;
}

.empty-customers {
  padding: 24rpx 0;
  text-align: center;
}

.empty-text {
  color: #a0aec0;
  font-size: 24rpx;
}

.empty-slots {
  padding: 60rpx 0;
  text-align: center;
}

/* 操作按钮样式 */
.slot-actions {
  margin-top: 16rpx;
  display: flex;
  gap: 12rpx;
  justify-content: space-between;
}

.action-btn {
  flex: 1;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  transition: all 0.2s ease;
}

.add-customer-btn {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: #ffffff;
  box-shadow: 0 2rpx 8rpx rgba(72, 187, 120, 0.3);
}

.add-customer-btn:active {
  transform: scale(0.95);
  box-shadow: 0 1rpx 4rpx rgba(72, 187, 120, 0.4);
}

.edit-slot-btn {
  background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
  color: #ffffff;
  box-shadow: 0 2rpx 8rpx rgba(66, 153, 225, 0.3);
}

.edit-slot-btn:active {
  transform: scale(0.95);
  box-shadow: 0 1rpx 4rpx rgba(66, 153, 225, 0.4);
}

.delete-slot-btn {
  background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%);
  color: #ffffff;
  box-shadow: 0 2rpx 8rpx rgba(229, 62, 62, 0.3);
}

.delete-slot-btn:active {
  transform: scale(0.95);
  box-shadow: 0 1rpx 4rpx rgba(229, 62, 62, 0.4);
}

.btn-icon {
  font-size: 18rpx;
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
  
  .slot-actions {
    flex-direction: column;
    gap: 8rpx;
  }
  
  .action-btn {
    font-size: 20rpx;
    padding: 10rpx 12rpx;
  }
}
</style>

