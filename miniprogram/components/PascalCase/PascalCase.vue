<template>
  <view class="screen">
    <!-- 自定义酒单按钮 -->
    <view class="button1" @click="openMenu">
      <image :src="wineImage" class="wine" />
      <text class="wine-text">酒单</text>
    </view>

    <!-- 弹层 -->
    <view v-if="showMenu" class="page-mask" @click="closeMenu">
      <view class="page" @click.stop>
        <!-- 顶部酒单标签 -->
        <view class="menu-title">酒单</view>

        <!-- 轮播卡片 -->
        <swiper
          class="swiper"
          circular
          :current="currentIndex"
          @change="onSwiperChange"
          :disable-scroll="wineList[currentIndex]?.isFlipped"
          indicator-dots
          indicator-color="rgba(255,255,255,0.4)"
          indicator-active-color="#d4af37"
          :display-multiple-items="1"
          style="overflow: visible"
        >
          <swiper-item v-for="(wine, index) in wineList" :key="index">
            <view
              class="card-wrapper"
              :class="{ active: index === currentIndex }"
              @touchstart="handleTouchStart(index)"
              @touchend="handleTouchEnd(index)"
              @touchmove="handleTouchMove"
            >
              <view class="card" :class="{ flipped: wine.isFlipped }">
                <!-- 卡片正面 -->
                <view class="card-front">
                  <image :src="wine.imageUrl" class="wine-img" mode="aspectFill" />
                  <view class="overlay"></view>
                  <view class="wine-bar">
                    <text class="wine-name">{{ wine.name }}</text>
                  </view>
                </view>

                <!-- 卡片背面 -->
                <view class="card-back">
                  <view class="wine-back-content">
                    <text class="wine-back-name">{{ wine.name }}</text>
                    <view class="wine-desc-box">
                      <text class="section-title">酒品介绍</text>
                      <view class="divider"></view>
                      <text class="wine-desc">{{ wine.description }}</text>
                    </view>
                    <button class="buy-btn" @click.stop="buyWine(wine)">
                      {{ wine.price }}
                    </button>
                  </view>
                </view>
              </view>
            </view>
          </swiper-item>
        </swiper>
      </view>
    </view>

    <!-- 自定义支付方式选择弹窗 -->
    <view v-if="showPaymentModal" class="payment-mask" @click="closePaymentModal">
      <view class="payment-modal" @click.stop>
        <view class="payment-title">确认购买</view>
        <view class="payment-content">
          <text class="payment-text">您有 {{ couponCount }} 张饮品券</text>
          <text class="payment-text">请选择支付方式购买 {{ currentWine?.name || '' }}</text>
        </view>
        <view class="payment-buttons">
          <button class="payment-btn coupon-btn" @click="selectPaymentType('coupon')">饮品券</button>
          <button class="payment-btn confirm-btn" @click="selectPaymentType('points')">积分</button>
        </view>
      </view>
    </view>

    <!-- 积分购买确认弹窗 -->
    <view v-if="showConfirmModal" class="payment-mask" @click="closeConfirmModal">
      <view class="payment-modal" @click.stop>
        <view class="payment-title">确认购买</view>
        <view class="payment-content">
          <text class="payment-text">花费 {{ currentWine?.price || '' }} 积分购买 {{ currentWine?.name || '' }}?</text>
        </view>
        <view class="payment-buttons">
          <button class="payment-btn" @click="closeConfirmModal">取消</button>
          <button class="payment-btn confirm-btn" @click="confirmPointsPurchase">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { drinkApi, backpackApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const wineImage = CLOUD_IMAGES.WINE;
const showMenu = ref(false);
const currentIndex = ref(0);
const showPaymentModal = ref(false);
const showConfirmModal = ref(false);
const couponCount = ref(0);
const currentWine = ref(null);
const wineList = ref([
  { name: "红酒 A", desc: "醇香浓郁，口感顺滑", img: "https://picsum.photos/id/237/400/400", price: "298", isFlipped: false },
  { name: "白酒 B", desc: "清香型，入口柔和", img: "https://picsum.photos/id/238/400/400", price: "198", isFlipped: false },
  { name: "香槟 C", desc: "气泡细腻，果香浓郁", img: "https://picsum.photos/id/239/400/400", price: "488", isFlipped: false },
]);

let pressTimer = null;
let isSwiping = false;
let lastTapTime = 0;
const isLoaded = ref(false)

// 酒单列表
const getWineData = () => {
  drinkApi.getDrinksList().then(data => {
    wineList.value = data
    isLoaded.value = true
    console.log("酒单接口返回:", wineList);
  })
}

// 打开酒单时加载数据（每次都重新加载）
const openMenu = () => {
  showMenu.value = true
  getWineData()
}

// 监听从背包打开酒单的事件
onMounted(() => {
  uni.$on('openWineMenu', openMenu)
})
onUnmounted(() => {
  uni.$off('openWineMenu', openMenu)
})

const handleTouchStart = (index) => { if (!isSwiping) pressTimer = setTimeout(() => toggleFlip(index), 500); };
const handleTouchEnd = (index) => { clearTimeout(pressTimer); const now = Date.now(); if (now - lastTapTime < 300) toggleFlip(index); lastTapTime = now; };
const handleTouchMove = () => clearTimeout(pressTimer);
const toggleFlip = (index) => { wineList.value[index].isFlipped = !wineList.value[index].isFlipped; };
const onSwiperChange = (e) => { isSwiping = true; const newIndex = e.detail.current; wineList.value.forEach((wine,i)=>{if(i!==newIndex) wine.isFlipped=false;}); currentIndex.value=newIndex; setTimeout(()=>isSwiping=false,300); };

// 执行购买
const doPurchase = async (wine, paymentType) => {
  console.log('开始购买:', { wine, paymentType });
  
  if (!wine || !wine._id) {
    uni.showToast({ title: '酒品信息错误', icon: 'none', duration: 2000 });
    return;
  }
  
  try {
    // 不显示loading，直接购买
    const result = await drinkApi.purchaseDrink(wine._id, paymentType);
    
    console.log('========== 购买返回结果 ==========', result);
    
    // 关闭所有弹窗
    showMenu.value = false;
    showPaymentModal.value = false;
    showConfirmModal.value = false;
    
    // 延迟显示成功提示，确保弹窗动画完成
    setTimeout(() => {
      let message = '';
      if (paymentType === 'coupon') {
        message = '兑换成功！';
      } else {
        const points = result.remainingPoints || 0;
        message = `购买成功！剩余${points}积分`;
      }
      
      console.log('========== 显示Toast ==========', message);
      
      // 先用showModal测试是否能显示
      uni.showModal({
        title: '提示',
        content: message,
        showCancel: false,
        success: () => {
          uni.$emit('refreshPoints');
        }
      });
    }, 300);
    
  } catch (error) {
    console.error('========== 购买失败 ==========', error);
    uni.showToast({ 
      title: error.errMsg || error.message || '购买失败', 
      icon: 'none', 
      duration: 2000
    });
  }
};

// 购买饮品
const buyWine = (wine) => {
  console.log('===== 点击购买按钮 =====', wine);
  
  // 先显示加载中
  uni.showLoading({ title: '检查中...' });
  
  // 检查饮品券
  backpackApi.getUserBackpack().then(backpackData => {
    uni.hideLoading();
    console.log('背包数据:', backpackData);
    
    let hasCoupon = false;
    let drinkCouponCount = 0;
    
    if (backpackData && backpackData.length > 0) {
      const coupon = backpackData.find(item => {
        const isIdMatch = item.goodsId === 1003 || item.goodsId === '1003' || String(item.goodsId) === '1003';
        const isNameMatch = item.itemName && item.itemName.includes('饮品券');
        return (isIdMatch || isNameMatch) && item.quantity > 0;
      });
      console.log('找到的饮品券:', coupon);
      if (coupon) {
        hasCoupon = true;
        drinkCouponCount = coupon.quantity;
      }
    }
    
    console.log('hasCoupon:', hasCoupon, 'drinkCouponCount:', drinkCouponCount);
    
    if (hasCoupon) {
      // 有饮品券，显示自定义支付方式选择弹窗
      currentWine.value = wine;
      couponCount.value = drinkCouponCount;
      showPaymentModal.value = true;
    } else {
      // 无饮品券，显示积分购买确认弹窗
      currentWine.value = wine;
      showConfirmModal.value = true;
    }
  }).catch(err => {
    uni.hideLoading();
    console.error('获取背包失败:', err);
    // 获取背包失败，显示积分购买确认弹窗
    currentWine.value = wine;
    showConfirmModal.value = true;
  });
};

// 关闭支付方式选择弹窗
const closePaymentModal = () => {
  showPaymentModal.value = false;
  currentWine.value = null;
};

// 选择支付方式
const selectPaymentType = (type) => {
  showPaymentModal.value = false;
  
  if (type === 'coupon') {
    // 使用饮品券
    doPurchase(currentWine.value, 'coupon');
    currentWine.value = null;
  } else {
    // 使用积分，显示确认弹窗
    showConfirmModal.value = true;
  }
};

// 关闭积分确认弹窗
const closeConfirmModal = () => {
  showConfirmModal.value = false;
  currentWine.value = null;
};

// 确认积分购买
const confirmPointsPurchase = () => {
  showConfirmModal.value = false;
  doPurchase(currentWine.value, 'points');
  currentWine.value = null;
};

const closeMenu = () => { showMenu.value = false; };
</script>

<style scoped>
/* =========================
   1. 自定义酒单按钮
========================= */
.button1 {
  width: 90px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  border-radius: 100px;
  z-index: 0;
}
.button1 .wine {
  width: 96px;
  height: 96px;
  position: absolute;
  z-index: 1;
}
.button1 .wine-text {
  position: absolute;
  top: 80px;
  z-index: 2;
  color: #fff;
}

/* =========================
   2. 弹层样式
========================= */
.page-mask { 
  position: fixed; 
  inset: 0; 
  background-color: rgba(0,0,0,0.5); 
  z-index: 99; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
}

.page { 
  width: 650rpx; 
  height: 80vh; 
  background: linear-gradient(180deg,#1c2a4a,#1c2a4a); 
  border-radius: 24rpx; 
  overflow: visible; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  justify-content: center; 
  position: relative; 
  border: 2rpx solid rgba(245, 226, 179, 0.8); 
  box-shadow: 0 16rpx 40rpx rgba(0,0,0,0.4); 
}

/* 顶部酒单标签 */
.menu-title {
  position: absolute;
  top: 40rpx;
  right: 40rpx;
  width: 260rpx;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(145deg, #8b5e3c, #a67850);
  border-radius: 12rpx 12rpx 6rpx 6rpx;
  box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.35);
  z-index: 10;
  /* animation: swing-right 4s ease-in-out infinite; */ /* 禁用持续动画以避免抖动 */
}
.menu-title::before {
  content:"";
  position:absolute;
  top:-30rpx;
  left:50%;
  transform:translateX(-50%);
  width:6rpx;
  height:30rpx;
  background:#4b3621;
  border-radius:3rpx;
}
.menu-title::after {
  content:"";
  position:absolute;
  top:-40rpx;
  left:50%;
  transform:translateX(-50%);
  width:14rpx;
  height:14rpx;
  border:2px solid rgba(245, 226, 179, 0.8);
  border-radius:50%;
  background:transparent;
}
@keyframes swing-right {
  0%{transform:translateX(0) rotate(-4deg);}
  50%{transform:translateX(0) rotate(4deg);}
  100%{transform:translateX(0) rotate(-4deg);}
}

/* =========================
   3. 轮播卡片样式
========================= */
.swiper {
  width: 90%;
  height: 90%;
  overflow: visible;
}

.card-wrapper {
  width: 90%;
  height: 100%;
  margin: 0 15px;
  perspective: 2000rpx;
  transition: opacity 0.2s ease; /* 简化过渡效果 */
  opacity: 0.6;
}
.card-wrapper.active {
  opacity: 1;
  transform: scale(1);
}

.card {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: none; /* 禁用复杂的3D变换动画 */
  box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.3);
  border-radius: 24rpx;
}
.card.flipped {
  transform: rotateY(180deg) scale(1.05);
  box-shadow: 0 16rpx 40rpx rgba(0,0,0,0.4);
}

.card-front, .card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 24rpx;
  overflow: hidden;
  top: 0;
}

