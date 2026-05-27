<template>
  <view class="page">
    <!-- 打开排行榜按钮 -->
    <view class="rankbox" @click="openRank">
      <view class="button">
        <text class="rank-text">排行榜</text>
      </view>
    </view>

    <!-- 遮罩层 -->
    <view v-if="showRank" class="overlay" @click="closeRank"></view>

    <!-- 悬浮排行榜 -->
    <view class="floating-rank" v-if="showRank">
      <!-- 顶部切换 -->
      <view class="tab-bar">
        <view 
          v-for="(tab, index) in rankTabs" 
          :key="index" 
          :class="['tab-item', currentRank === tab.value ? 'active' : '']"
          @click="switchRank(tab.value)">
          {{ tab.label }}
        </view>
      </view>

      <!-- 时间维度切换 -->
      <view class="time-bar">
        <view class="time-items-wrapper">
          <view 
            v-for="(tab, index) in timeTabs" 
            :key="index" 
            :class="['time-item', currentTime === tab.value ? 'active' : '']"
            @click="switchTime(tab.value)">
            {{ tab.label }}
          </view>
        </view>
        <button class="custom-btn" @click="toggleCustom">自定义</button>
      </view>

      <!-- 自定义弹窗遮罩 -->
      <view v-if="showCustom" class="custom-overlay" @click="showCustom = false"></view>

      <!-- 自定义弹窗 -->
      <view v-if="showCustom" class="custom-popup">
        <view class="picker-title">选择时间区间</view>
        <view class="picker-container">
          <!-- 开始时间 -->
          <picker-view :value="[startYearIndex, startMonthIndex, startDayIndex]" @change="onStartChange" class="picker-view">
            <picker-view-column>
              <view v-for="(y,i) in years" :key="i" class="picker-item">{{ y }}</view>
            </picker-view-column>
            <picker-view-column>
              <view v-for="(m,i) in months" :key="i" class="picker-item">{{ m }}</view>
            </picker-view-column>
            <picker-view-column>
              <view v-for="(d,i) in startDays" :key="i" class="picker-item">{{ d }}</view>
            </picker-view-column>
          </picker-view>

          <!-- 结束时间 -->
          <picker-view :value="[endYearIndex, endMonthIndex, endDayIndex]" @change="onEndChange" class="picker-view">
            <picker-view-column>
              <view v-for="(y,i) in years" :key="i" class="picker-item">{{ y }}</view>
            </picker-view-column>
            <picker-view-column>
              <view v-for="(m,i) in months" :key="i" class="picker-item">{{ m }}</view>
            </picker-view-column>
            <picker-view-column>
              <view v-for="(d,i) in endDays" :key="i" class="picker-item">{{ d }}</view>
            </picker-view-column>
          </picker-view>
        </view>
        <button class="apply-btn" @click="applyCustom">应用</button>
      </view>

      <!-- 前三名展示区（只在第1页显示） -->
      <view class="top3-container" v-if="currentPage === 1 && top3.length > 0">
        <view v-for="(item, index) in top3" :key="index" class="top3-item" :class="'rank-' + (index+1)">
          <view class="avatar-wrapper">
            <image :src="item.avatarUrl || defaultAvatar" class="top-avatar"/>
          </view>
          <text class="top-name">{{ item.username }}</text>
          <text class="top-score">{{ getScoreByDimension(item) }}</text>
        </view>
      </view>

      <!-- 普通排行榜 -->
      <view class="rank-list">
        <view 
          v-for="(item, index) in otherList" 
          :key="index" 
          class="rank-item"
        >
          <text class="rank-index">{{ item.rank }}</text>
          <image :src="item.avatarUrl || defaultAvatar" class="avatar" />
          <text class="name">{{ item.username }}</text>
          <text class="score">{{ getScoreByDimension(item) }}</text>
        </view>
      </view>

      <!-- 分页按钮 -->
      <view class="pagination">
        <button :disabled="currentPage === 1" @click="prevPage">上一页</button>
        <view class="page-input">
          <text>第</text>
          <input v-model.number="inputPage" @confirm="jumpPage" type="number" :max="totalPages" :min="1" />
          <text>/ {{ totalPages }}页</text>
        </view>
        <button :disabled="currentPage === totalPages" @click="nextPage">下一页</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { rankApi } from "../../api/index.js";

