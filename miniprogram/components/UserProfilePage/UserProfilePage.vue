<template>
  <view>
    <!-- 个人中心按钮 -->
    <view class="button" @click="handlePerson">
      <image
        :src="personalDetailsImage"
        class="personal-details"></image>
      <text class="personal-details-text">个人中心</text>
    </view>

    <!-- 玩家信息卡片 -->
    <view v-if="showPlayerCard" class="overlay" @click="closePlayerCard">
      <view class="player-card" @click.stop>
        <!-- 顶部玩家信息 -->
        <view class="top-header avatar-down">
          <view class="header-left">
            <image
              class="avatar"
              :src="player.avatar"
              mode="aspectFill"
              @click="handleAvatarTap" />
            <view class="player-info">
              <view class="name-row">
                <view class="player-name" @click="handleNameTap">
                  {{ player.name }}
                </view>
                <!-- 管理员按钮 - 只有超级管理员显示 -->
                <view v-if="player.isAdmin" class="admin-badge" @click="goToAdmin">
                  <text class="admin-text">管理</text>
                </view>
              </view>
              <view class="player-faction">{{ player.faction }}</view>
            </view>
          </view>
          <view class="header-right">
            <text class="level">Lv.{{ player.level }}</text>
          </view>
        </view>

        <!-- 内容区 -->
        <view class="card-body">
          <!-- 等级进度条 -->
          <view class="level">
            <text class="level-text">Lv.{{ player.level }}</text>
            <view class="level-bar">
              <view
                class="level-progress"
                :style="{ width: player.expPercent + '%' }"></view>
            </view>
            <text class="level-text">{{ player.expPercent }}%</text>
          </view>

          <!-- 称号描述 -->
          <view class="title-desc" v-if="player.titleDescription">
            <view class="desc-label">称号说明</view>
            <text class="desc-text">{{ player.titleDescription }}</text>
          </view>

          <!-- 信息网格 -->
          <view class="info-grid">
            <view class="info-item">
              <text class="label">性别</text>
              {{ player.gender }}
            </view>
            <view class="info-item">
              <text class="label">称号</text>
              {{ player.title }}
            </view>
            <view class="info-item">
              <text class="label">排名</text>
              {{ player.rank }}
            </view>
            <view class="info-item">
              <text class="label">账号</text>
              {{ player.account }}
            </view>
            <view class="info-item">
              <text class="label">总场数</text>
              {{ player.totalGames }}
            </view>
            <view class="info-item">
              <text class="label">胜场数</text>
              {{ player.wins }}
            </view>
            <view class="info-item">
              <text class="label">游戏时长</text>
              {{ player.playTime }}
            </view>
            <view class="info-item">
              <text class="label">猎杀人数</text>
              {{ player.kills }}
            </view>
          </view>
          <!-- 存放二维码（已隐藏）-->
          <!-- <view class="cardBox">
            <view class="carddisplay">
              <view class="cardLeft">
                <view class="">长按 保存图片至本地</view>
                <view class="">长按 识别二维码添加YoYo</view>
              </view>
              <view class="cardRight">
                <image
                  src="https://img1.baidu.com/it/u=16287752,2019165622&fm=253&app=138&f=JPEG?w=266&h=266"
                  class="cardImg" />
              </view>
            </view>
          </view> -->
        </view>

        <!-- 底部按钮 -->
        <view class="bottom-btns btn-up">
          <button
            v-for="(btn, index) in player.buttons"
            :key="index"
            class="btn"
            @click="btn.onClick">
            {{ btn.text }}
          </button>
        </view>
      </view>
    </view>

    <!-- 积分弹窗 -->
    <view v-if="showModal" class="overlay" @click="closeModal">
      <view class="modal" @click.stop>
        <view class="modal-header">{{ modalTitle }}</view>

        <!-- 存放积分 -->
        <template v-if="modalType === 'store'">
          <view
            class="input-box"
            :class="{ active: activeField === 'points' }"
            @touchstart="activeField = 'points'">
            <text v-if="points.length">{{ points }}</text>
            <text v-else class="placeholder">积分数</text>
          </view>
          <view
            class="input-box"
            :class="{ active: activeField === 'kills' }"
            @touchstart="activeField = 'kills'">
            <text v-if="kills.length">{{ kills }}</text>
            <text v-else class="placeholder">猎杀数</text>
          </view>
        </template>

        <!-- 取用积分 -->
        <template v-else>
          <view class="inputs">
            <view class="input-box">
              <text v-if="points.length">{{ points }}</text>
              <text v-else class="placeholder">积分数</text>
            </view>
          </view>
        </template>

        <!-- 数字键盘 -->
        <view class="keypad">
          <view
            v-for="n in keypadLayout"
            :key="n.label"
            class="key"
            :class="n.type"
            @touchstart="handleKey(n)">
            {{ n.label }}
          </view>
        </view>
      </view>
    </view>

    <!-- 更改名字弹窗 -->
    <view v-if="showNameModal" class="overlay" @click="closeNameModal">
      <view class="modal" @click.stop>
        <view class="modal-header">更改名字</view>
        <input
          class="name-input"
          v-model="tempName"
          type="text"
          :maxlength="20"
          confirm-type="done"
          placeholder="请输入新的名字"
          @confirm="confirmName" />
        <view class="name-btns">
          <view class="key clear" @click="closeNameModal">取消</view>
          <view class="key confirm" @click="confirmName">确定</view>
        </view>
      </view>
    </view>

    <!-- 登录弹窗 -->
    <LoginModal 
      :visible="showLoginModal" 
      @close="handleLoginClose" 
      @loginSuccess="handleLoginSuccess" 
    />
  </view>
