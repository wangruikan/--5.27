<template>
  <view class="page">
    <view class="header">

      <view class="subtitle">管理酒品信息和价格</view>
    </view>

    <view class="content">
      <view class="section">
        <view class="section-header">
          <text class="section-title">酒品列表</text>
          <view class="header-actions">
            <text class="tag-count">共 {{ products.length }} 款</text>
            <button v-if="products.length > 0" class="clear-btn" @tap="clearAll">清空</button>
          </view>
        </view>

        <view class="products-grid">
          <view v-for="(p, i) in products" :key="i" class="product-card">
            <view class="image-container">
              <!-- mode="aspectFill" -->
              <image :src="p.img" class="cover"  @error="onImageError" @load="onImageLoad"></image>
            </view>
            <view class="product-info">
              <text class="product-name">{{ p.name }}</text>
              <text class="product-desc" v-if="p.description">{{ p.description }}</text>
              <text class="product-price">{{ p.price }}</text>
            </view>
            <view class="product-actions">
              <view class="action-btns">
                <button class="edit-btn" @tap="showEditModal(p, i)">编辑</button>
                <button class="delete-btn" v-if="p.deletable" @tap="remove(i)">删除</button>
              </view>
              <switch
                class="product-switch"
                :checked="p.on"
                @change="(e) => toggle(i, e.detail.value)" />
            </view>
          </view>

          <view v-if="products.length === 0" class="empty-products">
            <text class="empty-text">暂无酒品，请点击下方按钮添加</text>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">添加酒品</text>
        </view>
        
        <view class="add-product-item">
          <view class="item-content" @tap="showAddModal = true">
            <view class="item-icon">🍷</view>
            <view class="item-info">
              <text class="item-title">新增酒品</text>
              <text class="item-desc">添加新的酒品到菜单</text>
            </view>
          </view>
          <button class="add-btn" @tap="showAddModal = true">
            <text class="btn-icon">+</text>
          </button>
        </view>
      </view>
    </view>

    <!-- 添加酒品模态框 -->
    <view v-if="showAddModal" class="modal-overlay" @tap="closeModal">
      <view class="modal-dialog" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEdit ? '编辑酒品' : '添加酒品' }}</text>
          <button class="modal-close" @tap="closeModal">×</button>
        </view>
        <view class="modal-body">
          <view class="form-group">
            <text class="form-label">酒品名称 *</text>
            <input 
              class="form-input" 
              v-model="newProduct.name" 
              placeholder="请输入酒品名称"
              maxlength="30"
            />
            <view class="char-count">{{ newProduct.name.length }}/30</view>
          </view>
          
          <view class="form-group">
            <text class="form-label">酒品详情</text>
            <textarea 
              class="form-textarea" 
              v-model="newProduct.description" 
              placeholder="请输入酒品详情介绍"
              maxlength="200"
              auto-height
            />
            <view class="char-count">{{ newProduct.description.length }}/200</view>
          </view>
          
          <view class="form-group">
            <text class="form-label">酒品价格 *</text>
            <view class="price-input-group">
              <input 
                class="form-input price-input" 
                v-model="newProduct.price" 
                placeholder="请输入价格"
                type="digit"
              />
              <picker mode="selector" :range="priceUnits" @change="onPriceUnitChange">
                <view class="price-unit-picker">{{ newProduct.priceUnit }}</view>
              </picker>
            </view>
          </view>
          
          <view class="form-group">
            <text class="form-label">酒品图片</text>
            <view class="image-upload" @tap="selectImage">
              <image v-if="newProduct.img" :src="newProduct.img" class="preview-image" mode="aspectFit" />
              <view v-else class="upload-placeholder">
                <text class="upload-icon">📷</text>
                <text class="upload-text">选择图片</text>
              </view>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn cancel-btn" @tap="closeModal">取消</button>
          <button 
            class="modal-btn confirm-btn" 
            :class="{ disabled: !canAdd }"
            @tap="submitProduct"
            :disabled="!canAdd"
          >
            {{ isEdit ? '确认修改' : '确认添加' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { menuAdminApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

// 使用云端图片资源
const defaultImg = CLOUD_IMAGES.WINE;
const products = ref([]);

// 模态框状态
const showAddModal = ref(false);
const isEdit = ref(false);
const currentEditIndex = ref(-1);
const currentEditItem = ref(null);

// 新酒品数据
const newProduct = ref({
  name: '',
  description: '',
  price: '',
  priceUnit: '元/瓶',
  img: ''
});

// 价格单位选项
const priceUnits = ['元/瓶', '元/杯', '元/份', '积分'];

// 检查是否可以添加
const canAdd = computed(() => {
  return newProduct.value.name.trim() && newProduct.value.price.trim();
});

onLoad(() => {
  console.log("酒单管理页面加载完成");
  loadProducts();
});

// 加载酒品列表
const loadProducts = async () => {
  try {
    uni.showLoading({ title: '加载中...' });
    const data = await menuAdminApi.getList();
    console.log('酒品列表:', data);
    
    // 映射数据格式
    products.value = (data || []).map(item => ({
      _id: item._id,
      name: item.name || '未知酒品',
      description: item.description || '',
      price: item.price || 0,
      priceUnit: item.priceUnit || '元/瓶',
      img: item.imageUrl || defaultImg,
      on: item.isActive !== false,
      deletable: true
    }));
    
    uni.hideLoading();
  } catch (error) {
    console.error('加载酒品失败:', error);
    uni.hideLoading();
    uni.showToast({ title: '加载失败', icon: 'none' });
  }
};

// 切换商品状态
const toggle = async (i, v) => {
  const product = products.value[i];
  console.log(`切换商品${product._id}状态:`, v);
  
  try {
    await menuAdminApi.updateItem(product._id, { 
      isActive: v,
      price: product.price
    });
    product.on = v;
    uni.showToast({
      title: v ? '已上架' : '已下架',
      icon: 'success',
      duration: 1000
    });
  } catch (error) {
    console.error('切换状态失败:', error);
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
};

// 删除商品
const remove = (i) => {
  const product = products.value[i];
  
  uni.showModal({
    title: '确认删除',
    content: `确定要删除"${product.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          uni.showLoading({ title: '删除中...' });
          await menuAdminApi.deleteItem(product._id);
          products.value.splice(i, 1);
          uni.hideLoading();
          uni.showToast({
            title: '删除成功',
            icon: 'success',
            duration: 1500
          });
          // uni.vibrateShort && uni.vibrateShort();
        } catch (error) {
          console.error('删除失败:', error);
          uni.hideLoading();
          uni.showToast({ title: '删除失败', icon: 'none' });
        }
      }
    }
  });
};

// 清空所有商品（逐个删除）
const clearAll = () => {
  if (products.value.length === 0) return;
  
  uni.showModal({
    title: '确认清空',
    content: `确定要清空所有 ${products.value.length} 款酒品吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          uni.showLoading({ title: '清空中...' });
          for (const product of products.value) {
            await menuAdminApi.deleteItem(product._id);
          }
          products.value = [];
          uni.hideLoading();
          uni.showToast({
            title: '已清空所有酒品',
            icon: 'success',
            duration: 1500
          });
          // uni.vibrateShort && uni.vibrateShort();
        } catch (error) {
          console.error('清空失败:', error);
          uni.hideLoading();
          uni.showToast({ title: '清空失败', icon: 'none' });
          loadProducts(); // 重新加载
        }
      }
    }
  });
};

// 价格单位选择
const onPriceUnitChange = (e) => {
  newProduct.value.priceUnit = priceUnits[e.detail.value];
};

// 选择图片并上传
const selectImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0];
      uni.showLoading({ title: '上传中...' });
      
      try {
        const cloudPath = `drinks/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
        const uploadRes = await new Promise((resolve, reject) => {
          wx.cloud.uploadFile({
            cloudPath: cloudPath,
            filePath: tempFilePath,
            success: resolve,
            fail: reject
          });
        });
        
        // 保存fileID（永久有效），不是临时URL
        newProduct.value.img = uploadRes.fileID;
        console.log('保存的fileID:', uploadRes.fileID);
        uni.hideLoading();
        uni.showToast({ title: '上传成功', icon: 'success' });
      } catch (error) {
        console.error('上传失败:', error);
        uni.hideLoading();
        // 使用本地临时路径
        newProduct.value.img = tempFilePath;
      }
    },
    fail: (err) => {
      console.error('选择图片失败:', err);
    }
  });
};

// 显示编辑弹窗
const showEditModal = (product, index) => {
  isEdit.value = true;
  currentEditIndex.value = index;
  currentEditItem.value = product;
  newProduct.value = {
    name: product.name || '',
    description: product.description || '',
    price: String(product.price || ''),
    priceUnit: product.priceUnit || '元/瓶',
    img: product.img || ''
  };
  showAddModal.value = true;
};

// 提交酒品（添加或编辑）
const submitProduct = async () => {
  if (!newProduct.value.name.trim()) {
    uni.showToast({ title: '请输入酒品名称', icon: 'none' });
    return;
  }
  
  if (!newProduct.value.price.toString().trim()) {
    uni.showToast({ title: '请输入酒品价格', icon: 'none' });
    return;
  }
  
  const price = parseFloat(newProduct.value.price);
  if (isNaN(price) || price <= 0) {
    uni.showToast({ title: '请输入有效的价格', icon: 'none' });
    return;
  }
  
  try {
    const isEditing = isEdit.value && currentEditItem.value;
    uni.showLoading({ title: '保存中...' });
    
    const params = {
      name: newProduct.value.name.trim(),
      description: newProduct.value.description.trim(),
      price: price,
      priceUnit: newProduct.value.priceUnit,
      imageUrl: newProduct.value.img || ''
    };
    
    if (isEditing) {
      // 编辑模式
      await menuAdminApi.updateItem(currentEditItem.value._id, params);
    } else {
      // 添加模式
      await menuAdminApi.addItem(params);
    }
    
    uni.hideLoading();
    closeModal();
    await loadProducts(); // 等待刷新完成
    uni.showToast({ title: isEditing ? '修改成功' : '添加成功', icon: 'success' });
    if (!isEditing) {
      // uni.vibrateShort && uni.vibrateShort();
    }
  } catch (error) {
    console.error('保存失败:', error);
    uni.hideLoading();
    uni.showToast({ title: '保存失败: ' + (error.errMsg || ''), icon: 'none' });
  }
};

// 关闭模态框
const closeModal = () => {
  // 触发震动反馈
  // uni.vibrateShort({
  //   type: 'light'
  // });
  
  showAddModal.value = false;
  isEdit.value = false;
  currentEditIndex.value = -1;
  currentEditItem.value = null;
  newProduct.value = {
    name: '',
    description: '',
    price: '',
    priceUnit: '元/瓶',
    img: ''
  };
};

// 图片加载成功
const onImageLoad = (e) => {
  console.log("图片加载成功:", e);
};

// 图片加载失败
const onImageError = (e) => {
  console.error("图片加载失败:", e);
};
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

/* 酒品网格布局 */
.products-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  /* grid-template-columns: repeat(2, 1fr);
  gap: 16rpx; */
}

.product-card {
  width: 48%;
  background: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
  border: 1rpx solid rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  position: relative;
}

.product-card:active {
  transform: translateY(2rpx) scale(0.99);
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.12);
}

.image-container {
  width: 100%;
  height: 330rpx;
  position: relative;
  background: #f1f5f9;
}

.cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s ease;
}

.product-info {
  padding: 16rpx;
  flex: 1;
}

.product-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #1a202c;
  line-height: 1.4;
  margin-bottom: 4rpx;
}

.product-desc {
  font-size: 22rpx;
  color: #718096;
  line-height: 1.3;
  margin-bottom: 8rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.product-price {
  font-size: 24rpx;
  font-weight: 700;
  color: #e53e3e;
}

.product-actions {
  padding: 16rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1rpx solid #f1f5f9;
}

.product-switch {
  transform: scale(0.85);
}

.action-btns {
  display: flex;
  gap: 10rpx;
}

.edit-btn {
  background: #667eea;
  color: #ffffff;
  border-radius: 12rpx;
  padding: 8rpx 16rpx;
  font-size: 20rpx;
  font-weight: 500;
  border: none;
  transition: all 0.2s ease;
}

.edit-btn:active {
  background: #5a67d8;
  transform: scale(0.95);
}

.delete-btn {
  background: #e53e3e;
  color: #ffffff;
  border-radius: 12rpx;
  padding: 8rpx 16rpx;
  font-size: 20rpx;
  font-weight: 500;
  border: none;
  transition: all 0.2s ease;
}

.delete-btn:active {
  background: #c53030;
  transform: scale(0.95);
}

.empty-products {
  grid-column: 1 / -1;
  padding: 60rpx 20rpx;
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

/* 添加酒品项目 */
.add-product-item {
  background: #ffffff;
  border: 2rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.3s ease;
}

.add-product-item:active {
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
  width: 90%;
  max-width: 600rpx;
  max-height: 85vh;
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
  max-height: 60vh;
  overflow-y: auto;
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

.form-textarea {
  width: 100%;
  min-height: 120rpx;
  background: #f7fafc;
  border: 2rpx solid #e2e8f0;
  border-radius: 12rpx;
  padding: 16rpx 20rpx;
  font-size: 26rpx;
  color: #2d3748;
  transition: all 0.2s ease;
  box-sizing: border-box;
  resize: none;
}

.form-textarea:focus {
  border-color: #667eea;
  background: #ffffff;
  box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
  outline: none;
}

.char-count {
  text-align: right;
  font-size: 20rpx;
  color: #a0aec0;
  margin-top: 8rpx;
}

.price-input-group {
  display: flex;
  gap: 12rpx;
  align-items: center;
}

.price-input {
  flex: 1;
}

.price-unit-picker {
  background: #f7fafc;
  border: 2rpx solid #e2e8f0;
  border-radius: 12rpx;
  padding: 0 16rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #2d3748;
  min-width: 120rpx;
  justify-content: center;
}

.image-upload {
  width: 240rpx;
  height: 240rpx;
  border: 2rpx dashed #cbd5e0;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7fafc;
  transition: all 0.2s ease;
  overflow: hidden;
}

.image-upload:active {
  border-color: #667eea;
  background: #ffffff;
}

.preview-image {
  width: 100%;
  height: 100%;
  border-radius: 10rpx;
  object-fit: contain;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.upload-icon {
  font-size: 48rpx;
}

.upload-text {
  font-size: 24rpx;
  color: #718096;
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

.confirm-btn.disabled {
  opacity: 0.5;
  pointer-events: none;
}

/* 响应式调整 */
@media (max-width: 400px) {
  .content {
    padding: 24rpx 16rpx 60rpx;
  }
  
  .section {
    padding: 20rpx;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-dialog {
    width: 95%;
  }
  
  .price-input-group {
    flex-direction: column;
  }
  
  .price-unit-picker {
    width: 100%;
  }
}
</style>
