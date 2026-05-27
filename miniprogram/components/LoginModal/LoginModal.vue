<template>
  <view class="login-modal-overlay" v-if="visible" @click="handleClose">
    <view class="login-modal" @click.stop>
      <!-- 头部 -->
      <view class="modal-header">
        <view class="header-bg"></view>
        <view class="close-btn" @click="handleClose">
          <text class="close-icon">×</text>
        </view>
        <view class="header-content">
          <view class="logo-container">
            <image
              class="app-logo"
              src="/static/img/my/head.png"
              mode="aspectFill" />
            <view class="logo-shine"></view>
          </view>
          <view class="app-name">muma</view>
          <view class="welcome-text">欢迎来到精彩世界</view>
        </view>
      </view>

      <!-- 主体内容 -->
      <view class="modal-body">
        <view class="login-title">
          <text class="title-main">快速登录</text>
          <text class="title-sub">一键登录，畅享更多精彩</text>
        </view>

        <!-- 登录按钮 -->
        <button class="login-btn" @click="login">
          <view class="btn-content">
            <text class="btn-text">微信一键登录</text>
          </view>
          <view class="btn-shine"></view>
        </button>

        <!-- 手机号授权按钮（可选） -->
        <button
          v-if="showPhoneAuth"
          open-type="getPhoneNumber"
          class="phone-auth-btn"
          @getphonenumber="loginWithPhone">
          <view class="btn-content">
            <text class="btn-text">手机号授权登录</text>
          </view>
        </button>

        <!-- 装饰元素 -->
        <view class="decorative-elements">
          <view class="element element-1"></view>
          <view class="element element-2"></view>
          <view class="element element-3"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from "vue";
import { userApi } from "../../api/index.js";
import { runFullDiagnostic } from "../../utils/cloud-debug.js";
import { runFullLoginTest, quickDiagnose } from "../../utils/login-debug.js";

// 组件属性定义
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
});

// 组件事件定义
const emit = defineEmits(["close", "loginSuccess"]);

// 响应式数据
const visible = ref(props.visible);
const showPhoneAuth = ref(false); // 控制是否显示手机号授权按钮
const showDebugBtn = ref(true); // 控制是否显示调试按钮（开发环境可设为true）

// 监听props变化
watch(
  () => props.visible,
  (newVal) => {
    visible.value = newVal;
  },
  { immediate: true }
);

// 关闭弹窗
function handleClose() {
  visible.value = false;
  emit("close");
}

// 微信登录函数（不需要手机号）
function login() {
  uni.showLoading({
    title: "登录中.111..",
    mask: true,
  });
 
  wx.login({
    success: function (res) {
      console.log("微信登录成功，code:", res.code);

      // 检查云开发环境
      if (!wx.cloud) {
        console.error("微信云开发未启用");
        uni.hideLoading();
        uni.showModal({
          title: "错误",
          content: "微信云开发未启用，请检查配置",
          showCancel: false,
        });
        return;
      }

      // 调用云开发登录接口（不传手机号）

      userApi
        .login({
          code: res.code,
          isApp: 1,
        })
        .then((data) => {
          console.log("登录接口返回:", data);

          // 登录成功，保存用户信息
          if (data && data.user) {
            // 保存用户信息到本地存储
            uni.setStorageSync("userInfo", data.user);
            uni.setStorageSync("character", data.character);
            uni.setStorageSync("isLogin", true);

            uni.hideLoading();
            uni.showToast({
              title: "登录成功",
              icon: "success",
              duration: 1500,
            });

            // 触发登录成功事件
            emit("loginSuccess", data.user);
            handleClose();
          } else {
            // 用户不存在，可能需要注册
            console.log("用户不存在，需要注册");
            uni.hideLoading();
            uni.showModal({
              title: "提示",
              content: "用户不存在，是否前往创建用户信息？",
              success: (result) => {
                if (result.confirm) {
                  // 跳转到用户信息创建页面
                  uni.navigateTo({
                    url: "/pages/register/register?code=" + res.code,
                  });
                  handleClose();
                }
              },
            });
          }
        })
        .catch((error) => {
          console.error("登录失败详情:", error);
          uni.hideLoading();

          let errorMsg = "登录失败，请重试";

          // 根据错误类型提供更友好的提示
          if (error.message) {
            if (error.message.includes("云开发未初始化")) {
              errorMsg = "系统初始化中，请稍后重试";
            } else if (error.message.includes("网络")) {
              errorMsg = "网络连接失败，请检查网络";
            } else if (error.message.includes("云函数不存在")) {
              errorMsg = "服务暂时不可用，请联系客服";
            } else {
              errorMsg = error.message;
            }
          }

          uni.showToast({
            title: errorMsg,
            icon: "none",
            duration: 3000,
          });
        });
    },
    fail: (error) => {
      console.error("wx.login失败:", error);
      uni.hideLoading();
      uni.showToast({
        title: "获取登录凭证失败",
        icon: "none",
        duration: 2000,
      });
    },
  });
}