</template>

<script setup>
import { reactive, ref } from "vue";
import LoginModal from '../LoginModal/LoginModal.vue';
import { isLoggedIn } from '../../utils/auth.js';
import { userApi, pointsApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const personalDetailsImage = CLOUD_IMAGES.PERSONAL_DETAILS;

const showPlayerCard = ref(false);
const showModal = ref(false);
const modalTitle = ref("");
const modalType = ref(""); // 'store' | 'take'
const points = ref("");
const kills = ref("");
const rank = ref("");
const activeField = ref("points");

const showNameModal = ref(false);
const tempName = ref("");
const showLoginModal = ref(false);
const isLogin = ref(false);

const player = reactive({
  avatar: "https://cdn-icons-png.flaticon.com/512/147/147144.png",
  name: "一个自信的人",
  faction: "风情酒馆",
  gender: "男",
  rank: "NO." + 13,
  title: "德州萌新",
  titleDescription: "",
  account: "20051168",
  totalGames: 328,
  wins: 197,
  playTime: "256h",
  kills: 542,
  level: 1,
  expPercent: 0,
  isAdmin: false, // 从后端获取，permission=1时为true
  buttons: [
    {
      text: "存放积分",
      onClick: () => {
        modalTitle.value = "存放积分";
        modalType.value = "store";
        points.value = "";
        kills.value = "";
        activeField.value = "points";
        showModal.value = true;
      },
    },
    {
      text: "取用积分",
      onClick: () => {
        modalTitle.value = "取用积分";
        modalType.value = "take";
        points.value = "";
        showModal.value = true;
      },
    },
  ],
});
// 处理个人中心点击
function handlePerson(){
  // 从本地存储获取用户信息
  try {
    const userInfo = uni.getStorageSync('USER_INFO_KEY');
    if (userInfo && userInfo.user) {
      const user = userInfo.user;
      
      // 加载用户基本信息
      player.name = user.username || player.name;
      player.faction = user.faction || player.faction;
      player.avatar = user.avatarUrl || player.avatar;
      player.level = user.level || 1;
      player.account = user.phone || user._id || player.account;
      player.title = user.title || '普通玩家';
      
      // 性别转换：1=男，2=女
      if (user.gender === 1) {
        player.gender = '男';
      } else if (user.gender === 2) {
        player.gender = '女';
      } else {
        player.gender = '未知';
      }
      
      // 游戏数据
      player.totalGames = user.matchesPlayed || 0;
      player.wins = user.matchesWon || 0;
      player.kills = user.kills || 0;
      player.playTime = user.playTime || 0;
      
      // 排名（如果有的话）
      player.rank = user.rank ? `NO.${user.rank}` : '未上榜';
      
      // 经验百分比（确保在0-100之间）
      const exp = user.exp || 0;
      const maxExp = user.maxExp || 100;
      player.expPercent = Math.min(100, Math.max(0, Math.floor((exp / maxExp) * 100)));
      
      // 判断是否是超级管理员：permission=1
      player.isAdmin = user.permission === 1;
      
      console.log('用户信息已加载:', user);
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
  }
  
  // 显示个人信息卡片
  showPlayerCard.value = true;
  
  // 打开时从后端获取最新用户信息（每次都重新加载）
  getUserMessage();
}

// 处理登录成功
function handleLoginSuccess(userInfo) {
  isLogin.value = true;
  // 可以在这里更新用户信息
  console.log('登录成功:', userInfo);
  // 登录成功后显示个人信息卡片
  showPlayerCard.value = true;
}

// 处理登录弹窗关闭
function handleLoginClose() {
  showLoginModal.value = false;
}
const keypadLayout = [
  { label: "1", type: "num" },
  { label: "2", type: "num" },
  { label: "3", type: "num" },
  { label: "4", type: "num" },
  { label: "5", type: "num" },
  { label: "6", type: "num" },
  { label: "7", type: "num" },
  { label: "8", type: "num" },
  { label: "9", type: "num" },
  { label: "清空", type: "clear" },
  { label: "0", type: "num" },
  { label: "确认", type: "confirm" },
];

const handleKey = (key) => {
  if (key.type === "num") {
    if (modalType.value === "store") {
      if (activeField.value === "points") {
        points.value += key.label;
      } else {
        kills.value += key.label;
      }
    } else {
      points.value += key.label;
    }
  } else if (key.type === "clear") {
    if (modalType.value === "store") {
      if (activeField.value === "points") {
        points.value = "";
      } else {
        kills.value = "";
      }
    } else {
      points.value = "";
    }
  } else if (key.type === "confirm") {
    confirm();
  }
};

const confirm = async() => {
  if (modalType.value === "store") {
    const isPointsEmpty = points.value.trim() === "";
    const isKillsEmpty = kills.value.trim() === "";
    if ((isPointsEmpty && isKillsEmpty) || (!isPointsEmpty && !isKillsEmpty)) {
      console.log("存放 - 积分数:", points.value);
      console.log("存放 - 猎杀数:", kills.value);
      pointsApi.depositPoints(points.value, kills.value).then(data => {
        uni.showToast({
          title: "操作成功",
          icon: "success",
        });
        showModal.value = false;
        console.log("存入 - 积分数:", points.value);
        // 触发首页积分刷新
        uni.$emit('refreshPoints');
      })
    } else {
      uni.showToast({
        title: "积分数和猎杀数必须同时填写或同时为空",
        icon: "none",
      });
    }
  } else {
    pointsApi.withdrawPoints(points.value).then(data => {
      uni.showToast({
        title: "操作成功",
        icon: "success",
      });
      showModal.value = false;
      console.log("取用 - 积分数:", points.value);
      // 触发首页积分刷新
      uni.$emit('refreshPoints');
    })
  }
};

const closeModal = () => {
  showModal.value = false;
};

const closePlayerCard = () => {
  showPlayerCard.value = false;
};

// 跳转到管理后台
const goToAdmin = () => {
  uni.navigateTo({
    url: '/pages/admin/index/index',
    success: () => {
      showPlayerCard.value = false;
    },
    fail: (err) => {
      console.error('跳转失败:', err);
      uni.showToast({
        title: '跳转失败',
        icon: 'none'
      });
    }
  });
};

let lastTapTimeAvatar = 0;
let lastTapTimeName = 0;

const handleAvatarTap = () => {
  const now = Date.now();
  if (now - lastTapTimeAvatar < 300) {
    changeAvatar();
  }
  lastTapTimeAvatar = now;
};

const handleNameTap = () => {
  const now = Date.now();
  if (now - lastTapTimeName < 300) {
    openNameModal();
  }
  lastTapTimeName = now;
};

const changeAvatar = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ["original", "compressed"],
    sourceType: ["album", "camera"],
    success: (res) => {
      const tempFilePath = res.tempFilePaths?.[0] || res.tempFiles?.[0]?.path;
      if (tempFilePath) player.avatar = tempFilePath;
    },
    fail: (err) => {
      console.log("选择头像失败", err);
    },
  });
};

