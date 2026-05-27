<template>
  <view class="page">
    <view class="header">
     
      <view class="subtitle">创建和管理促销活动</view>
    </view>

    <view class="content">
      <!-- 活动信息输入区域 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">活动信息</text>
        </view>
        <view class="input-group">
          <view class="input-item">
            <text class="input-label">活动标题 *</text>
            <input 
              class="input-field"  
              v-model="activityTitle" 
              placeholder="请输入活动标题"
            
            />
            <view class="char-count">{{ activityTitle.length }}/50</view>
          </view>
          <view class="input-item">
            <text class="input-label">活动内容</text>
            <textarea 
              class="textarea-field" 
              v-model="activityContent" 
              placeholder="请输入活动内容描述（可选）"
              maxlength="200"
              auto-height
            />
            <view class="char-count">{{ activityContent.length }}/200</view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">已选活动</text>
          <view class="header-actions">
            <text class="tag-count">{{ tags.length }} 项</text>
            <button v-if="tags.length > 0" class="clear-btn" @tap="clearAll">清空</button>
          </view>
        </view>
      <view class="tags">
          <view v-for="(t,i) in tags" :key="t.id" class="tag">
            <text class="tag-text">{{ t.name }}</text>
            <text class="tag-desc">{{ t.desc }}</text>
            <text class="tag-close" @tap="remove(i)">×</text>
          </view>
          <view v-if="tags.length === 0" class="empty-tags">
            <text class="empty-text">暂无活动，请点击下方按钮添加</text>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">活动选择</text>
        </view>
        
        <view class="activity-item">
          <view class="item-content" @click="openPicker('物品选择')">
            <view class="item-icon">📦</view>
            <view class="item-info">
              <text class="item-title">物品选择</text>
              <text class="item-desc">选择活动相关的物品和奖品</text>
            </view>
          </view>
          <button class="add-btn" @click="openPicker('物品选择')">
            <text class="btn-icon">+</text>
          </button>
        </view>
        
        <view class="activity-item">
          <view class="item-content" @click="openPicker('人员选择')">
            <view class="item-icon">👥</view>
            <view class="item-info">
              <text class="item-title">人员选择</text>
              <text class="item-desc">选择活动参与人员或负责人</text>
            </view>
          </view>
          <button class="add-btn" @click="openPicker('人员选择')">
            <text class="btn-icon">+</text>
          </button>
      </view>
      </view>
    </view>

    <view class="footer">
      <button 
        class="publish-btn" 
        :class="{ loading: isPublishing, disabled: !canPublish }" 
        @tap="publish"
        :disabled="!canPublish"
      >
        <text v-if="!isPublishing" class="publish-icon"></text>
        <text v-else class="loading-spinner">⟳</text>
        <text class="publish-text">
          {{ isPublishing ? '发布中...' : '发布活动' }}
        </text>
      </button>
    </view>

    <view v-if="showModal" class="modal-overlay" @tap="closeModal">
      <view class="modal-dialog" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">{{ modalTitle }}</text>
          <button class="modal-close" @tap="closeModal">×</button>
        </view>
        <view class="modal-body">
          <view class="option-item" v-for="option in currentOptions" :key="option.id">
            <view class="option-left" @tap="toggleOption(option)">
              <image 
                v-if="option.image && modalTitle === '物品选择'" 
                class="option-image" 
                :src="option.image" 
                mode="aspectFill"
              />
              <view class="option-content">
                <text class="option-name">{{ option.name }}</text>
                <text v-if="option.desc" class="option-desc">{{ option.desc }}</text>
              </view>
            </view>
            <view class="option-right">
              <!-- 物品选择时显示数量输入 -->
              <view v-if="modalTitle === '物品选择' && isOptionSelected(option)" class="quantity-input" @tap.stop>
                <text class="quantity-label">数量:</text>
                <input 
                  type="number" 
                  class="quantity-field"
                  v-model="optionQuantities[option.id]"
                  placeholder="1"
                />
              </view>
              <checkbox 
                class="option-checkbox" 
                :checked="isOptionSelected(option)"
                @tap="toggleOption(option)"
              />
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <view class="selected-count" v-if="selectedOptions.length > 0">
            已选择 {{ selectedOptions.length }} 项
          </view>
          <button 
            class="modal-btn confirm-btn" 
            :class="{ disabled: selectedOptions.length === 0 }"
            @tap="confirm"
          >
            确认选择
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import cloudApi from '../../utils/cloudApi.js'