// 手机号授权登录函数（可选功能）
function loginWithPhone(e) {
  if (e.detail.errMsg == "getPhoneNumber:ok") {
    uni.showLoading({
      title: "登录中...",
      mask: true,
    });

    wx.login({
      success: function (res) {
        // 调用云开发登录接口（带手机号）
        userApi
          .login({
            phoneCode: e.detail.code,
            code: res.code,
            isApp: 1,
          })
          .then((data) => {
            // 登录成功，保存用户信息
            if (data && data.user) {
              // 保存用户信息到本地存储
              uni.setStorageSync("userInfo", data.user);
              uni.setStorageSync("character", data.character);
              uni.setStorageSync("isLogin", true);

              // 如果有手机号，也保存手机号
              if (data.user.phone) {
                uni.setStorageSync("phone", data.user.phone);
              }

              uni.hideLoading();
              uni.showToast({
                title: "登录成功",
                icon: "success",
                duration: 1500,
              });

              // 触发登录成功事件
              emit("loginSuccess", data.user);
              handleClose();
            } else {
              // 用户不存在，可能需要注册
              uni.hideLoading();
              uni.showModal({
                title: "提示",
                content: "用户不存在，是否前往创建用户信息？",
                success: (result) => {
                  if (result.confirm) {
                    // 跳转到用户信息创建页面
                    uni.navigateTo({
                      url:
                        "/pages/register/register?code=" +
                        res.code +
                        "&phoneCode=" +
                        e.detail.code,
                    });
                    handleClose();
                  }
                },
              });
            }
          })
          .catch((error) => {
            console.error("登录失败:", error);
            uni.hideLoading();
            uni.showToast({
              title: error.message || "登录失败，请重试",
              icon: "none",
              duration: 2000,
            });
          });
      },
      fail: (error) => {
        console.error("wx.login失败:", error);
        uni.hideLoading();
        uni.showToast({
          title: "获取登录凭证失败",
          icon: "none",
          duration: 2000,
        });
      },
    });
  } else {
    console.error("获取手机号失败:", e.detail);
    uni.showToast({
      title: "授权失败，请重试",
      icon: "none",
      duration: 2000,
    });
  }
}

// 环境诊断函数
function runDebug() {
  console.log("开始诊断云开发环境...");
  quickDiagnose();
}

// 完整联调测试函数
async function runLoginTest() {
  console.log("开始完整登录联调测试...");

  try {
    uni.showLoading({
      title: "正在测试...",
      mask: true,
    });

    const result = await runFullLoginTest();

    uni.hideLoading();

    if (result && result.user) {
      // 测试成功，自动填充登录信息
      uni.setStorageSync("userInfo", result.user);
      uni.setStorageSync("character", result.character);
      uni.setStorageSync("isLogin", true);

      emit("loginSuccess", result.user);
      handleClose();
    }
  } catch (error) {
    uni.hideLoading();
    console.error("联调测试失败:", error);
  }
}
</script>

<style lang="scss" scoped>
.login-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10rpx);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease-out;
}

.login-modal {
  width: 640rpx;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  border-radius: 40rpx;
  overflow: hidden;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);
  animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
}

/* 头部样式 */
.modal-header {
  position: relative;
  height: 320rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, #1c2a4a, #1c2a4a);
  //   background: linear-gradient(to bottom, #f5e2b3, #d4a84e);
  //   background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  opacity: 0.9;
}

.close-btn {
  position: absolute;
  top: 30rpx;
  right: 30rpx;
  width: 60rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10rpx);
  z-index: 10;
}