const openNameModal = () => {
  tempName.value = "";
  showNameModal.value = true;
};
const closeNameModal = () => {
  showNameModal.value = false;
};
const confirmName = () => {
  const newName = (tempName.value || "").trim();
  if (!newName) {
    uni.showToast({ title: "名字不能为空", icon: "none" });
    return;
  }
  player.name = newName;
  showNameModal.value = false;
};
const isLoaded = ref(false);

// 获取用户信息
const getUserMessage = () => {
  userApi.getUserInfo().then(data => {
    player.avatar= data.user.avatarUrl
    player.name= data.user.username
    player.faction= data.user.faction
    // 性别转换：1=男，2=女
    if (data.user.gender === 1) {
      player.gender = '男'
    } else if (data.user.gender === 2) {
      player.gender = '女'
    } else {
      player.gender = '未知'
    }
    player.rank= data.user.rank ? `NO.${data.user.rank}` : '未上榜'
    player.account= data.user._id
    player.totalGames= data.user.matchesPlayed || 0
    player.wins= data.user.matchesWon || 0
    player.playTime= data.user.playTime || 0
    player.kills= data.user.kills || 0
    
    // 等级信息
    if (data.user.levelInfo) {
      player.level = data.user.levelInfo.level || 1
      player.title = data.user.levelInfo.title || '德州萌新'
      player.titleDescription = data.user.levelInfo.titleDescription || ''
      player.expPercent = data.user.levelInfo.expProgress || 0
    } else {
      player.level = data.user.level || 1
      player.title = '德州萌新'
      player.titleDescription = ''
      player.expPercent = 0
    }
    
    isLoaded.value = true;
    console.log('个人中心', data)
    console.log('等级信息:', {
      level: player.level,
      title: player.title,
      titleDescription: player.titleDescription,
      expPercent: player.expPercent
    })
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

.personal-details {
  width: 80px;
  height: 80px;
  position: absolute;
  z-index: 1;
}

.personal-details-text {
  position: absolute;
  z-index: 2;
  top: 72px;
  color: #f9f9f7;
}

/* 玩家卡片样式 */

.player-card {
  width: 650rpx;
  height: 80vh;
  display: flex;
  flex-direction: column;
  border-radius: 20rpx;
  background: #0e1a2d;
  overflow: hidden;
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.45);
  margin-top: 20px;
}

/* 顶部信息栏 */
.top-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: linear-gradient(90deg, #1b2a47, #243b60);
  border-bottom: 2rpx solid rgba(245, 226, 179, 0.8);
}

.avatar-down {
  padding-top: 40rpx;
}

.header-left {
  display: flex;
  align-items: center;
}

.avatar {
  width: 90rpx;
  height: 90rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  margin-right: 20rpx;
}

.player-info {
  display: flex;
  flex-direction: column;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.player-name {
  color: #f9f9f7;
  font-size: 28rpx;
  font-weight: 700;
}

.admin-badge {
  padding: 4rpx 16rpx;
  background: linear-gradient(135deg, #f5e2b3, #d4a84e);
  border-radius: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(212, 168, 78, 0.4);
}

.admin-text {
  color: #1a1a1a;
  font-size: 22rpx;
  font-weight: bold;
}

.player-faction {
  color: #f7d774;
  font-size: 24rpx;
}

.header-right .level {
  color: #f9f9f7;
  font-size: 26rpx;
  font-weight: bold;
}

/* 卡片内容 */
.card-body {
  padding: 30rpx 24rpx;
  flex: 1;
  overflow-y: auto;
}

/* 等级进度条 */
.level {
  display: flex;
  align-items: center;
  padding: 14rpx 4rpx 16rpx;
}

.level-text {
  color: #f9f9f7;
  font-size: 22rpx;
}

.level-bar {
  flex: 1;
  height: 12rpx;
  margin: 0 12rpx;
  border-radius: 6rpx;
  background: rgba(255, 255, 255, 0.16);
  overflow: hidden;
}

.level-progress {
  height: 100%;
  background: linear-gradient(
    270deg,
    #f7d774,
    rgba(245, 226, 179, 0.8),
    #f7d774
  );
  background-size: 200% 100%;
  animation: progressMove 3s linear infinite;
}

@keyframes progressMove {
  0% {
    background-position: 0% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx 16rpx;
  padding-bottom: 10rpx;
}

.info-item {
  background: #14233d;
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 12rpx;
  padding: 10rpx 12rpx;
  font-size: 22rpx;
  color: #cfd3dc;
}

.label {
  color: #f7d774;
  font-weight: 700;
  margin-right: 6rpx;
}

/* 称号描述 */
.title-desc {
  background: linear-gradient(135deg, rgba(20, 35, 61, 0.8), rgba(27, 42, 71, 0.8));
  border: 2rpx solid rgba(245, 226, 179, 0.6);
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.desc-label {
  color: #f7d774;
  font-size: 24rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  display: block;
}

.desc-text {
  color: #cfd3dc;
  font-size: 22rpx;
  line-height: 1.6;
  display: block;
}

/* 底部按钮 */
.bottom-btns {
  display: flex;
  padding: 16rpx 24rpx;
  gap: 16rpx;
  background: #14233d;
  border-top: 2rpx solid rgba(245, 226, 179, 0.8);
}

.btn {
  flex: 1;
  padding: 16rpx 32rpx;
  border: none;
  border-radius: 50rpx;
  background: linear-gradient(to bottom, #f5e2b3, #d4a84e);
  color: #f9f9f7;
  font-weight: bold;
  font-size: 28rpx;
  box-shadow: 0 8rpx 12rpx rgba(0, 0, 0, 0.5);
}

.btn:active {
  transform: translateY(2rpx);
}

/* 弹窗通用 */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.modal {
  width: 520rpx;
  background: center/cover no-repeat, #000;
  border: 4rpx solid #d4a84e;
  border-radius: 20rpx;
  padding: 20rpx;
  box-shadow: 0 0 30rpx rgba(0, 0, 0, 0.8);
}

.modal-header {
  text-align: center;
  color: #f5e2b3;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

/* 复用的输入框（积分弹窗） */
.inputs {
  height: 160rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.input-box {
  width: 100%;
  min-height: 70rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #d4a84e;
  border-radius: 14rpx;
  background: rgba(255, 215, 0, 0.05);
  color: #f5e2b3;
  font-size: 28rpx;
  margin-bottom: 20rpx;
}

.input-box.active {
  border-color: #f9f9f75a0;
  box-shadow: 0 0 12rpx #f5e2b3;
}

.placeholder {
  color: rgba(255, 255, 255, 0.4);
}

/* 数字键盘 */
.keypad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
}

.key {
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: bold;
  border-radius: 12rpx;
  border: 2rpx solid #d4a84e;
}

.num {
  background: linear-gradient(to bottom, #1a1a1a, #0e0e0e);
  color: #f5e2b3;
}

.clear {
  background: linear-gradient(to bottom, #444, #222);
  color: #f9f9f7;
}

.confirm {
  background: linear-gradient(to bottom, #f5e2b3, #d4a84e);
  color: #f9f9f7;
  box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.5);
}

/* 更改名字弹窗 */
.name-input {
  width: 92%;
  height: 70rpx;
  background: rgba(255, 255, 255, 0.05);
  border: 2rpx solid #f5e2b3;
  border-radius: 14rpx;
  padding: 0 20rpx;
  color: #f9f9f7;
  font-size: 28rpx;
  margin: 20rpx 0;
  outline: none;
  box-shadow: none;
}

.name-input:focus {
  outline: none;
  box-shadow: none;
  border-color: #f5e2b3;
}

.name-btns {
  display: flex;
  justify-content: space-between;
}

.name-btns .key {
  flex: 1;
  margin: 0 8rpx;
  padding: 16rpx 0;
  border-radius: 14rpx;
  font-weight: bold;
  font-size: 28rpx;
  text-align: center;
  outline: none;
}

.name-btns .key.clear {
  background: #666;
  color: #f9f9f7;
}

.name-btns .key.confirm {
  background: linear-gradient(to bottom, #f5e2b3, #d4a84e);
  color: #f9f9f7;
}
.cardBox {
  color: #fff;
text-align: center;
margin-top: 150px;

}
.cardName{
	font-size: 24px;
	font-weight: bold;
}
.carddisplay {
	width: 100%;
    display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 20px;
  }
  .cardLeft{
	  text-align: left;
	  opacity: 0.8;
  }
  .cardRight {
	  /* width: 40px; */
  }
  .cardImg{
	  width: 80px;
	  height: 80px;
  }
</style>