// 活动信息输入
const activityTitle = ref('')
const activityContent = ref('')

const tags = ref([])
const showModal = ref(false)
const modalTitle = ref('')
const selectedOptions = ref([])
const isPublishing = ref(false)

// 动态数据列表
const goodsList = ref([])
const userList = ref([])

// 加载物品列表
const loadGoodsList = async () => {
  try {
    const result = await cloudApi.getGoodsList()
    if (result && result.length > 0) {
      goodsList.value = result.map(item => ({
        id: item._id,
        name: item.itemName,
        image: item.itemImage || '',  // 物品图片
        // 过滤掉无效的描述值（false, null, undefined, 'false', 空字符串等）
        desc: (item.description && item.description !== 'false' && item.description !== false) 
              ? item.description 
              : ''
      }))
    }
    console.log('物品列表:', goodsList.value)
  } catch (error) {
    console.error('获取物品列表失败:', error)
  }
}

// 加载用户列表
const loadUserList = async () => {
  try {
    const result = await cloudApi.getUserList()
    if (result && result.length > 0) {
      userList.value = result.map(item => ({
        id: item._id,
        name: item.username || item.nickName || '未知用户',
        desc: `ID: ${item._id}${item.permission === 1 ? ' (超级管理员)' : item.permission === 2 ? ' (管理员)' : ''}`
      }))
    }
    console.log('用户列表:', userList.value)
  } catch (error) {
    console.error('获取用户列表失败:', error)
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadGoodsList()
  loadUserList()
})

const currentOptions = computed(() => {
  if (modalTitle.value === '物品选择') {
    return goodsList.value
  } else if (modalTitle.value === '人员选择') {
    return userList.value
  }
  return []
})

// 检查是否可以发布
const canPublish = computed(() => {
  return tags.value.length > 0 && !isPublishing.value
})