.close-icon {
  color: #ffffff;
  font-size: 36rpx;
  font-weight: 300;
  line-height: 1;
}

.header-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 5;
}

.logo-container {
  position: relative;
  margin-bottom: 20rpx;
}

.app-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 6rpx solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.2);
}

.logo-shine {
  position: absolute;
  top: 10rpx;
  left: 10rpx;
  right: 10rpx;
  bottom: 10rpx;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.3) 0%,
    transparent 50%,
    rgba(255, 255, 255, 0.1) 100%
  );
  animation: logoShine 3s ease-in-out infinite;
}

.app-name {
  color: #ffffff;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.3);
}

.welcome-text {
  color: rgba(255, 255, 255, 0.9);
  font-size: 24rpx;
  opacity: 0.8;
}

/* 主体内容 */
.modal-body {
  padding: 60rpx 50rpx 80rpx;
  position: relative;
}

.login-title {
  text-align: center;
  margin-bottom: 60rpx;
}

.title-main {
  display: block;
  color: #2d3436;
  font-size: 42rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.title-sub {
  display: block;
  color: #636e72;
  font-size: 26rpx;
  opacity: 0.8;
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(180deg, #1c2a4a, #1c2a4a);
  //   background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50rpx;
  border: none;
  position: relative;
  overflow: hidden;
  margin-bottom: 40rpx;
  box-shadow: 0 8rpx 25rpx rgba(102, 126, 234, 0.4);
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  z-index: 2;
}

.btn-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
}

.btn-text {
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
  text-shadow: 0 1rpx 3rpx rgba(0, 0, 0, 0.2);
}

.btn-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 100%
  );
  animation: btnShine 2s ease-in-out infinite;
}

.login-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 5rpx 15rpx rgba(102, 126, 234, 0.3);
}

/* 手机号授权按钮 */
.phone-auth-btn {
  width: 100%;
  height: 80rpx;
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
  border-radius: 40rpx;
  border: none;
  margin-top: 20rpx;
  box-shadow: 0 6rpx 20rpx rgba(40, 167, 69, 0.3);

  .btn-content {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }

  .btn-text {
    color: #ffffff;
    font-size: 28rpx;
    font-weight: 500;
  }
}

.phone-auth-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 15rpx rgba(40, 167, 69, 0.2);
}

/* 调试按钮组 */
.debug-buttons {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
}

.debug-btn {
  flex: 1;
  height: 70rpx;
  background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
  border-radius: 35rpx;
  border: none;
  box-shadow: 0 4rpx 15rpx rgba(108, 117, 125, 0.3);
  opacity: 0.8;

  .btn-content {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }

  .btn-text {
    color: #ffffff;
    font-size: 22rpx;
    font-weight: 400;
  }
}

.debug-btn.test-btn {
  background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
  box-shadow: 0 4rpx 15rpx rgba(0, 123, 255, 0.3);
}

.debug-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 10rpx rgba(108, 117, 125, 0.2);
}

.debug-btn.test-btn:active {
  box-shadow: 0 2rpx 10rpx rgba(0, 123, 255, 0.2);
}

/* 装饰元素 */
.decorative-elements {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
}

.element {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    rgba(102, 126, 234, 0.1) 0%,
    rgba(118, 75, 162, 0.1) 100%
  );
}

.element-1 {
  width: 80rpx;
  height: 80rpx;
  top: 20rpx;
  right: 40rpx;
  animation: float 4s ease-in-out infinite;
}

.element-2 {
  width: 60rpx;
  height: 60rpx;
  bottom: 80rpx;
  left: 30rpx;
  animation: float 3s ease-in-out infinite reverse;
}

.element-3 {
  width: 40rpx;
  height: 40rpx;
  top: 50%;
  right: 20rpx;
  animation: float 5s ease-in-out infinite;
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(100rpx) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes logoShine {
  0%,
  100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.6;
  }
}

@keyframes btnShine {
  0% {
    left: -100%;
  }
  50% {
    left: 0;
  }
  100% {
    left: 100%;
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20rpx) rotate(180deg);
  }
}

/* 响应式适配 */
@media (max-width: 480px) {
  .login-modal {
    width: 90vw;
    margin: 0 5vw;
  }

  .modal-body {
    padding: 50rpx 40rpx 70rpx;
  }
}
</style>
