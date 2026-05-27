<template>
  <view class="page">
    <view class="grid">
      <view v-for="(p, i) in products" :key="p._id || i" class="card">
        <view class="image-container">
          <image :src="p.img || defaultImg" class="cover" mode="aspectFill" @error="onImageError"></image>
        </view>
        <view class="meta">
          <text class="name">{{ p.name }}</text>
          <text class="price">{{ p.price }}积分</text>
        </view>
        <view class="btn">
          <button class="edit" @tap="showEditModal(p)" hover-class="btn-press">
            编辑
          </button>
          <button class="danger" @tap="remove(p)" hover-class="btn-press">
            删除
          </button>
        </view>
        <view class="switch-row">
          <switch
            class="switch"
            :checked="p.on"
            @change="(e) => toggle(p, e.detail.value)" />
        </view>
      </view>
      <view class="card create" @click="showCreateModal">
        <view class="plus">+</view>
        <text>创建</text>
      </view>
    </view>
    
    <!-- 创建/编辑商品弹窗 -->
    <view v-if="showModal" class="modal-mask" @click="closeModal">
      <view class="modal" @click.stop>
        <view class="modal-title">{{ isEdit ? '编辑商品' : '创建商品' }}</view>
        <view class="modal-body">
          <view class="form-item">
            <text class="label">商品图片</text>
            <view class="image-picker" @click="chooseImage">
              <image v-if="formData.imageUrl" :src="formData.imageUrl" class="preview-img" mode="aspectFill" />
              <view v-else class="upload-placeholder">
                <text class="upload-icon">+</text>
                <text class="upload-text">点击上传</text>
              </view>
            </view>
          </view>
          <view class="form-item">
            <text class="label">商品名称</text>
            <input v-model="formData.name" placeholder="请输入商品名称" class="input" />
          </view>
          <view class="form-item">
            <text class="label">所需积分</text>
            <input v-model="formData.pointsRequired" type="number" placeholder="请输入所需积分" class="input" />
          </view>
        </view>
        <view class="modal-footer">
          <button class="btn-cancel" @click="closeModal">取消</button>
          <button class="btn-confirm" @click="submitForm">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { shopAdminApi } from "../../api/index.js";

const defaultImg = "/static/character/club_queen.png";
const products = ref([]);
const showModal = ref(false);
const isEdit = ref(false);
const currentItem = ref(null);
const formData = ref({
  name: '',
  description: '',
  pointsRequired: '',
  imageUrl: ''
});

onLoad(() => {
  console.log("商城管理页面加载完成");
  loadProducts();
});

// 加载商品列表
const loadProducts = async () => {
  try {
    uni.showLoading({ title: '加载中...' });
    const data = await shopAdminApi.getShopList();
    console.log('商品列表:', data);
    
    // 映射数据格式
    products.value = (data || []).map(item => ({
      _id: item._id,
      goodsId: item.goodsId,
      name: item.name || item.itemName || '未知商品',
      price: item.price || 0,
      img: item.imageUrl || item.itemImage || item.image || defaultImg,
      on: item.isActive === true || item.isActive === undefined, // 明确判断
      description: item.description || ''
    }));
    console.log('映射后商品列表:', products.value);
    
    uni.hideLoading();
  } catch (error) {
    console.error('加载商品失败:', error);
    uni.hideLoading();
    uni.showToast({ title: '加载失败', icon: 'none' });
  }
};

// 切换商品上下架状态
const toggle = async (item, value) => {
  try {
    console.log(`切换商品状态:`, item._id, value);
    await shopAdminApi.updateItem(item._id, { 
      isActive: value,
      price: item.price  // 后端要求price必填
    });
    item.on = value;
    uni.showToast({ title: value ? '已上架' : '已下架', icon: 'success' });
  } catch (error) {
    console.error('切换状态失败:', error);
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
};

// 删除商品
const remove = async (item) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除"${item.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          uni.showLoading({ title: '删除中...' });
          await shopAdminApi.deleteItem(item._id);
          // 从列表中移除
          const index = products.value.findIndex(p => p._id === item._id);
          if (index > -1) {
            products.value.splice(index, 1);
          }
          uni.hideLoading();
          uni.showToast({ title: '删除成功', icon: 'success' });
        } catch (error) {
          console.error('删除失败:', error);
          uni.hideLoading();
          uni.showToast({ title: '删除失败', icon: 'none' });
        }
      }
    }
  });
};