// 打开选择器
const openPicker = (title) => { 
  modalTitle.value = title
  selectedOptions.value = []
  showModal.value = true
  // 添加轻微震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 物品数量映射
const optionQuantities = ref({})

// 切换选项选择状态
const toggleOption = (option) => {
  const index = selectedOptions.value.findIndex(item => item.id === option.id)
  if (index > -1) {
    selectedOptions.value.splice(index, 1)
    // 移除数量记录
    delete optionQuantities.value[option.id]
  } else {
    selectedOptions.value.push(option)
    // 设置默认数量为1
    optionQuantities.value[option.id] = 1
  }
}

// 检查选项是否被选中
const isOptionSelected = (option) => {
  return selectedOptions.value.some(item => item.id === option.id)
}

// 确认选择
const confirm = () => { 
  if (selectedOptions.value.length === 0) {
    uni.showToast({
      title: '请至少选择一个选项',
      icon: 'none',
      duration: 2000
    })
    return
  }

  // 添加选中的选项到标签列表，避免重复
  selectedOptions.value.forEach(option => {
    const existingTag = tags.value.find(tag => tag.id === option.id)
    const quantity = parseInt(optionQuantities.value[option.id]) || 1
    
    if (!existingTag) {
      tags.value.push({
        id: option.id,
        name: option.name,
        desc: modalTitle.value === '物品选择' ? `数量: ${quantity}` : option.desc,
        category: modalTitle.value,
        quantity: quantity  // 保存数量信息
      })
    } else if (modalTitle.value === '物品选择') {
      // 如果已存在，更新数量
      existingTag.quantity = quantity
      existingTag.desc = `数量: ${quantity}`
    }
  })

  showModal.value = false
  selectedOptions.value = []
  optionQuantities.value = {}  // 清空数量记录
  
  uni.showToast({
    title: `已添加 ${selectedOptions.value.length || 1} 个活动`,
    icon: 'success',
    duration: 1500
  })
  
  // 成功震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 移除标签
const remove = (i) => {
  const removedTag = tags.value[i]
  tags.value.splice(i, 1)
  
  uni.showToast({
    title: `已移除 ${removedTag.name}`,
    icon: 'none',
    duration: 1000
  })
  
  // 轻微震动反馈
  // uni.vibrateShort && uni.vibrateShort()
}

// 清空所有标签
const clearAll = () => {
  if (tags.value.length === 0) return
  
  uni.showModal({
    title: '确认清空',
    content: `确定要清空所有 ${tags.value.length} 个活动吗？`,
    success: (res) => {
      if (res.confirm) {
        tags.value = []
        uni.showToast({
          title: '已清空所有活动',
          icon: 'success',
          duration: 1500
        })
      }
    }
  })
}

// 发布活动
const publish = async () => {
  if (!canPublish.value) return
  
  // 验证活动标题
  if (!activityTitle.value.trim()) {
    uni.showToast({
      title: '请输入活动标题',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  if (tags.value.length === 0) {
    uni.showToast({
      title: '请先添加活动内容',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  // 检查是否选择了物品和人员
  const selectedGoods = tags.value.filter(t => t.category === '物品选择')
  const selectedUsers = tags.value.filter(t => t.category === '人员选择')
  
  if (selectedGoods.length === 0) {
    uni.showToast({
      title: '请选择活动物品',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  if (selectedUsers.length === 0) {
    uni.showToast({
      title: '请选择目标用户',
      icon: 'none',
      duration: 2000
    })
    return
  }

  isPublishing.value = true
  
  try {
    // 构建接口参数
    const goodsIds = selectedGoods.map(g => g.id).join(',')
    const goodsSizes = selectedGoods.map(g => String(g.quantity || 1)).join(',')  // 使用用户设置的数量
    const targetUserIds = selectedUsers.map(u => u.id)
    
    const activityData = {
      title: activityTitle.value.trim(),
      content: activityContent.value.trim() || activityTitle.value.trim(),
      goodsList: goodsIds,
      goodsSizeList: goodsSizes,
      targetUsers: targetUserIds,
      shopId: 1 // 默认店铺ID
    }
    
    console.log('发布活动数据:', activityData)
    
    // 调用后端接口
    const result = await cloudApi.addDailyActivity(activityData)
    
    if (result && result.success !== false) {
      uni.showToast({
        title: '活动发布成功',
        icon: 'success',
        duration: 2000
      })
      
      // 发布成功后清空所有数据
      setTimeout(() => {
        activityTitle.value = ''
        activityContent.value = ''
        tags.value = []
      }, 2000)
      
      // 成功震动反馈
      // uni.vibrateShort && uni.vibrateShort()
    } else {
      throw new Error(result?.errMsg || '发布失败')
    }
    
  } catch (error) {
    console.error('发布活动失败:', error)
    uni.showToast({
      title: error.message || '发布失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    isPublishing.value = false
  }
}

// 关闭模态框
const closeModal = () => {
  showModal.value = false
  selectedOptions.value = []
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
  padding: 32rpx 24rpx 120rpx;
  margin-top: -16rpx;
  position: relative;
  min-height: 70vh;
}

/* 输入组样式 */
.input-group {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.input-item {
  position: relative;
}

.input-label {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 12rpx;
}

.input-field {
  width: 100%;
  height: 80rpx;
  background: #ffffff;
  border: 2rpx solid #e2e8f0;
  border-radius: 12rpx;
  padding: 0 20rpx;
  /* padding: 16rpx 20rpx; */
  font-size: 28rpx;
  color: #2d3748;
  /* transition: all 0.2s ease; */
  box-sizing: border-box;
}

.input-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3rpx rgba(102, 126, 234, 0.1);
}

.textarea-field {
  width: 100%;
  background: #ffffff;
  border: 2rpx solid #e2e8f0;
  border-radius: 12rpx;
  padding: 16rpx 20rpx;
  font-size: 28rpx;
  color: #2d3748;
  min-height: 120rpx;
  transition: all 0.2s ease;
  box-sizing: border-box;
  resize: none;
}

.textarea-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3rpx rgba(102, 126, 234, 0.1);
}

.char-count {
  position: absolute;
  bottom: 12rpx;
  right: 16rpx;
  font-size: 20rpx;
  color: #a0aec0;
  pointer-events: none;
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

/* 标签区域 */
.tags {
  min-height: 120rpx;
  padding: 16rpx;
  background: #f8fafc;
  border-radius: 16rpx;
  border: 2rpx dashed #cbd5e0;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  align-items: flex-start;
  align-content: flex-start;
}

.tag {
  background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
  border: 1rpx solid #38b2ac;
  border-radius: 20rpx;
  padding: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  animation: tagAppear 0.3s ease-out;
  position: relative;
  min-width: 200rpx;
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

.tag-text {
  color: #2d3748;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.3;
}

.tag-desc {
  color: #4a5568;
  font-size: 20rpx;
  font-weight: 400;
  line-height: 1.2;
}

.tag-close {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  color: #e53e3e;
  font-size: 20rpx;
  font-weight: 700;
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  background: rgba(229, 62, 62, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.tag-close:active {
  background: #e53e3e;
  color: #ffffff;
  transform: scale(0.9);
}

.empty-tags {
  width: 100%;
  text-align: center;
  padding: 40rpx 0;
}

.empty-text {
  color: #a0aec0;
  font-size: 26rpx;
}

/* 活动项目 */
.activity-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #f8fafc;
  border-radius: 16rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid #e2e8f0;
  transition: all 0.3s ease;
}

.activity-item:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1);
}

.item-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.item-icon {
  width: 80rpx;
  height: 80rpx;
  background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.item-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #2d3748;
}

.item-desc {
  font-size: 22rpx;
  color: #718096;
}

.add-btn {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: #ffffff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 20rpx rgba(72, 187, 120, 0.3);
  transition: all 0.2s ease;
}

.add-btn:active {
  transform: scale(0.9);
  box-shadow: 0 3rpx 12rpx rgba(72, 187, 120, 0.4);
}

.btn-icon {
  font-size: 32rpx;
  font-weight: 300;
}

/* 底部发布按钮 */
.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx;
  background: rgba(248, 250, 252, 0.95);
  backdrop-filter: blur(10rpx);
  border-top: 1rpx solid #e2e8f0;
}

.publish-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 8rpx 25rpx rgba(102, 126, 234, 0.4);
  transition: all 0.2s ease;
}

.publish-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 15rpx rgba(102, 126, 234, 0.5);
}

.publish-btn.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.publish-btn.loading {
  pointer-events: none;
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.publish-icon {
  font-size: 32rpx;
}

.publish-text {
  font-size: 30rpx;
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
  width: 600rpx;
  max-width: 90vw;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
  animation: modalShow 0.3s ease-out;
}

@keyframes modalShow {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.modal-header {

  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 2rpx solid #f1f5f9;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #2d3748;
}

.modal-close {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #f1f5f9;
  color: #4a5568;
  border: none;
  font-size: 28rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  margin: 0;
}

.modal-close:active {
  background: #e2e8f0;
  transform: scale(0.9);
}

.modal-body {
  max-height: 400rpx;
  overflow-y: auto;
  padding: 24rpx 32rpx;
}

.option-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.option-item:last-child {
  border-bottom: none;
}

.option-left {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.option-image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 12rpx;
  background: #f1f5f9;
  flex-shrink: 0;
}

.option-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.option-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.option-name {
  font-size: 28rpx;
  color: #2d3748;
  font-weight: 600;
}

.option-desc {
  font-size: 22rpx;
  color: #718096;
  line-height: 1.3;
}

.option-checkbox {
  transform: scale(1.2);
}

/* 数量输入样式 */
.quantity-input {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: #f7fafc;
  border-radius: 8rpx;
  padding: 6rpx 12rpx;
}

.quantity-label {
  font-size: 22rpx;
  color: #718096;
}

.quantity-field {
  width: 80rpx;
  height: 48rpx;
  text-align: center;
  font-size: 26rpx;
  color: #2d3748;
  font-weight: 600;
  background: #ffffff;
  border: 2rpx solid #e2e8f0;
  border-radius: 6rpx;
}

.modal-footer {
  padding: 24rpx 32rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.selected-count {
  text-align: center;
  font-size: 24rpx;
  color: #667eea;
  font-weight: 600;
}

.modal-btn {
  width: 100%;
  padding: 20rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 600;
  border: none;
  transition: all 0.2s ease;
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

.modal-btn.disabled {
  opacity: 0.5;
  pointer-events: none;
}

/* 响应式调整 */
@media (max-width: 400px) {
  .content {
    padding: 24rpx 16rpx 120rpx;
  }
  
  .section {
    padding: 20rpx;
  }
  
  .modal-dialog {
    margin: 0 20rpx;
  }
}
</style>


