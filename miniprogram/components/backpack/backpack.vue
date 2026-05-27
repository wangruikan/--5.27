<template>
  <view>
    <!-- 个人背包按钮 -->
    <view class="button" @click="openBackpack">
      <image :src="knapsackImage" class="knapsack" />
      <text class="knapsack-text">个人背包</text>
    </view>

    <!-- 背包面板 -->
    <view v-if="showBackpack" class="backpack-mask" @click="closeBackpack">
      <view class="backpack" @click.stop>
        <view class="title">我的背包</view>
        <view class="items-wrapper">
          <view class="background-board"></view>
          <view class="item-list">
            <view
              class="item-card"
              v-for="(item, idx) in items"
              :key="idx"
              @click="selectItem(item)"
            >
              <image 
                class="item-img" 
                :src="item.image || 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'" 
                mode="aspectFill"
                @error="handleImageError($event, idx)"
              />
              <text class="item-name">{{ item.name }}</text>
              <text class="item-count">x{{ item.count }}</text>
            </view>
          </view>
        </view>

        <!-- 物品详情弹窗 -->
        <view v-if="showDialog" class="dialog-mask" @click="closeDialog">
          <view class="dialog-box" @click.stop>
            <text class="dialog-title">{{ selectedItem.name || '物品详情' }}</text>
            <image
              v-if="selectedItem.image"
              class="dialog-img"
              :src="selectedItem.image"
              mode="aspectFill"
            />
            <view class="dialog-content">{{ selectedItem.desc }}</view>
            <view class="dialog-actions">
              <button class="btn cancel" @click="closeDialog">关闭</button>
              <button
                class="btn confirm"
                @click="useItem"
                :disabled="selectedItem.count <= 0"
              >
                使用
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from "vue";
import { backpackApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const knapsackImage = CLOUD_IMAGES.KNAPSACK;

const showBackpack = ref(false);
const showDialog = ref(false);

const items = reactive([
  { name: "体力药水", count: 5, desc: "使用后恢复50点体力", image: "https://picsum.photos/id/1011/400/400" },
  { name: "魔法卷轴", count: 1, desc: "使用后释放一次随机魔法", image: "https://picsum.photos/id/1015/400/400" },
  { name: "宝石", count: 10, desc: "可以用于合成装备", image: "https://picsum.photos/id/1025/400/400" },
  { name: "神秘钥匙", count: 1, desc: "开启神秘宝箱的钥匙", image: "https://picsum.photos/id/1035/400/400" },
  { name: "经验药剂", count: 0, desc: "增加经验值100点", image: "https://picsum.photos/id/1045/400/400" },
  { name: "黄金护符", count: 3, desc: "佩戴后增加幸运值", image: "https://picsum.photos/id/1055/400/400" },
  { name: "暗影水晶", count: 2, desc: "可用于制造暗影装备", image: "https://picsum.photos/id/1065/400/400" },
  { name: "魔力之石", count: 8, desc: "用于魔法增强", image: "https://picsum.photos/id/1075/400/400" },
]);

const selectedItem = reactive({ name: "", count: 0, desc: "", image: "" });
const isLoaded = ref(false);

// 默认物品图片
const defaultItemImage = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0';

// 获取背包列表
const getBackData = () => {
  backpackApi.getUserBackpack().then((data) => {
    items.length = 0
    // 映射后端字段到前端字段
    const mappedData = (data || []).map(item => ({
      _id: item._id,
      goodsId: item.goodsId,
      name: item.itemName || '未知物品',
      // 处理空字符串和undefined情况
      image: (item.itemImage && item.itemImage.trim()) ? item.itemImage : defaultItemImage,
      count: item.quantity || 0,
      desc: item.itemName || '背包物品', // 显示物品名称
      source: item.source || '',
      goodsType: item.goodsType
    }))
    items.push(...mappedData)
    console.log("背包接口返回:", items, data);
    isLoaded.value = true;
  });
}

// 打开背包时加载数据（每次都重新加载）
const openBackpack = () => { 
  showBackpack.value = true;
  getBackData();
};
const closeBackpack = () => { showBackpack.value = false; };

const selectItem = (item) => {
  Object.assign(selectedItem, item);
  showDialog.value = true;
};

const closeDialog = () => { showDialog.value = false; };

const useItem = () => {
  if (selectedItem.count <= 0) {
    uni.showToast?.({ title: "数量不足", icon: "none" });
    return;
  }
  
  const itemName = selectedItem.name || '';
  
  // 充值兑换券 -> 跳转充值中心
  if (itemName.includes('充值') || itemName.includes('兑换券')) {
    closeDialog();
    closeBackpack();
    // 发送事件通知首页打开充值中心
    uni.$emit('openRechargeCenter');
    return;
  }
  
  // 门票 -> 跳转预约页面
  if (itemName.includes('门票') || itemName.includes('入场券')) {
    closeDialog();
    closeBackpack();
    // 发送事件通知首页打开预约
    uni.$emit('openBooking');
    return;
  }
  
  // 饮品券 -> 跳转酒单购买
  if (itemName.includes('饮品券') || selectedItem.goodsType === 1) {
    closeDialog();
    closeBackpack();
    // 发送事件通知首页打开酒单
    uni.$emit('openWineMenu');
    return;
  }
  
  // 其他物品调用后端接口使用
  console.log('准备使用物品:', {
    _id: selectedItem._id,
    goodsId: selectedItem.goodsId,
    name: selectedItem.name,
    count: selectedItem.count
  });
  
  if (!selectedItem._id) {
    uni.showToast({ title: '物品ID无效', icon: 'none' });
    return;
  }
  
  uni.showLoading({ title: '使用中...' });
  
  backpackApi.useItem(selectedItem._id, 1).then(result => {
    console.log('使用物品返回:', result);
    uni.hideLoading();
    if (result && result.success !== false) {
      // 更新本地数量
      selectedItem.count--;
      const foundIndex = items.findIndex((i) => i._id === selectedItem._id);
      
      if (foundIndex !== -1) {
        items[foundIndex].count--;
        
        // 如果数量为0，直接从列表中移除
        if (items[foundIndex].count <= 0) {
          items.splice(foundIndex, 1);
        }
      }
      
      uni.showToast({ title: "使用成功", icon: "success" });
      
      // 关闭弹窗
      if (selectedItem.count <= 0) {
        closeDialog();
      }
    } else {
      uni.showToast({ title: result?.errMsg || "使用失败", icon: "none" });
    }
  }).catch(err => {
    uni.hideLoading();
    console.error('使用物品失败:', err);
    uni.showToast({ title: "使用失败", icon: "none" });
  });
};

// 处理图片加载失败
const handleImageError = (e, idx) => {
  console.log('图片加载失败:', idx, items[idx]?.image);
  if (items[idx]) {
    items[idx].image = defaultItemImage;
  }
};
</script>

<style scoped>
.button {
  width: 90px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  border-radius: 50px;
}
.knapsack {
  width: 80px;
  height: 80px;
  position: absolute;
  z-index: 1;
  top: 8px;
}
.knapsack-text {
  position: absolute;
  z-index: 2;
  top: 72px;
  color: #fff;
}

/* 背包遮罩 */
.backpack-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 90; }
.backpack { width: 650rpx; height: 80vh; background: linear-gradient(180deg, #1c2a4a, #1c2a4a); border: 2rpx solid #f5e2b3; border-radius: 16rpx; position: relative; }
.title { text-align: center; color: #f5e2b3; font-size: 32rpx; padding: 20rpx 0; }
.items-wrapper { position: relative; padding: 20rpx; }
.background-board { position: absolute; inset: 0; opacity: 0.2; border-radius: 12rpx; }
.item-list { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16rpx; }
.item-card { position: relative; padding: 12rpx; border-radius: 12rpx; background: rgba(255, 255, 255, 0.06); border: 1rpx solid #f5e2b3; }
.item-img { width: 100%; height: 100rpx; border-radius: 8rpx; background: rgba(255,255,255,0.1); }
.item-name { display: block; margin-top: 8rpx; color: #fff; font-size: 24rpx; }
.item-count { position: absolute; right: 8rpx; bottom: 8rpx; color: #f5e2b3; font-size: 22rpx; text-shadow: 0 1rpx 2rpx rgba(0,0,0,0.6); }

.dialog-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: flex; justify-content: center; align-items: center; z-index: 100; }
.dialog-box { width: 560rpx; background: linear-gradient(180deg, #1b243a, #0a0f1e); border: 2rpx solid rgba(245, 226, 179, 0.35); border-radius: 16rpx; padding: 24rpx; }
.dialog-title { font-size: 32rpx; font-weight: bold; color: #f5e2b3; text-align: center; text-shadow: 0 2rpx 6rpx rgba(0,0,0,0.6); }
.dialog-img { width: 300rpx; height: 300rpx; object-fit: cover; display: block; margin: 20rpx auto; border-radius: 12rpx; border: 2rpx solid rgba(245, 226, 179, 0.9); }
.dialog-content { margin: 20rpx 0; font-size: 28rpx; color: #fff; text-align: center; }
.dialog-actions { display: flex; justify-content: space-around; margin-top: 20rpx; }
.btn { padding: 12rpx 40rpx; font-size: 28rpx; border-radius: 8rpx; }
.cancel { background: #2e3b55; color: #fff; }
.confirm { background: #f5e2b3; color: #0a0f1e; }
</style>
