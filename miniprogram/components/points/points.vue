<template>
  <view class="page">
    <!-- 积分商城按钮：始终显示 -->
    <view class="button" @click="openMall">
      <image :src="pointsMallImage" class="points-mall"></image>
      <text class="points-mall-text">积分商城</text>
    </view>

    <!-- 积分商城界面（带遮罩） -->
    <view v-if="showMall" class="mall-overlay" @click="closeMall">
      <view class="mall-card" @click.stop>
        <!-- 顶部标题 -->
        <view class="mall-header">积分商城</view>

        <!-- 滚动列表 -->
        <view class="scroll-wrap">
          <scroll-view
            scroll-y
            enable-flex
            class="scroll-view hide-scrollbar"
            enhanced
            show-scrollbar="false"
          >
            <view class="goods-list">
              <view
                class="goods-card"
                v-for="(item, index) in goods"
                :key="index"
                @click="selectGoods(item)"
                hover-class="none"
              >
                <image :src="item.itemImage" class="goods-img" mode="aspectFill" />
                <view class="goods-name">{{ item.itemName }}</view>
                <view class="goods-price">¥{{ item.oldPrice }}</view>
                <view class="goods-score">{{ item.price }}积分</view>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </view>

    <!-- 购买确认弹窗 -->
    <view v-if="showDialog" class="dialog-mask" @click="closeDialog">
      <view class="dialog-box" @click.stop>
        <view class="dialog-title">确认购买</view>
        <view class="dialog-content">
          确定要用 <text class="highlight">{{ selectedGoods.price }}</text> 积分
          兑换 <text class="highlight">{{ selectedGoods.itemName }}</text> 吗?
        </view>
        <view class="dialog-actions">
          <button class="btn cancel" @click="closeDialog">取消</button>
          <button class="btn confirm" @click="confirmPurchase">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { pointsApi, userApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const pointsMallImage = CLOUD_IMAGES.POINTS_MALL;

const showMall = ref(false)
const goods = reactive([
  { name: '英国摩飞便携榨汁机', oldPrice: 199, score: 4990,   img: 'https://picsum.photos/300/300?random=1' },
  { name: '实木椅子',           oldPrice: 199, score: 800000, img: 'https://picsum.photos/300/300?random=2' },
  { name: '法国进口实木茶几',   oldPrice: 199, score: 58000,  img: 'https://picsum.photos/300/300?random=3' },
  { name: '边桌',               oldPrice: 199, score: 4990,   img: 'https://picsum.photos/300/300?random=4' },
  { name: '落地灯',             oldPrice: 199, score: 5990,   img: 'https://picsum.photos/300/300?random=5' },
  { name: '书架',               oldPrice: 199, score: 2990,   img: 'https://picsum.photos/300/300?random=6' }
])

// 用户当前积分
const userScore = ref(0)

// 积分兑换记录
const records = reactive([])

const showDialog = ref(false)
const selectedGoods = reactive({ itemName: '', price: 0, itemId: '' })
const isLoaded = ref(false)

// 获取积分商城列表
const getPointShopData = () => {
  pointsApi.getShopList().then((data) => {
    goods.length = 0
    goods.push(...data)
    isLoaded.value = true
    console.log("积分商城接口返回:", goods, data);
  });
}

// 获取用户积分
const getUserPoints = async () => {
  try {
    const data = await userApi.getUserInfo()
    if (data && data.user) {
      userScore.value = data.user.points || 0
      console.log('用户当前积分:', userScore.value)
    }
  } catch (error) {
    console.error('获取用户积分失败:', error)
  }
}

// 打开商城时加载数据（每次都重新加载）
const openMall = () => { 
  showMall.value = true
  getPointShopData()
  getUserPoints()  // 获取用户真实积分
}
const closeMall = () => { showMall.value = false }

const selectGoods = (item) => {
  selectedGoods.itemName = item.itemName
  selectedGoods.price = item.price
  selectedGoods.itemId = item._id  // 使用商城商品的_id
  console.log('选中商品:', selectedGoods)
  showDialog.value = true
}

const closeDialog = () => { showDialog.value = false }

const confirmPurchase = () => {
  if (userScore.value < selectedGoods.price) {
    uni.showToast({ title: '积分不足，无法兑换', icon: 'none' })
    showDialog.value = false
    return
  }

  if (!selectedGoods.itemId) {
    uni.showToast({ title: '商品ID无效', icon: 'none' })
    showDialog.value = false
    return
  }

  console.log('准备购买商品:', {
    itemId: selectedGoods.itemId,
    itemName: selectedGoods.itemName,
    price: selectedGoods.price
  })

  // 直接传递 itemId 和 quantity，不要包装 type 字段
  pointsApi.purchaseShopItem(selectedGoods.itemId, 1).then((data) => {
    console.log('积分兑换成功:', data)
    
    // 扣除积分
    userScore.value -= selectedGoods.price

    // 记录兑换记录
    records.push({
      name: selectedGoods.itemName,
      score: selectedGoods.price,
      time: new Date().toLocaleString()
    })

    uni.showToast({ title: '兑换成功', icon: 'success' })
    showDialog.value = false
    
    // 触发首页积分刷新
    uni.$emit('refreshPoints')
  }).catch(error => {
    console.error('积分兑换失败:', error)
    uni.showToast({ 
      title: error.message || '兑换失败', 
      icon: 'none' 
    })
    showDialog.value = false
  })
}
</script>

<style scoped>
/* 按钮样式 */
.button {
  width: 90px;
  height: 100px;
  display: flex;
  justify-content: center; 
  align-items: center; 
  position: relative;
  border-radius: 50px;
  z-index: 0;
}
.points-mall {
  width: 75px;
  height: 75px;
  position: absolute;
  z-index: 1;
}
.points-mall-text {
  position: absolute;
  z-index: 2;
  top: 72px;
  color: #fff;
}

/* 遮罩层 */
.mall-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

/* 商城卡片 */
.mall-card {
  width: 650rpx;
  height: 80vh;
  border-radius: 24rpx;
  background: rgba(28, 42, 74, 0.88);
  border: 1.5rpx solid transparent;
  background-image:
    linear-gradient(#1c2a4a, #1c2a4a),
    linear-gradient(135deg, #f6e6b4, #d4a84e);
  background-origin: border-box;
  background-clip: content-box, border-box;
  box-shadow: 0 2rpx 14rpx rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
}

/* 标题 */
.mall-header {
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 1rpx;
  background: linear-gradient(90deg, #f5e2b3, #d4a84e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.4);
}

/* 滚动区域隐藏滚动条 */
.scroll-wrap { flex: 1; overflow: hidden; }
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.hide-scrollbar::-webkit-scrollbar { display: none; }

.scroll-view {
  height: 100%;
  padding-top: 10rpx;
  padding-bottom: 40rpx;
  box-sizing: border-box;
}

/* 商品列表 */
.goods-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 0 20rpx;
  box-sizing: border-box;
}

/* 商品卡片 */
.goods-card {
  width: 48%;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 18rpx;
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  backdrop-filter: blur(4rpx);
  margin-bottom: 20rpx;
  box-shadow: 0 1rpx 5rpx rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

/* 图片 */
.goods-img {
  width: calc(100% - 20rpx);
  height: 300rpx;
  object-fit: cover;
  margin: 10rpx;
  border-radius: 12rpx;
}

/* 文字 */
.goods-name  { font-size: 26rpx; padding: 10rpx; color: #f9f9f7; }
.goods-price { font-size: 22rpx; color: rgba(255,255,255,0.45); padding: 0 10rpx; text-decoration: line-through; }
.goods-score { font-size: 26rpx; color: #f5e2b3; padding: 0 10rpx; font-weight: bold; }

/* 弹窗遮罩 */
.dialog-mask {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 99;
}

/* 弹窗主体 */
.dialog-box {
  width: 600rpx;
  background: #1b2a48;
  border-radius: 16rpx;
  padding: 30rpx;
}

.dialog-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
  text-align: center;
}

.dialog-content {
  margin: 20rpx 0;
  font-size: 28rpx;
  color: #fff;
  text-align: center;
}

.highlight {
  color: #f5e2b3;
  font-weight: bold;
}

.dialog-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 20rpx;
}

.btn {
  padding: 12rpx 40rpx;
  font-size: 28rpx;
  border-radius: 8rpx;
}

.cancel {
  background: #2e3b55;
  color: #fff;
}

.confirm {
  background: #f5e2b3;
  color: #0a0f1e;
}
</style>
