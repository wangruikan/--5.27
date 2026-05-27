<template>
  <view>
    <!-- 右下角悬浮按钮（替换后的充值中心按钮） -->
    <view class="button3" @click="openPanel">
      <image :src="rechargeImage" class="recharge"></image>
      <text class="recharge-text">充值中心</text>
    </view>

    <!-- 浮层 + 遮罩 -->
    <view v-if="showFloatPanel" class="overlay" @click="closePanel">
      <view class="float-container" @click.stop>
        <!-- 顶部积分 + 签到按钮 -->
        <view class="top-bar">
          <view class="top-bar-inner">
            <view class="points-display">积分: {{ points }}</view>
            <button
              class="float-sign-btn"
              :disabled="signStatus.hasSigned"
              :class="{ signed: signStatus.hasSigned }"
              @click="signIn">
              {{ signStatus.hasSigned ? "已签到" : "签到" }}
            </button>
          </view>
        </view>

        <!-- 充值列表 -->
        <scroll-view class="recharge-section" scroll-y="true">
          <view class="recharge-grid">
            <view
              class="recharge-card"
              v-for="(item, index) in rechargeOptions"
              :key="index"
              @click="handleRecharge(item)">
              <view class="card-price">{{ item.name || (item.price + ' 元') }}</view>
              <view class="card-points">{{ item.name ? (item.price + '元/' + item.points + '积分') : (item.points + ' 积分') }}</view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 使用抵扣券弹窗 -->
    <view
      v-if="showCouponDialog"
      class="overlay"
      @click="closeDialog('coupon')">
      <view class="center-dialog" @click.stop>
        <text>
          您有 {{ couponCount }} 张抵扣券，每张 {{ couponPrice }} 元，是否使用？
        </text>
        <view class="dialog-buttons">
          <button @click="confirmUseCoupon(true)">使用</button>
          <button @click="confirmUseCoupon(false)">不使用</button>
        </view>
      </view>
    </view>

    <!-- 支付弹窗 -->
    <view v-if="showPayDialog" class="overlay" @click="closeDialog('pay')">
      <view class="center-dialog" @click.stop>
        <text>
          确认支付 {{ currentPayAmount }} 元购买 {{ currentPayPoints }} 积分？
        </text>
        <view class="dialog-buttons">
          <button @click="pay">确认支付</button>
          <button @click="cancelPay">取消</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from "vue";
import { rechargeApi, userApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const rechargeImage = CLOUD_IMAGES.RECHARGE;

const points = ref(0);
const couponCount = ref(2);
const couponPrice = ref(58);
const signStatus = reactive({ hasSigned: false });
const rechargeOptions = reactive([
  { price: 128, points: 1000 },
  { price: 198, points: 3000 },
  { price: 298, points: 5000 },
  { price: 459, points: 10000 },
  { price: 599, points: 15000 },
  { name: '门票', price: 58, points: 5000 },
]);

const showFloatPanel = ref(false);
const showCouponDialog = ref(false);
const showPayDialog = ref(false);
let currentPayAmount = ref(0);
let currentPayPoints = ref(0);
let currentPayId = ref(undefined);
let useCouponPending = false;

function getTodayStr() {
  const today = new Date();
  return (
    today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate()
  );
}

function loadSignStatus() {
  const savedDate = uni.getStorageSync("lastSignDate") || "";
  signStatus.hasSigned = savedDate === getTodayStr();
  points.value = uni.getStorageSync("points") || 0;
}

function getMillisToNextMidnight() {
  const now = new Date();
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0
  );
  return tomorrow - now;
}

function scheduleReset() {
  const delay = getMillisToNextMidnight();
  setTimeout(() => {
    signStatus.hasSigned = false;
    uni.removeStorageSync("lastSignDate");
    scheduleReset();
  }, delay);
}

function signIn() {
  if (!signStatus.hasSigned) {
    userApi.userSignIn().then(data => {
      console.log('签到成功',signStatus.hasSigned)
      signStatus.hasSigned = true;
      uni.setStorageSync("lastSignDate", getTodayStr());
      points.value += 10;
      uni.setStorageSync("points", points.value);
      uni.showToast({ title: "签到成功，+10积分", icon: "success" });
    })
  }
}

function handleRecharge(item) {
  currentPayId.value = item.id
  currentPayAmount.value = item.price;
  currentPayPoints.value = item.points;

  if (couponCount.value > 0) {
    showCouponDialog.value = true;
  } else {
    useCouponPending = false;
    showPayDialog.value = true;
  }
}