// 显示创建弹窗
const showCreateModal = () => {
  isEdit.value = false;
  currentItem.value = null;
  formData.value = {
    name: '',
    description: '',
    pointsRequired: '',
    imageUrl: ''
  };
  showModal.value = true;
};

// 显示编辑弹窗
const showEditModal = (item) => {
  isEdit.value = true;
  currentItem.value = item;
  formData.value = {
    name: item.name || '',
    description: item.description || '',
    pointsRequired: String(item.price || ''),
    imageUrl: item.img || ''
  };
  showModal.value = true;
};

// 选择图片
const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0];
      uni.showLoading({ title: '上传中...' });
      
      try {
        // 上传到云存储
        const cloudPath = `goods/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
        
        // 使用 Promise 包装 wx.cloud.uploadFile
        const uploadRes = await new Promise((resolve, reject) => {
          wx.cloud.uploadFile({
            cloudPath: cloudPath,
            filePath: tempFilePath,
            success: resolve,
            fail: reject
          });
        });
        
        console.log('上传结果:', uploadRes);
        
        // 保存fileID（永久有效），不是临时URL
        formData.value.imageUrl = uploadRes.fileID;
        console.log('保存的fileID:', uploadRes.fileID);
        uni.hideLoading();
        uni.showToast({ title: '上传成功', icon: 'success' });
      } catch (error) {
        console.error('上传失败:', error);
        uni.hideLoading();
        uni.showToast({ title: '上传失败: ' + (error.errMsg || error.message || '未知错误'), icon: 'none' });
      }
    },
    fail: (err) => {
      console.error('选择图片失败:', err);
    }
  });
};

// 关闭弹窗
const closeModal = () => {
  showModal.value = false;
};

// 提交表单
const submitForm = async () => {
  if (!formData.value.name) {
    uni.showToast({ title: '请输入商品名称', icon: 'none' });
    return;
  }
  if (!formData.value.pointsRequired) {
    uni.showToast({ title: '请输入所需积分', icon: 'none' });
    return;
  }
  
  try {
    uni.showLoading({ title: '保存中...' });
    
    const params = {
      name: formData.value.name,
      description: formData.value.description,
      price: parseInt(formData.value.pointsRequired),
      imageUrl: formData.value.imageUrl // 直接传递，不转换
    };
    
    console.log('提交的参数:', params);
    console.log('formData.imageUrl:', formData.value.imageUrl);
    
    const isEditing = isEdit.value && currentItem.value;
    if (isEditing) {
      // 更新商品
      await shopAdminApi.updateItem(currentItem.value._id, params);
    } else {
      // 创建商品
      await shopAdminApi.addItem(params);
    }
    
    uni.hideLoading();
    closeModal();
    await loadProducts(); // 刷新列表
    uni.showToast({ title: isEditing ? '更新成功' : '创建成功', icon: 'success' });
  } catch (error) {
    console.error('保存失败:', error);
    uni.hideLoading();
    uni.showToast({ title: error.message || '保存失败', icon: 'none' });
  }
};

const onImageError = (e) => {
  console.error("图片加载失败:", e);
};
</script>

<style scoped>
.page {
  padding:16rpx 24rpx;
  background: linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%);
  min-height: 100vh;
}

.title {
  text-align: center;
  color: #2d3748;
  margin: 32rpx 0 40rpx;
  font-size: 40rpx;
  font-weight: 700;
  position: relative;
}
.btn{
  margin-top: 80rpx;
}
.title::after {
  content: '';
  position: absolute;
  bottom: -12rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 60rpx;
  height: 4rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2rpx;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  grid-template-columns: 1fr 1fr;
  gap: 24rpx;
  margin-top: 20rpx;
}

.card {
  width: 43%;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 16rpx;
  position: relative;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
  border: 1rpx solid rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.card:active {
  transform: translateY(2rpx) scale(0.99);
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.12);
}

.image-container {
  width: 100%;
  height: 320rpx;
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  background: #f1f5f9;
}

.cover {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
  object-fit: cover; /* 兜底，配合 mode="aspectFill" 防止变形 */
  transition: transform 0.2s ease;
  background-color: #e2e8f0;
}

.meta {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 4rpx 8rpx;
  color: #666;
}

.name {
  font-weight: 600;
  color: #1a202c;
  font-size: 26rpx;
  line-height: 1.4;
}

.price {
  color: #e53e3e;
  font-weight: 700;
  font-size: 24rpx;
}

.btn {
  display: flex;
  gap: 12rpx;
  margin-top: 12rpx;
}

.edit {
  flex: 1;
  background: #667eea;
  color: #ffffff;
  border-radius: 12rpx;
  padding: 12rpx 0;
  font-size: 24rpx;
  font-weight: 500;
  border: none;
  box-shadow: 0 2rpx 8rpx rgba(102, 126, 234, 0.25);
  transition: all 0.2s ease;
}

.edit:active {
  transform: scale(0.96);
  background: #5a67d8;
}

.danger {
  flex: 1;
  background: #e53e3e;
  color: #ffffff;
  border-radius: 12rpx;
  padding: 12rpx 0;
  font-size: 24rpx;
  font-weight: 500;
  border: none;
  box-shadow: 0 2rpx 8rpx rgba(229, 62, 62, 0.25);
  transition: all 0.2s ease;
}

.danger:active {
  transform: scale(0.96);
  background: #c53030;
}

.switch-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 8rpx;
}

.switch-row .switch {
  transform: scale(0.85);
}

.btn-press {
  opacity: 0.85;
}

.create {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border: 2rpx dashed #cbd5e0;
  border-radius: 16rpx;
  min-height: 280rpx;
  transition: all 0.2s ease;
  position: relative;
}

.create:active {
  transform: scale(0.98);
  border-color: #667eea;
  background: #f8fafc;
}

.create .plus {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  font-weight: 300;
  margin-bottom: 12rpx;
  box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);
  transition: all 0.2s ease;
}

.create:active .plus {
  transform: scale(0.92);
  box-shadow: 0 2rpx 8rpx rgba(102, 126, 234, 0.4);
}

.create text {
  color: #4a5568;
  font-size: 24rpx;
  font-weight: 500;
}

/* 悬停效果优化 */
.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 16rpx;
  pointer-events: none;
}

.card:active::before {
  opacity: 1;
}

/* 微妙的状态指示 */
.switch::after {
  content: '';
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #48bb78;
  opacity: 0;
  transition: opacity 0.3s ease;
  box-shadow: 0 0 0 3rpx rgba(72, 187, 120, 0.2);
}

/* 响应式调整 */
@media (max-width: 400px) {
  .grid {
    grid-template-columns: 1fr;
    gap: 20rpx;
  }
  
  .page {
    padding: 16rpx;
  }
  
  .title {
    font-size: 36rpx;
  }
}

/* 弹窗样式 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.modal {
  width: 85%;
  max-height: 80vh;
  background: #fff;
  border-radius: 16rpx;
  overflow: visible;
}

.modal-title {
  text-align: center;
  padding: 30rpx;
  font-size: 32rpx;
  font-weight: bold;
  border-bottom: 1rpx solid #eee;
  color: #333;
}

.modal-body {
  padding: 30rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-item .label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  font-weight: 500;
}

.form-item .input {
  width: 100%;
  height: 80rpx;
  border: 2rpx solid #ddd;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  background: #f9f9f9;
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #eee;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  height: 90rpx;
  line-height: 90rpx;
  text-align: center;
  font-size: 30rpx;
  border: none;
  border-radius: 0;
  margin: 0;
  padding: 0;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
  border-radius: 0 0 0 16rpx;
}

.btn-confirm {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 0 0 16rpx 0;
}

/* 图片上传样式 */
.image-picker {
  width: 200rpx;
  height: 200rpx;
  border: 2rpx dashed #ddd;
  border-radius: 12rpx;
  overflow: hidden;
  background: #f9f9f9;
}

.preview-img {
  width: 100%;
  height: 100%;
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.upload-icon {
  font-size: 60rpx;
  color: #999;
  line-height: 1;
}

.upload-text {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}
</style>