const showRank = ref(false);
const currentRank = ref("points");
const currentTime = ref("total");
const rankList = ref([]);

// 默认头像（微信默认头像）
const defaultAvatar = 'https://thirdwx.qlogo.cn/mmopen/vi_32/POgEwh4mIHO4nibH0KlMECNjjGxQUq24ZEaGT4poC6icRiccVGKSyXwibcPq4BWmiaIGuG1icwxaQX6grC9VemZoJ8rg/132';
const showCustom = ref(false);
const currentPage = ref(1);
const totalPages = ref(0)
const pageSize = 10;
const inputPage = ref(1);

// 排行榜切换
const rankTabs = [
  { label: "积分榜", value: "points" },
  { label: "猎人榜", value: "kills" },
  { label: "时间榜", value: "playTime" }
];
const timeTabs = [
  { label: "总榜", value: "total" },
  { label: "月榜", value: "monthly" },
  { label: "周榜", value: "weekly" },
  { label: "日榜", value: "daily" }
];

const switchRank = (val) => {
  currentRank.value = val;
  currentPage.value = 1;
  inputPage.value = 1;
  getRankData();
};

const switchTime = (val) => {
  currentTime.value = val;
  showCustom.value = false;
  currentPage.value = 1;
  inputPage.value = 1;
  getRankData();
};

const toggleCustom = () => {
  showCustom.value = !showCustom.value;
  currentTime.value = "custom";
};

const closeRank = () => {
  showRank.value = false;
};

// 分页操作
const prevPage = () => { 
  if (currentPage.value > 1) { 
    currentPage.value--; 
    inputPage.value = currentPage.value; 
    getRankData();
  } 
};
const nextPage = () => { 
  if (currentPage.value < totalPages.value) { 
    currentPage.value++; 
    inputPage.value = currentPage.value; 
    getRankData();
  } 
};
const jumpPage = () => { 
  if (inputPage.value < 1) inputPage.value = 1;
  if (inputPage.value > totalPages.value) inputPage.value = totalPages.value;
  currentPage.value = inputPage.value;
  getRankData();
};

// 前三名和其他人分离（只在第1页显示前3名区域）
const top3 = computed(() => {
  if (currentPage.value === 1) {
    return rankList.value.slice(0, 3);
  }
  return [];
});
const otherList = computed(() => {
  if (currentPage.value === 1) {
    // 第1页：前3名在顶部单独显示，其他从第4名开始
    return rankList.value.slice(3);
  }
  // 其他页：显示全部数据
  return rankList.value;
});

// 根据当前维度获取对应的分数值
const getScoreByDimension = (item) => {
  switch (currentRank.value) {
    case 'points':
      return item.points || 0;
    case 'kills':
      return item.kills || 0;
    case 'playTime':
      return (item.playTime || 0) + 'h';
    default:
      return item.points || 0;
  }
};

