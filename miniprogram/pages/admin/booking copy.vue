<template>
  <view class="page">
    <view class="header">
      <view class="subtitle">管理客户预约信息</view>
    </view>
    
    <view class="content">
      <view class="time-section">
        <view class="section-header">
          <text class="section-title">时间安排</text>
          <view class="header-actions">
            <text class="total-count">共 {{ names.length }} 人</text>
            <button v-if="hasNames" class="edit-btn" @tap="toggleEditMode">
              {{ isEditMode ? '完成' : '编辑' }}
            </button>
          </view>
        </view>
        
        <view class="slot available">
          <view class="time-info">
            <text class="date">2025年 9月1日</text>
            <text class="time">9:00</text>
          </view>
          <button class="plus" @click="addName">
            <text class="btn-icon">+</text>
          </button>
        </view>
        
        <view class="slot booked">
          <view class="time-info">
            <text class="date">2025年 9月1日</text>
            <text class="time">9:00</text>
          </view>
          <button class="minus" @click="removeName">
            <text class="btn-icon">-</text>
          </button>
        </view>
        
        <view class="names-list" v-if="names.length > 0 || showAddInput">
          <view class="list-header">
            <text>预约客户</text>
            <view v-if="isEditMode" class="edit-actions">
              <button class="select-all-btn" @tap="toggleSelectAll">
                {{ selectedCount === names.length ? '取消全选' : '全选' }}
              </button>
            </view>
          </view>
          
          <view 
            class="name" 
            :class="{ 
              'edit-mode': isEditMode, 
              'selected': isEditMode && isNameSelected(i) 
            }"
            v-for="(n,i) in names" 
            :key="i"
            @tap="toggleNameSelection(i)"
          >
            <view v-if="isEditMode" class="checkbox">
              <text v-if="isNameSelected(i)" class="check-icon">✓</text>
            </view>
            <text class="name-icon">👤</text>
            <text class="name-text">{{ n }}</text>
            <text class="name-index">#{{ i + 1 }}</text>
          </view>
          
          <!-- 内联输入框 -->
          <view class="add-input-container" v-if="showAddInput">
            <view class="input-row">
              <text class="name-icon">➕</text>
              <input 
                class="inline-input" 
                v-model="newName" 
                placeholder="输入客户姓名（最多20字）"
                focus
                maxlength="20"
                @confirm="confirmAdd"
                @blur="handleInputBlur"
              />
              <view class="char-count">{{ newName.length }}/20</view>
              <view class="input-actions">
                <button class="btn-confirm-small" @tap="confirmAdd">✓</button>
                <button class="btn-cancel-small" @tap="cancelAdd">✕</button>
              </view>
            </view>
            
            <!-- 快速添加建议 -->
            <view class="quick-add" v-if="names.length < 10">
              <view class="quick-add-header">快速添加：</view>
              <view class="quick-add-tags">
                <button 
                  v-for="name in ['王先生', '李女士', '陈总', '刘经理', '张老板']" 
                  :key="name"
                  class="quick-tag" 
                  @tap="quickAdd(name)"
                  :class="{ disabled: names.includes(name) }"
                >
                  {{ name }}
                </button>
              </view>
            </view>
          </view>
        </view>
        
        <!-- 批量操作区域 -->
        <view v-if="isEditMode && selectedCount > 0" class="batch-actions">
          <view class="batch-info">
            <text class="selected-text">已选择 {{ selectedCount }} 位客户</text>
          </view>
          <button class="batch-delete-btn" @tap="deleteSelected">
            <text class="btn-icon">🗑️</text>
            <text>删除选中</text>
          </button>
      </view>
        
        <!-- 管理操作区域 -->
        <view class="management-actions" v-if="hasNames">
          <button class="clear-all-btn" @tap="clearAll">
            <text class="btn-icon">🧹</text>
            <text>清空全部</text>
          </button>
      </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

const names = ref(['张三', '李四', '王五'])
const showAddInput = ref(false)
const newName = ref('')
const selectedNames = ref([])
const isEditMode = ref(false)

