<template>
  <view class="goldbox-wrapper">
    <!-- 金币框 -->
    <view class="goldbox">
      <image :src="goldImage" class="Gold" />
      <view class="gold-coin"></view>
      <text class="score">{{ score }}</text>
    </view>
    <!-- 底部弹框及遮罩 -->
    <transition name="slide-up">
      <view v-if="showShop" class="shop-overlay" @click="closeShop">
        <view class="shop-modal" @click.stop>
          <!-- 弹框标题栏 -->
          <view class="modal-header">
            <text class="modal-title">选择店铺</text>
            <view class="close-btn" @click="closeShop">×</view>
          </view>
          <!-- 店铺列表 -->
          <view class="shop-list">
            <view
              v-for="(shop, index) in shops"
              :key="index"
              class="shop-item"
              @click="selectShop(shop)">
              {{ shop.shopName }}
            </view>
          </view>
        </view>
      </view>
    </transition>
  </view>
</template>

<script setup>
import { ref, reactive } from "vue";
import { pointsApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const goldImage = CLOUD_IMAGES.GOLD;

const props = defineProps({
  score: {
    type: Number,
    default: 0,
  },
  value: { type: String, default: "100" },
});

const isSelected = ref(false);
const isDragging = ref(false);
const isBlinking = ref(false);
const pos = reactive({ x: 0, y: 0 });

const showShop = ref(false);
const showShoptitle = ref("");
const shops = ref([
  {
    name: "店铺A",
    val: 1,
  },
  {
    name: "店铺B",
    val: 2,
  },
  {
    name: "店铺C",
    val: 3,
  },
  {
    name: "店铺D",
    val: 4,
  },
  {
    name: "店铺E",
    val: 5,
  },
  {
    name: "店铺F",
    val: 6,
  },
  {
    name: "店铺G",
    val: 7,
  },
]);
const isLoaded = ref(false);

// 获取店铺列表
const getShopData = () => {
  pointsApi.getShopList().then((data) => {
    shops.value = data
    isLoaded.value = true;
    console.log("店铺接口返回:", shops, data);
  });
}

// 打开店铺时加载数据（每次都重新加载）
const toggleShop = () => {
  showShop.value = true;
  getShopData();
};

const closeShop = () => {
  showShop.value = false;
};

const selectShop = (shop) => {
  console.log("选择店铺:", shop);
  showShop.value = false;
  showShoptitle.value = shop.val;
};
</script>

<style lang="scss" scoped>
.goldbox-wrapper {
  display: flex;
  align-items: center;
  position: relative;
  gap: 20px;
  // justify-content: space-between;
}
.goldboxtitle {
  display: flex;
  color: #fff;
  align-items: center;
  margin-top: 22px;
  margin-left: 20px;
}
/* 金币框样式保持不变 */
.goldbox {
  display: flex;
  align-items: center;
  position: relative;
  width: fit-content;
  margin: 45px 0px 20px -20px;
  .Gold {
    width: 52px;
    height: 52px;
    z-index: 3;
    position: relative;
    left: 15px;
    top: -2px;
  }

  .gold-coin {
    min-width: 100px;
    width: fit-content;
    padding: 0 12px;
    height: 24px;
    background: #d8d8d8;
    opacity: 0.15;
    border-radius: 0px 30px 30px 0px;
    z-index: 2;
    box-sizing: border-box;
  }

  .score {
    position: relative;
    color: #fff;
    z-index: 3;
    margin-left: -86px;
    font-size: 14px;
  }
}

/* 图片按钮 */
.shop-btn {
  width: 25px;
  height: 25px;
  cursor: pointer;
  position: relative;
  z-index: 5;
  // margin-left: 50px; /* 向右移动 */
  // margin-top: 20px;
}

/* 遮罩 */
.shop-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  backdrop-filter: blur(2px);
}

/* 底部弹框样式 */
.shop-modal {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.2);
  max-height: 60vh;
  z-index: 11;
  display: flex;
  flex-direction: column;
}

/* 弹框标题栏 */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 15px 20px;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 15px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #666;
  cursor: pointer;
  transition: none;
}

.close-btn:hover {
  background: #e0e0e0;
  color: #333;
}

/* 店铺列表容器 */
.shop-list {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 20px;
}

.shop-item {
  padding: 12px 20px;

  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  font-size: 16px;
  color: #333;
  transition: none;
  position: relative;
}

.shop-item:last-child {
  border-bottom: none;
}

.shop-item:hover {
  background-color: #f8f9fa;
}

.shop-item:active {
  background-color: #e9ecef;
  transform: scale(0.98);
}

/* 底部向上滑入动画 */
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.slide-up-enter-to,
.slide-up-leave-from {
  transform: translateY(0);
  opacity: 1;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: none;
}
.chip {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
  z-index: 10;
}

/* 外圈 */
.chip-border {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #ffd700, #ffa500);
  box-shadow: 0 6rpx 14rpx rgba(0, 0, 0, 0.35);
  z-index: 1;
}

/* 外圈刻度 */
.chip-ticks {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-image: repeating-conic-gradient(
    rgba(255, 255, 255, 0.15) 0deg 12deg,
    transparent 12deg 24deg
  );
  z-index: 2;
}

/* 内圈底纹 */
.chip-core {
  position: absolute;
  width: 70%;
  height: 70%;
  border-radius: 50%;
  /* 修改中心颜色：深金属光泽 */
  background: radial-gradient(circle at 30% 30%, #ffd54f, #ffb300);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
  box-shadow: inset 0 4rpx 8rpx rgba(0, 0, 0, 0.35);
}

/* 内圈高光 */
.chip-inner-glow {
  position: absolute;
  width: 90%;
  height: 90%;
  border-radius: 50%;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(255, 255, 255, 0.25),
    transparent
  );
  z-index: 4;
}

/* 中心面值 */
.chip-value {
  font-size: 38rpx;
  font-weight: bold;
  color: #b8860b;
  text-shadow: 1rpx 1rpx 2rpx rgba(0, 0, 0, 0.6);
  z-index: 5;
}

/* 高光闪烁 */
.chip-highlight {
  position: absolute;
  top: 10%;
  left: 10%;
  width: 80%;
  height: 80%;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.25);
  z-index: 6;
  pointer-events: none;
  // transition: opacity 0.3s;
}

.chip-highlight.blink {
  opacity: 0.85;
}
</style>