/* 卡片正面 */
.card-front {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  position: relative;
}
.wine-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
.overlay {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 30%;
  background: linear-gradient(to top, rgba(0,0,0,0.5), transparent);
  pointer-events: none;
}
.wine-bar {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 100rpx;
  background: rgba(0,0,0,0.4);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 20rpx;
  border-radius: 0 0 24rpx 24rpx;
}
.wine-name {
  color: rgba(245, 226, 179, 0.8);
  font-size: 36rpx;
  font-weight: bold;
  text-shadow: 0 0 6rpx rgba(0,0,0,0.5);
}

/* 卡片背面 */
.card-back {
  transform: rotateY(180deg);
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg,#fff,#f7f7f7);
  padding: 40rpx;
  box-sizing: border-box;
}
.wine-back-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40rpx;
  width: 100%;
  height: 100%;
  justify-content: space-between;
}
.wine-back-name {
  font-size: 38rpx;
  font-weight: bold;
  color: #1c2a4a;
  text-align: center;
  margin-top: 40rpx;
  letter-spacing: 2rpx;
}
.wine-desc-box {
  flex: 1;
  width: 90%;
  background: rgba(0,0,0,0.03);
  padding: 30rpx 40rpx;
  border-radius: 24rpx;
  box-shadow: inset 0 0 16rpx rgba(0,0,0,0.08);
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}
.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #d4af37;
}
.wine-desc {
  font-size: 30rpx;
  color: #333;
  line-height: 1.8;
}
.divider {
  width: 80rpx;
  height: 4rpx;
  background: #d4af37;
  margin: 16rpx auto;
  border-radius: 2rpx;
}
.buy-btn {
  background: linear-gradient(145deg,#d4af37,#c19d2b);
  color: #fff;
  border: none;
  width: 400rpx;
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.2);
  transition: transform 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40rpx;
}
.card-back .buy-btn:active {
  transform: scale(0.95);
}

/* 支付方式选择弹窗 */
.payment-mask {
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

.payment-modal {
  width: 560rpx;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 0;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.payment-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  padding: 32rpx 0 24rpx;
}

.payment-content {
  padding: 32rpx 40rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.payment-text {
  font-size: 28rpx;
  color: #666666;
  text-align: center;
  line-height: 1.5;
}

.payment-buttons {
  display: flex;
  border-top: 1rpx solid #e5e5e5;
}

.payment-btn {
  flex: 1;
  padding: 28rpx 0;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  background: transparent;
  color: #333333;
  border-right: 1rpx solid #e5e5e5;
  transition: all 0.2s;
}

.payment-btn:last-child {
  border-right: none;
}

.coupon-btn {
  color: #09bb07;
}

.confirm-btn {
  color: #576b95;
  font-weight: 600;
}

.payment-btn:active {
  background: #f7f7f7;
}
</style>