function confirmUseCoupon(confirm) {
  useCouponPending = confirm;
  showCouponDialog.value = false;

  if (useCouponPending) {
    currentPayAmount.value -= couponPrice.value;
    if (currentPayAmount.value < 0) currentPayAmount.value = 0;
  }
  showPayDialog.value = true;
}

function pay() {
  if (useCouponPending && couponCount.value > 0) {
    couponCount.value -= 1;
  }
  points.value += currentPayPoints.value;
  uni.setStorageSync("points", points.value);
  rechargeApi.createRechargeOrder({
    amount: points.value,
    specId: currentPayId.value
  }).then(data => {
    showPayDialog.value = false;
    uni.showToast({ title: "支付成功", icon: "success" });
    useCouponPending = false;
  })
}

function cancelPay() {
  showPayDialog.value = false;
  useCouponPending = false;
}

function closePanel() {
  showFloatPanel.value = false;
}

function closeDialog(type) {
  if (type === "coupon") showCouponDialog.value = false;
  if (type === "pay") showPayDialog.value = false;
}
// 获取充值列表
const isLoaded = ref(false);

const getRechargeData = () => {
  // 使用静态数据，不调用接口
  isLoaded.value = true;
}

// 获取用户积分（使用登录接口，和顶部积分保持一致）
const getBackPoint = () => {
  userApi.login().then(data => {
    if (data && data.user) {
      points.value = data.user.points || 0
    }
  }).catch(err => {
    console.error('获取积分失败:', err)
  })
}

// 打开面板时加载数据（每次都重新加载）
const openPanel = () => {
  showFloatPanel.value = true;
  loadSignStatus();
  getRechargeData();
  getBackPoint();
};

// 监听从背包打开充值中心的事件
onMounted(() => {
  uni.$on('openRechargeCenter', openPanel)
})
onUnmounted(() => {
  uni.$off('openRechargeCenter', openPanel)
})
</script>

<style scoped>
/* 替换后的充值中心按钮样式 */
.button3 {
  width: 90px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 0;
  border-radius: 100px;
}

.button3 .recharge {
  width: 96px;
  height: 96px;
  position: absolute;
  z-index: 1;
}

.button3 .recharge-text {
  position: absolute;
  top: 80px;
  z-index: 2;
  color: #fff;
}

/* 浮层和内容保持原有样式 */
.overlay {
  position: fixed;
  top: 20px;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 998;
}

.float-container {
  width: 650rpx;
  height: 80vh;
  background: #1c2a4a;
  border-radius: 24rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
  border: 2rpx solid #f5e2b3;
}

.top-bar {
  padding: 40rpx 0 50rpx 10rpx;
}
.top-bar-inner {
  display: flex;
  align-items: center;
  position: relative;
}
.points-display {
  font-size: 18px;
  font-weight: bold;
  color: #f9f9f7;
  margin-left: 20rpx;
}
.float-sign-btn {
  position: absolute;
  right: 20rpx;
  top: 50%;
  transform: translateY(-50%);
  /* padding: 14rpx 30rpx; */
  font-size: 16px;
  font-weight: bold;
  border-radius: 50rpx;
  background: #f5e2b3;
  color: #1c2a4a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: none;
}
.float-sign-btn.signed {
  background: #6b6b6b;
  color: #ddd;
  box-shadow: none;
}

.recharge-section {
  flex: 1;
  overflow-y: auto;
}
.recharge-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  justify-content: space-between;
  padding: 0 10rpx;
}
.recharge-card {
  width: 48%;
  background: linear-gradient(135deg, #f5e2b3, #d4a84e);
  border-radius: 20rpx;
  padding: 28rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  transition: none;
}
.card-price {
  font-size: 18px;
  font-weight: bold;
  color: #1c2a4a;
  margin-bottom: 10rpx;
}
.card-points {
  font-size: 14px;
  color: #1c2a4a;
  opacity: 0.9;
}

.center-dialog {
  width: 80%;
  background: #f9f9f7;
  padding: 40rpx 30rpx;
  border-radius: 20rpx;
  text-align: center;
  color: #1c2a4a;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}
.center-dialog text {
  font-size: 16px;
  line-height: 1.6;
}
.dialog-buttons {
  margin-top: 30rpx;
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
}
.dialog-buttons button {
  flex: 1;
  padding: 20rpx 0;
  border-radius: 50rpx;
  font-weight: bold;
  font-size: 16px;
  color: #1c2a4a;
  transition: none;
}
.dialog-buttons button:first-child {
  background: #f5e2b3;
}
.dialog-buttons button:last-child {
  background: #ccc;
  color: #333;
}
</style>