// 计算属性
const hasNames = computed(() => names.value.length > 0)
const canRemove = computed(() => names.value.length > 0)
const selectedCount = computed(() => selectedNames.value.length)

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
  background: #f8fafc;
  border-radius: 32rpx 32rpx 0 0;
  padding: 32rpx 24rpx 60rpx;
  margin-top: -16rpx;
  position: relative;
  min-height: 70vh;
}

.time-section {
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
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

.edit-btn {
  background: #4299e1;
  color: #ffffff;
  padding: 8rpx 16rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: 600;
  border: none;
  transition: all 0.2s ease;
}

.edit-btn:active {
  background: #3182ce;
  transform: scale(0.95);
}

.slot { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 20rpx; 
  margin-bottom: 16rpx; 
  border-radius: 16rpx; 
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.slot.available {
  background: linear-gradient(135deg, #f0fff4 0%, #e6fffa 100%);
  border-color: #68d391;
}

.slot.booked {
  background: linear-gradient(135deg, #fffaf0 0%, #fef5e7 100%);
  border-color: #f6ad55;
}

.slot.danger-slot {
  background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
  border-color: #fc8181;
}

.time-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.date {
  font-size: 24rpx;
  color: #4a5568;
  font-weight: 500;
}

.time {
  font-size: 32rpx;
  font-weight: 700;
  color: #2d3748;
}

.plus, .minus { 
  width: 72rpx; 
  height: 72rpx; 
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  font-weight: 700;
  box-shadow: 0 6rpx 20rpx rgba(0,0,0,0.15);
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.plus {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: #ffffff;
}

.minus {
  background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
  color: #ffffff;
}

.plus:active, .minus:active { 
  transform: scale(0.92);
  box-shadow: 0 3rpx 12rpx rgba(0,0,0,0.2);
}

.btn-icon {
  font-size: 28rpx;
  font-weight: 700;
}

.danger { 
  background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%); 
  color: #ffffff; 
  border-radius: 16rpx; 
  padding: 12rpx 20rpx; 
  box-shadow: 0 6rpx 20rpx rgba(229, 62, 62, 0.3);
  display: flex;
  align-items: center;
  gap: 8rpx;
  border: none;
  font-weight: 600;
  transition: all 0.2s ease;
}

.danger:active {
  transform: scale(0.96);
  box-shadow: 0 3rpx 12rpx rgba(229, 62, 62, 0.4);
}

/* 名单列表 */
.names-list {
  margin: 24rpx 0;
  background: #f8fafc;
  border-radius: 16rpx;
  padding: 20rpx;
  border: 2rpx dashed #cbd5e0;
}

.list-header {
  font-size: 26rpx;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 16rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.edit-actions {
  display: flex;
  gap: 8rpx;
}

.select-all-btn {
  background: #e2e8f0;
  color: #4a5568;
  padding: 6rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  font-weight: 600;
  border: none;
  transition: all 0.2s ease;
}

.select-all-btn:active {
  background: #cbd5e0;
  transform: scale(0.95);
}

.name { 
  background: #ffffff; 
  padding: 16rpx 20rpx; 
  margin: 12rpx 0; 
  border-radius: 16rpx; 
  border: 1rpx solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 12rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
  transition: all 0.2s ease;
}

.name:active {
  transform: translateY(1rpx);
  box-shadow: 0 1rpx 4rpx rgba(0,0,0,0.08);
}

.name.edit-mode {
  cursor: pointer;
  transition: all 0.2s ease;
}

.name.selected {
  background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
  border-color: #38b2ac;
  transform: scale(1.02);
}

.checkbox {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid #cbd5e0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8rpx;
  transition: all 0.2s ease;
}

.name.selected .checkbox {
  background: #38b2ac;
  border-color: #38b2ac;
}

.check-icon {
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 700;
}

.name-icon {
  font-size: 24rpx;
}

.name-text {
  flex: 1;
  color: #2d3748;
  font-weight: 500;
  font-size: 26rpx;
}

.name-index {
  background: #edf2f7;
  color: #4a5568;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  font-weight: 600;
}

/* 内联输入框样式 */
.add-input-container {
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.input-row {
  background: linear-gradient(135deg, #f0fff4 0%, #e6fffa 100%);
  border: 2rpx solid #68d391;
  padding: 16rpx 20rpx;
  margin: 12rpx 0;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  box-shadow: 0 4rpx 12rpx rgba(104, 211, 145, 0.2);
}

.inline-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 26rpx;
  color: #2d3748;
  outline: none;
}

.inline-input::placeholder {
  color: #a0aec0;
}

.char-count {
  color: #a0aec0;
  font-size: 20rpx;
  font-weight: 500;
  white-space: nowrap;
}

.input-actions {
  display: flex;
  gap: 8rpx;
}

/* 快速添加样式 */
.quick-add {
  margin-top: 16rpx;
  padding: 16rpx;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12rpx;
  border: 1rpx dashed #cbd5e0;
}

.quick-add-header {
  font-size: 22rpx;
  color: #4a5568;
  font-weight: 600;
  margin-bottom: 12rpx;
}

.quick-add-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.quick-tag {
  background: linear-gradient(135deg, #f0fff4 0%, #e6fffa 100%);
  color: #2d3748;
  padding: 8rpx 12rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: 500;
  border: 1rpx solid #68d391;
  transition: all 0.2s ease;
}

.quick-tag:active {
  transform: scale(0.95);
  background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
}

.quick-tag.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.btn-confirm-small,
.btn-cancel-small {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  font-size: 24rpx;
  font-weight: 700;
  transition: all 0.2s ease;
}

.btn-confirm-small {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(72, 187, 120, 0.3);
}

.btn-confirm-small:active {
  transform: scale(0.9);
  box-shadow: 0 2rpx 6rpx rgba(72, 187, 120, 0.4);
}

.btn-cancel-small {
  background: #e2e8f0;
  color: #4a5568;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.btn-cancel-small:active {
  transform: scale(0.9);
  background: #cbd5e0;
}

/* 批量操作样式 */
.batch-actions {
  margin: 20rpx 0;
  padding: 16rpx 20rpx;
  background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
  border: 2rpx solid #fc8181;
  border-radius: 16rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  animation: slideDown 0.3s ease-out;
}

.batch-info {
  display: flex;
  flex-direction: column;
}

.selected-text {
  color: #2d3748;
  font-size: 24rpx;
  font-weight: 600;
}

.batch-delete-btn {
  background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%);
  color: #ffffff;
  padding: 12rpx 20rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  gap: 8rpx;
  transition: all 0.2s ease;
  box-shadow: 0 4rpx 12rpx rgba(229, 62, 62, 0.3);
}

.batch-delete-btn:active {
  transform: scale(0.95);
  box-shadow: 0 2rpx 6rpx rgba(229, 62, 62, 0.4);
}

/* 管理操作样式 */
.management-actions {
  margin: 20rpx 0;
  display: flex;
  justify-content: center;
}

.clear-all-btn {
  background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
  color: #ffffff;
  padding: 12rpx 24rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  gap: 8rpx;
  transition: all 0.2s ease;
  box-shadow: 0 4rpx 12rpx rgba(237, 137, 54, 0.3);
}

.clear-all-btn:active {
  transform: scale(0.95);
  box-shadow: 0 2rpx 6rpx rgba(237, 137, 54, 0.4);
}

/* 响应式调整 */
@media (max-width: 400px) {
  .content {
    padding: 24rpx 16rpx 60rpx;
  }
  
  .time-section {
    padding: 20rpx;
  }
  
  .section-title {
    font-size: 28rpx;
  }
  
  .input-actions {
    gap: 6rpx;
  }
  
  .btn-confirm-small,
  .btn-cancel-small {
    width: 48rpx;
    height: 48rpx;
    font-size: 20rpx;
  }
}
</style>