// 自定义时间滚轮
const years = Array.from({ length: 21 }, (_, i) => 2000 + i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const startDays = ref([...Array(31).keys()].map(d => d + 1));
const endDays = ref([...Array(31).keys()].map(d => d + 1));

const startYearIndex = ref(0);
const startMonthIndex = ref(0);
const startDayIndex = ref(0);
const endYearIndex = ref(0);
const endMonthIndex = ref(0);
const endDayIndex = ref(0);

const isLeap = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
const updateStartDays = () => {
  const y = years[startYearIndex.value];
  const m = months[startMonthIndex.value];
  let max = m===2 ? (isLeap(y)?29:28) : [4,6,9,11].includes(m)?30:31;
  startDays.value = Array.from({length:max}, (_,i)=>i+1);
  if (startDayIndex.value>=max) startDayIndex.value=max-1;
};
const updateEndDays = () => {
  const y = years[endYearIndex.value];
  const m = months[endMonthIndex.value];
  let max = m===2 ? (isLeap(y)?29:28) : [4,6,9,11].includes(m)?30:31;
  endDays.value = Array.from({length:max}, (_,i)=>i+1);
  if (endDayIndex.value>=max) endDayIndex.value=max-1;
};

const onStartChange = (e) => {
  startYearIndex.value = e.detail.value[0];
  startMonthIndex.value = e.detail.value[1];
  startDayIndex.value = e.detail.value[2];
  updateStartDays();
};
const onEndChange = (e) => {
  endYearIndex.value = e.detail.value[0];
  endMonthIndex.value = e.detail.value[1];
  endDayIndex.value = e.detail.value[2];
  updateEndDays();
};

const applyCustom = () => {
  showCustom.value = false;
  getRankData();
};

const isLoaded = ref(false);

// 打开排行榜时加载数据（每次都重新加载）
const openRank = () => {
  showRank.value = true;
  getRankData();
};

// 获取排行榜列表
const getRankData = () => {
  // 构建自定义日期字符串（使用实际值而不是索引）
  const startYear = years[startYearIndex.value];
  const startMonth = String(months[startMonthIndex.value]).padStart(2, '0');
  const startDay = String(startDays.value[startDayIndex.value]).padStart(2, '0');
  const endYear = years[endYearIndex.value];
  const endMonth = String(months[endMonthIndex.value]).padStart(2, '0');
  const endDay = String(endDays.value[endDayIndex.value]).padStart(2, '0');
  
  const params = {
    rankingType: currentTime.value, // total-总榜，monthly-月榜，weekly-周榜，daily-日榜
    dimension: currentRank.value, // points-积分，kills-猎杀数，playTime-游戏时长
    page: currentPage.value, // 页码
    pageSize: pageSize // 每页数量
  };
  
  // 只有自定义时间段才传日期参数
  if (currentTime.value === 'custom') {
    params.startDate = `${startYear}-${startMonth}-${startDay}`;
    params.endDate = `${endYear}-${endMonth}-${endDay}`;
  }
  
  console.log('排行榜请求参数:', params);
  
  rankApi.getLeaderboard(params).then((data) => {
    const {ranking, pagination, currentUserRank} = data
    totalPages.value = pagination.totalPages
    rankList.value = ranking
    console.log("排行榜接口返回:", rankList, data);
  });
}
</script>

<style lang="scss" scoped>


/* 原按钮样式已替换为 rankbox */
.rankbox{
  display: flex;
  justify-content: center; 
  align-items: center; 
  position: relative;
  width: 100%;
  cursor:pointer;
  .rank-text {
    font-size: 35rpx; /* 字体大小 */
    color: rgba(255, 255, 255, 1);/* 文本颜色 */
    font-weight: bold; /* 加粗增强可读性 */
  }
  .button {
    padding: 10rpx 40rpx;
    border-radius: 40rpx;
  }
}

/* 遮罩 */
.overlay {
  position:fixed; top:0; left:0; width:100vw; height:100vh; 
  background:rgba(0,0,0,0.5); z-index:998;
}

/* 悬浮排行榜面板 */
.floating-rank {
  position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
  width:650rpx; height:80vh; background:#1c2a4a; border-radius:24rpx;
  box-shadow:0 12rpx 40rpx rgba(0,0,0,0.6); display:flex; flex-direction:column; z-index:999; overflow:hidden; padding:20rpx;
}

/* 顶部 tab */
.tab-bar { display:flex; justify-content:space-around; padding:16rpx 0; background:#16203a; border-bottom:1px solid #333; }
.tab-item { padding:16rpx 24rpx; font-size:28rpx; color:#f9f9f7; transition:all 0.3s; cursor:pointer; }
.tab-item.active { font-weight:bold; color:#f5e2b3; border-bottom:4rpx solid #f5e2b3; }

/* 时间维度 */
.time-bar { display:flex; align-items:center; padding:16rpx 20rpx; background:#16203a; border-bottom:1px solid #333; }
.time-items-wrapper { display:flex; margin-left:16rpx; }
.time-item { margin-right:20rpx; font-size:26rpx; color:rgba(249,247,247,0.8); transition:all 0.3s; cursor:pointer; }
.time-item.active { color:#f5e2b3; font-weight:bold; }
.custom-btn {
  margin-left: 160rpx;
  font-size:26rpx;
  background:linear-gradient(90deg,#f5e2b3,#d4a84e);
  color:#1c2a4a;
  padding:8rpx 24rpx;
  border-radius:12rpx;
  box-shadow:0 2rpx 8rpx rgba(0,0,0,0.5);
}

/* 前三名展示 */
.top3-container { display:flex; justify-content:space-around; align-items:flex-end; padding:20rpx 0; }
.top3-item { display:flex; flex-direction:column; align-items:center; flex:1; }
.avatar-wrapper { width:120rpx; height:120rpx; border-radius:50%; display:flex; align-items:center; justify-content:center; margin-bottom:10rpx; box-shadow:0 4rpx 12rpx rgba(0,0,0,0.5); }
.top-avatar { width:100rpx; height:100rpx; border-radius:50%; border:4rpx solid #f5e2b3; }
.top-name { font-size:26rpx; margin-top:6rpx; color:#f9f9f7; }
.top-score { font-size:24rpx; font-weight:bold; color:#f5e2b3; margin-top:4rpx; }

/* 普通排行榜 */
.rank-list { flex:1; overflow-y:auto; margin-top:10rpx; }
.rank-item { display:flex; align-items:center; padding:20rpx; border-bottom:1px solid #333; background:#16203a; transition:background 0.2s; }
.rank-item:hover { background:#1a2745; }
.rank-index { width:50rpx; font-weight:bold; color:#f9f9f7; }
.avatar { width:60rpx; height:60rpx; border-radius:50%; margin:0 20rpx; border:2rpx solid #f5e2b3; }
.name { flex:1; font-size:28rpx; color:#f9f9f7; }
.score { font-weight:bold; color:#f5e2b3; font-size:28rpx; }

/* 分页 */
.pagination { display:flex; justify-content:space-between; align-items:center; padding:20rpx 0; border-top:1px solid #333; }
.pagination button { padding:8rpx 20rpx; background:linear-gradient(90deg,#f5e2b3,#d4a84e); color:#1c2a4a; border-radius:12rpx; font-size:26rpx; box-shadow:0 2rpx 8rpx rgba(0,0,0,0.5); }
button:disabled { opacity:0.5; background:#555; }
.page-input { display:flex; align-items:center; font-size:26rpx; color:rgba(249,247,247,0.8); }
.page-input input { width:80rpx; text-align:center; margin:0 8rpx; border:1px solid #f5e2b3; border-radius:8rpx; padding:6rpx 0; background:#16203a; color:#f9f9f7; }

/* 自定义弹窗 */
.custom-overlay { position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.6); z-index:999; }
.custom-popup { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:600rpx; background:#1c2a4a; border-radius:20rpx; padding:30rpx; z-index:1000; box-shadow:0 12rpx 30rpx rgba(0,0,0,0.6); }
.picker-title { text-align:center; font-size:30rpx; font-weight:bold; margin-bottom:20rpx; color:#f5e2b3; }
.picker-container { display:flex; justify-content:space-between; margin-bottom:20rpx; }
.picker-view { width:260rpx; height:200rpx; background:#16203a; border-radius:12rpx; color:#f9f9f7; }
.picker-item { text-align:center; font-size:26rpx; line-height:50rpx; color:#f9f9f7; }
.apply-btn { width:100%; text-align:center; padding:16rpx 0; background:linear-gradient(90deg,#f5e2b3,#d4a84e); color:#1c2a4a; border-radius:12rpx; font-size:28rpx; transition:background 0.3s; box-shadow:0 2rpx 8rpx rgba(0,0,0,0.5); }
.apply-btn:active { background:#d4a84e; }
</style>
